import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db/cliente'
import { pedidos } from '../../db/esquema'
import { noEncontrado, requireActor } from '../../utils/guardias'

const esquema = z.object({ marcarEnviado: z.boolean() })

/** Único cambio manual que hace la dueña desde el panel: marcar despachado. */
export default defineEventHandler(async (event) => {
  await requireActor(event)
  const id = Number(getRouterParam(event, 'id'))
  const { marcarEnviado } = await readValidatedBody(event, esquema.parse)

  const db = useDb()
  const [pedido] = await db.select().from(pedidos).where(eq(pedidos.id, id)).limit(1)
  if (!pedido) noEncontrado('Pedido')
  if (pedido.estado !== 'pagado') {
    throw createError({ statusCode: 400, message: 'Solo se puede marcar como enviado un pedido pagado' })
  }

  const [actualizado] = await db
    .update(pedidos)
    .set({ enviadoEn: marcarEnviado ? new Date() : null })
    .where(eq(pedidos.id, id))
    .returning()
  return actualizado
})
