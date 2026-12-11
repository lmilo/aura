import Anthropic from '@anthropic-ai/sdk'
import { createError } from 'h3'
import { useDb } from '../db/cliente'
import { recomendarRespaldo, type RecomendacionQuiz, type RespuestasQuiz } from '../../shared/quiz'

export type { RecomendacionQuiz, RespuestasQuiz }

let _cliente: Anthropic | null = null
function anthropicCliente(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw createError({ statusCode: 500, message: 'Falta ANTHROPIC_API_KEY en el entorno' })
  }
  // Sin reintentos y con tope de tiempo: una API caída no debe colgar el quiz.
  if (!_cliente) _cliente = new Anthropic({ maxRetries: 1, timeout: 15_000 })
  return _cliente
}

/**
 * Recomendacion por IA a partir del quiz de perfil olfativo.
 *
 * Usa tool use con `strict: true` + `tool_choice` forzado (no
 * `output_config.format`): es el patron de salida estructurada mejor
 * documentado y disponible en todos los modelos actuales, incluido Haiku
 * 4.5 — forzar `tool_choice` solo dejo de soportarse en Fable 5.1/Mythos
 * 5.1, no en Haiku. `input` ya llega validado contra el schema gracias a
 * `strict: true`, no hace falta parsear texto libre.
 */
export async function recomendarPorQuiz(respuestas: RespuestasQuiz): Promise<RecomendacionQuiz & { origen: 'ia' | 'respaldo' }> {
  const db = useDb()
  const familias = await db.query.categorias.findMany({ orderBy: (c, { asc }) => asc(c.orden) })
  const catalogo = await db.query.productos.findMany({ where: (p, { eq }) => eq(p.activo, true) })

  const contexto = familias
    .map((f) => {
      const productosFamilia = catalogo.filter((p) => p.familiaId === f.id)
      const lista = productosFamilia
        .map((p) => `  - id ${p.id}: "${p.nombre}" — notas: ${p.notasOlfativas.join(', ')}`)
        .join('\n')
      return `Familia "${f.nombre}" (${f.descripcion ?? ''}):\n${lista}`
    })
    .join('\n\n')

  const prompt = `Un cliente respondió este quiz de perfil olfativo para una tienda de velas artesanales colombianas:
- Estado de ánimo buscado: ${respuestas.estadoAnimo}
- Momento del día en que más usa velas: ${respuestas.momentoDelDia}
- Intensidad de aroma preferida: ${respuestas.intensidadPreferida}
- Nota que prefiere evitar: ${respuestas.notaAEvitar}

Catálogo real disponible:
${contexto}

Recomienda UNA familia olfativa y 2-3 productos de esa familia (usa los ids reales de arriba, nunca inventes productos), con una razón corta y cálida en español.`

  try {
    const recomendacion = await consultarModelo(prompt, familias.map((f) => f.nombre))
    const validada = validarRecomendacion(recomendacion, familias, catalogo)
    if (validada) return { ...validada, origen: 'ia' }
  } catch (e) {
    // API caída, sin llave, timeout o salida inválida: se cae al respaldo.
    // Se registra solo el motivo (status/nombre), nunca el error completo.
    const motivo = e as { status?: number; name?: string; statusMessage?: string }
    console.warn(`[quiz] respaldo por: ${motivo.status ?? motivo.statusMessage ?? motivo.name ?? 'error desconocido'}`)
  }
  const respaldo = recomendarRespaldo(respuestas, familias, catalogo)
  if (!respaldo) throw createError({ statusCode: 503, message: 'No hay productos disponibles para recomendar' })
  return { ...respaldo, origen: 'respaldo' }
}

/** Descarta ids inventados y familias inexistentes; null si no queda nada usable. */
export function validarRecomendacion(
  r: unknown,
  familias: { nombre: string }[],
  catalogo: { id: number; familiaId: number }[]
): RecomendacionQuiz | null {
  const x = r as Partial<RecomendacionQuiz> | null
  if (!x || typeof x.familiaRecomendada !== 'string' || typeof x.razon !== 'string' || !Array.isArray(x.productosRecomendadosIds)) return null
  if (!familias.some((f) => f.nombre === x.familiaRecomendada)) return null
  const validos = new Set(catalogo.map((p) => p.id))
  const ids = [...new Set(x.productosRecomendadosIds.filter((id): id is number => Number.isInteger(id) && validos.has(id)))].slice(0, 3)
  if (ids.length === 0) return null
  return { familiaRecomendada: x.familiaRecomendada, productosRecomendadosIds: ids, razon: x.razon.slice(0, 400) }
}

async function consultarModelo(prompt: string, nombresFamilias: string[]): Promise<unknown> {
  const cliente = anthropicCliente()
  const respuesta = await cliente.messages.create({
    model: 'claude-haiku-4-5-20251001',
    // Salida corta por diseño: una familia, 3 ids y una frase. Tope de gasto.
    max_tokens: 300,
    tool_choice: { type: 'tool', name: 'recomendar' },
    tools: [
      {
        name: 'recomendar',
        description: 'Registra la recomendación de perfil olfativo para el cliente.',
        strict: true,
        input_schema: {
          type: 'object',
          additionalProperties: false,
          required: ['familiaRecomendada', 'productosRecomendadosIds', 'razon'],
          properties: {
            familiaRecomendada: { type: 'string', enum: nombresFamilias },
            productosRecomendadosIds: { type: 'array', items: { type: 'integer' }, minItems: 1, maxItems: 3 },
            razon: { type: 'string' }
          }
        }
      }
    ],
    messages: [{ role: 'user', content: prompt }]
  })

  const bloque = respuesta.content.find(
    (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use' && b.name === 'recomendar'
  )
  if (!bloque) throw new Error('El modelo no devolvió tool_use')
  return bloque.input
}
