import { desc, eq } from 'drizzle-orm'
import { useDb } from '../../db/cliente'
import { pedidos } from '../../db/esquema'
import { requireActor } from '../../utils/guardias'
import type { EstadoPedido } from '../../../shared/pedido'

export default defineEventHandler(async (event) => {
  await requireActor(event)
  const { estado } = getQuery(event) as { estado?: EstadoPedido }
  const db = useDb()
  const base = db.select().from(pedidos)
  const filas = estado ? await base.where(eq(pedidos.estado, estado)).orderBy(desc(pedidos.creadoEn)) : await base.orderBy(desc(pedidos.creadoEn))
  return filas
})
