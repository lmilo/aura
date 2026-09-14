import { and, eq } from 'drizzle-orm'
import { useDb } from '../../db/cliente'
import { productos } from '../../db/esquema'

export default defineEventHandler(async (event) => {
  const { familia } = getQuery(event)
  const db = useDb()
  const condiciones = [eq(productos.activo, true)]
  if (familia) condiciones.push(eq(productos.familiaId, Number(familia)))
  return db
    .select()
    .from(productos)
    .where(and(...condiciones))
    .orderBy(productos.orden)
})
