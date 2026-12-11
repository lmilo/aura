import { useDb } from '../../db/cliente'
import { verificarFirmaWebhook } from '../../utils/pagos'
import { aplicarEventoPago } from '../../utils/webhook'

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

  let evento
  try {
    evento = verificarFirmaWebhook(cuerpoCrudo, firma)
  } catch {
    // Firma inválida: 400 para que Stripe no la trate como caída del servidor.
    throw createError({ statusCode: 400, message: 'Firma de Stripe inválida' })
  }

  await aplicarEventoPago(evento, useDb())
  // payment_intent.payment_failed: no cambia el estado, queda `pendiente`
  // y el cliente puede reintentar el pago con el mismo pedido.

  return { recibido: true }
})
