import { createError } from 'h3'
import Stripe from 'stripe'
import type { Pedido } from '../db/esquema'

/**
 * COP y las monedas "zero-decimal" de Stripe.
 *
 * Confirmado contra docs.stripe.com/currencies (2026-09-14, sección
 * "Maximum charge amounts"): el máximo de cargo en COP se documenta como
 * "99,999,999.99 COP" para un `amount` crudo de "9999999999" — el ".99" en
 * el valor humano frente al entero crudo confirma que COP se trata como
 * moneda de DOS decimales en la API de Stripe (a diferencia de JPY/KRW, que
 * sí son zero-decimal y no se multiplican). Por eso aquí SÍ se multiplica
 * por 100. Si esto cambia alguna vez, romper este archivo es la señal.
 */
export function pesosACentavosCOP(pesos: number): number {
  return Math.round(pesos * 100)
}

let _stripe: Stripe | null = null
function stripeCliente(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw createError({ statusCode: 500, message: 'Falta STRIPE_SECRET_KEY en el entorno' })
  if (!_stripe) _stripe = new Stripe(key)
  return _stripe
}

export async function crearIntentoPago(pedido: Pedido): Promise<{ clientSecret: string; paymentIntentId: string }> {
  const stripe = stripeCliente()
  const intento = await stripe.paymentIntents.create({
    amount: pesosACentavosCOP(pedido.total),
    currency: 'cop',
    metadata: { codigoPedido: pedido.codigo, pedidoId: String(pedido.id) },
    automatic_payment_methods: { enabled: true }
  })
  if (!intento.client_secret) throw createError({ statusCode: 500, message: 'Stripe no devolvió client_secret' })
  return { clientSecret: intento.client_secret, paymentIntentId: intento.id }
}

export function verificarFirmaWebhook(payloadCrudo: string, firma: string): Stripe.Event {
  const secreto = process.env.STRIPE_WEBHOOK_SECRET
  if (!secreto) throw createError({ statusCode: 500, message: 'Falta STRIPE_WEBHOOK_SECRET en el entorno' })
  return stripeCliente().webhooks.constructEvent(payloadCrudo, firma, secreto)
}
