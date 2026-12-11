import { eq, type SQL } from 'drizzle-orm'
import type Stripe from 'stripe'
import { pedidos } from '../db/esquema'

type DbActualizable = {
  update: (t: typeof pedidos) => { set: (v: object) => { where: (c: SQL | undefined) => PromiseLike<unknown> } }
}

/**
 * Único lugar donde un pedido pasa a `pagado`. Es idempotente: Stripe
 * reintenta los eventos, y repetir `payment_intent.succeeded` solo reescribe
 * el mismo estado.
 */
export async function aplicarEventoPago(evento: Pick<Stripe.Event, 'type' | 'data'>, db: DbActualizable): Promise<boolean> {
  if (evento.type !== 'payment_intent.succeeded') return false
  const intento = evento.data.object as Stripe.PaymentIntent
  await db
    .update(pedidos)
    .set({ estado: 'pagado', pagadoEn: new Date() })
    .where(eq(pedidos.stripePaymentIntentId, intento.id))
  return true
}
