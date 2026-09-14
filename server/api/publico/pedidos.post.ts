import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { generarCodigo } from '../../../shared/codigo'
import { useDb } from '../../db/cliente'
import { pedidoLineas, pedidos } from '../../db/esquema'
import { crearIntentoPago } from '../../utils/pagos'
import { recalcularPedido } from '../../utils/pedidos'

const esquema = z.object({
  clienteNombre: z.string().min(1).max(120),
  clienteEmail: z.email(),
  direccionEnvio: z.string().min(1),
  lineas: z.array(z.object({ productoId: z.number().int(), cantidad: z.number().int().positive() })).min(1)
})

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, esquema.parse)
  const { lineas, total } = await recalcularPedido(body.lineas)

  const db = useDb()

  // Reintenta si el código corto choca (probabilidad baja, pero real).
  let pedido
  for (let intento = 0; intento < 5 && !pedido; intento++) {
    try {
      ;[pedido] = await db
        .insert(pedidos)
        .values({
          codigo: generarCodigo(),
          clienteNombre: body.clienteNombre,
          clienteEmail: body.clienteEmail,
          direccionEnvio: body.direccionEnvio,
          total
        })
        .returning()
    } catch {
      // choque de unique en `codigo`, reintenta con uno nuevo
    }
  }
  if (!pedido) throw createError({ statusCode: 500, message: 'No se pudo generar un código de pedido único' })

  await db.insert(pedidoLineas).values(lineas.map((l) => ({ ...l, pedidoId: pedido.id })))

  // El pedido ya quedó guardado con sus líneas congeladas — eso NO se
  // revierte si Stripe falla. Sin llaves reales configuradas (o con la
  // placeholder de .env.example), crearIntentoPago tira un error de la API
  // de Stripe; se atrapa acá para que el cliente reciba un aviso honesto
  // ("no se pudo iniciar el pago") en vez de que el pedido entero se pierda
  // y el usuario vea un 500 con el mensaje crudo de Stripe.
  let clientSecret: string | null = null
  try {
    const intento = await crearIntentoPago(pedido)
    clientSecret = intento.clientSecret
    await db.update(pedidos).set({ stripePaymentIntentId: intento.paymentIntentId }).where(eq(pedidos.id, pedido.id))
  } catch {
    clientSecret = null
  }

  return { codigo: pedido.codigo, total, clientSecret }
})
