import { eq } from 'drizzle-orm'
import { useDb } from '../../db/cliente'
import { productos } from '../../db/esquema'
import { noEncontrado, requireActor } from '../../utils/guardias'

/**
 * Borrado real, no solo `activo = false` — pero un producto que ya se
 * vendió tiene `pedido_lineas` con `onDelete: restrict`, así que Postgres
 * rechaza el borrado y se lo decimos claro: para sacarlo del catálogo sin
 * romper el historial, se desactiva (`PATCH activo:false`), no se borra.
 */
export default defineEventHandler(async (event) => {
  await requireActor(event)
  const id = Number(getRouterParam(event, 'id'))
  try {
    const [borrado] = await useDb().delete(productos).where(eq(productos.id, id)).returning()
    if (!borrado) noEncontrado('Producto')
    return { ok: true }
  } catch (e) {
    if (e && typeof e === 'object' && 'code' in e && e.code === '23503') {
      throw createError({
        statusCode: 409,
        message: 'Este producto ya tiene ventas asociadas — desactívalo en vez de borrarlo (PATCH activo:false)'
      })
    }
    throw e
  }
})
