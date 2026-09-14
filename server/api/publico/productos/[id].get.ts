import { eq } from 'drizzle-orm'
import { useDb } from '../../../db/cliente'
import { productos } from '../../../db/esquema'
import { noEncontrado } from '../../../utils/guardias'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const [producto] = await useDb().select().from(productos).where(eq(productos.id, id)).limit(1)
  if (!producto || !producto.activo) noEncontrado('Producto')
  return producto
})
