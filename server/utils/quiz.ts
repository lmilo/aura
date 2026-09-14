import Anthropic from '@anthropic-ai/sdk'
import { createError } from 'h3'
import { useDb } from '../db/cliente'
import { categorias, productos } from '../db/esquema'

export type RespuestasQuiz = {
  estadoAnimo: string
  momentoDelDia: string
  intensidadPreferida: string
  notaAEvitar: string
}

export type RecomendacionQuiz = {
  familiaRecomendada: string
  productosRecomendadosIds: number[]
  razon: string
}

let _cliente: Anthropic | null = null
function anthropicCliente(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw createError({ statusCode: 500, message: 'Falta ANTHROPIC_API_KEY en el entorno' })
  }
  if (!_cliente) _cliente = new Anthropic()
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
export async function recomendarPorQuiz(respuestas: RespuestasQuiz): Promise<RecomendacionQuiz> {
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

  const cliente = anthropicCliente()
  const respuesta = await cliente.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1024,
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
            familiaRecomendada: { type: 'string', enum: familias.map((f) => f.nombre) },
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
  if (!bloque) throw createError({ statusCode: 502, message: 'El modelo no devolvió una recomendación válida' })

  return bloque.input as RecomendacionQuiz
}
