import { inArray } from 'drizzle-orm'
import { z } from 'zod'
import { PREGUNTAS, type ClavePregunta } from '../../../shared/quiz'
import { useDb } from '../../db/cliente'
import { productos } from '../../db/esquema'
import { aplicarLimite } from '../../utils/limite'
import { recomendarPorQuiz } from '../../utils/quiz'

// Solo se aceptan las opciones del quiz: sin texto libre no hay inyección de
// prompt ni tokens de entrada inflados.
const opcion = (clave: ClavePregunta) => z.enum(PREGUNTAS.find((p) => p.clave === clave)!.opciones as [string, ...string[]])
const esquema = z.object({
  estadoAnimo: opcion('estadoAnimo'),
  momentoDelDia: opcion('momentoDelDia'),
  intensidadPreferida: opcion('intensidadPreferida'),
  notaAEvitar: opcion('notaAEvitar')
})

export default defineEventHandler(async (event) => {
  // 5 por IP cada 10 min y 300 al día en toda la demo: techo de gasto fijo.
  aplicarLimite(event, { ventanaMs: 10 * 60_000, maxPorIp: 5, maxGlobalDia: 300 })
  const respuestas = await readValidatedBody(event, esquema.parse)
  const recomendacion = await recomendarPorQuiz(respuestas)

  const productosRecomendados =
    recomendacion.productosRecomendadosIds.length > 0
      ? await useDb().select().from(productos).where(inArray(productos.id, recomendacion.productosRecomendadosIds))
      : []

  return { ...recomendacion, productos: productosRecomendados }
})
