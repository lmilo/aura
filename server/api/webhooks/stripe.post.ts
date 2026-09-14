import { eq } from 'drizzle-orm'
import { useDb } from '../../db/cliente'
import { pedidos } from '../../db/esquema'
import { verificarFirmaWebhook } from '../../utils/pagos'

/**
 * Fuente de verdad del pago: nunca se marca `pagado` desde el cliente ni
 * desde una redirección de éxito, solo desde acá. `readRawBody` (utilidad
 * de H3, auto-importada en Nitro) es obligatorio: Stripe firma el cuerpo
 * crudo exacto, y si Nitro ya lo parseó a JSON la firma no valida.
 */
export default defineEventHandler(async (event) => {
  const firma = getHeader(event, 'stripe-signature')
  if (!firma) throw createError({ statusCode: 400, message: 'Falta la firma de Stripe' })

  const cuerpoCrudo = await readRawBody(event)
  if (!cuerpoCrudo) throw createError({ statusCode: 400, message: 'Cuerpo vacío' })

  const evento = verificarFirmaWebhook(cuerpoCrudo, firma)
  const db = useDb()

  if (evento.type === 'payment_intent.succeeded') {
    const intento = evento.data.object
    await db
      .update(pedidos)
      .set({ estado: 'pagado', pagadoEn: new Date() })
      .where(eq(pedidos.stripePaymentIntentId, intento.id))
  }
  // payment_intent.payment_failed: no cambia el estado, queda `pendiente`
  // y el cliente puede reintentar el pago con el mismo pedido.

  return { recibido: true }
})
