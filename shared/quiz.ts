export type ClavePregunta = 'estadoAnimo' | 'momentoDelDia' | 'intensidadPreferida' | 'notaAEvitar'
export type RespuestasQuiz = Record<ClavePregunta, string>

export const PREGUNTAS: { clave: ClavePregunta; texto: string; opciones: readonly string[] }[] = [
  { clave: 'estadoAnimo', texto: '¿Cómo quieres sentirte?', opciones: ['Tranquilo', 'Con energía', 'Nostálgico', 'Enfocado'] },
  { clave: 'momentoDelDia', texto: '¿Para qué momento es?', opciones: ['Mañana', 'Tarde de trabajo', 'Noche de descanso', 'Una cena'] },
  { clave: 'intensidadPreferida', texto: '¿Qué tan intenso lo prefieres?', opciones: ['Sutil', 'Equilibrado', 'Envolvente'] },
  { clave: 'notaAEvitar', texto: '¿Qué prefieres evitar?', opciones: ['Dulce', 'Cítrico', 'Ahumado', 'Floral'] }
]

export type RecomendacionQuiz = {
  familiaRecomendada: string
  productosRecomendadosIds: number[]
  razon: string
}

type FamiliaCatalogo = { id: number; nombre: string }
type ProductoCatalogo = { id: number; nombre: string; familiaId: number; notasOlfativas: string[] }

const FAMILIA_POR_ANIMO: Record<string, string[]> = {
  Tranquilo: ['Flores de páramo', 'Café'],
  'Con energía': ['Cítricos del Caribe', 'Café'],
  Nostálgico: ['Especias', 'Madera y humo'],
  Enfocado: ['Café', 'Madera y humo']
}

// Raíz de la nota a evitar → texto que la delata en nombre de familia o notas.
const RAIZ_NOTA: Record<string, RegExp> = {
  Dulce: /panela|vainilla|dulce|miel|coco/i,
  Cítrico: /lima|lim[oó]n|mandarina|naranja|c[ií]tric/i,
  Ahumado: /humo|le[ñn]a|ahumad|carb[oó]n/i,
  Floral: /flor|jazm[ií]n|lavanda|azahar/i
}

/**
 * Recomendación determinista, sin IA. Se usa cuando la API falla, se agotó el
 * tope o el modelo devolvió algo inválido: el quiz nunca deja al cliente sin
 * respuesta, y no cuesta nada.
 */
export function recomendarRespaldo(
  respuestas: RespuestasQuiz,
  familias: FamiliaCatalogo[],
  catalogo: ProductoCatalogo[]
): RecomendacionQuiz | null {
  const evitar = RAIZ_NOTA[respuestas.notaAEvitar]
  const preferidas = FAMILIA_POR_ANIMO[respuestas.estadoAnimo] ?? []

  const candidatas = familias
    .map((f) => {
      const productos = catalogo.filter(
        (p) => p.familiaId === f.id && !(evitar && p.notasOlfativas.some((n) => evitar.test(n)))
      )
      const rango = preferidas.indexOf(f.nombre)
      return { familia: f, productos, puntaje: productos.length === 0 ? -1 : rango === -1 ? 0 : preferidas.length - rango }
    })
    .filter((c) => c.puntaje >= 0)
    .sort((a, b) => b.puntaje - a.puntaje)

  const mejor = candidatas[0]
  if (!mejor) return null
  return {
    familiaRecomendada: mejor.familia.nombre,
    productosRecomendadosIds: mejor.productos.slice(0, 3).map((p) => p.id),
    razon: `Por lo que buscas (${respuestas.estadoAnimo.toLowerCase()}, ${respuestas.momentoDelDia.toLowerCase()}), la familia ${mejor.familia.nombre} es tu punto de partida.`
  }
}
