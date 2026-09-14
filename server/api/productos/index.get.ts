import { asc } from 'drizzle-orm'
import { useDb } from '../../db/cliente'
import { productos } from '../../db/esquema'
import { requireActor } from '../../utils/guardias'

/**
 * A diferencia de /api/publico/productos (solo activos), el panel necesita
 * ver también los inactivos para poder reactivarlos.
 */
export default defineEventHandler(async (event) => {
  await requireActor(event)
  return useDb().query.productos.findMany({
    orderBy: (p) => [asc(p.orden)],
    with: { familia: true }
  })
})
