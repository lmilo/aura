import { inArray } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db/cliente'
import { productos } from '../../db/esquema'
import { recomendarPorQuiz } from '../../utils/quiz'

const esquema = z.object({
  estadoAnimo: z.string().min(1),
  momentoDelDia: z.string().min(1),
  intensidadPreferida: z.string().min(1),
  notaAEvitar: z.string().min(1)
})

export default defineEventHandler(async (event) => {
  const respuestas = await readValidatedBody(event, esquema.parse)
  const recomendacion = await recomendarPorQuiz(respuestas)

  const productosRecomendados =
    recomendacion.productosRecomendadosIds.length > 0
      ? await useDb().select().from(productos).where(inArray(productos.id, recomendacion.productosRecomendadosIds))
      : []

  return { ...recomendacion, productos: productosRecomendados }
})
