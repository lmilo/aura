import Stripe from 'stripe'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aplicarEventoPago } from '../server/utils/webhook'

function dbFalsa() {
  const set = vi.fn(() => ({ where: vi.fn(async () => undefined) }))
  return { db: { update: vi.fn(() => ({ set })) } as any, set }
}

const evento = (type: string, id = 'pi_test_123') => ({ type, data: { object: { id } } }) as any

describe('aplicarEventoPago', () => {
  it('marca el pedido como pagado con payment_intent.succeeded', async () => {
    const { db, set } = dbFalsa()
    expect(await aplicarEventoPago(evento('payment_intent.succeeded'), db)).toBe(true)
    expect(set).toHaveBeenCalledWith(expect.objectContaining({ estado: 'pagado', pagadoEn: expect.any(Date) }))
  })

  it('ignora payment_failed y cualquier otro evento: el pedido sigue pendiente', async () => {
    const { db } = dbFalsa()
    expect(await aplicarEventoPago(evento('payment_intent.payment_failed'), db)).toBe(false)
    expect(await aplicarEventoPago(evento('charge.refunded'), db)).toBe(false)
    expect(db.update).not.toHaveBeenCalled()
  })
})

describe('verificarFirmaWebhook', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('acepta un cuerpo firmado con el secreto y rechaza uno alterado', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_falsa')
    vi.stubEnv('STRIPE_WEBHOOK_SECRET', 'whsec_prueba')
    const { verificarFirmaWebhook } = await import('../server/utils/pagos')

    const cuerpo = JSON.stringify({ id: 'evt_1', object: 'event', type: 'payment_intent.succeeded', data: { object: { id: 'pi_1' } } })
    const firma = new Stripe('sk_test_falsa').webhooks.generateTestHeaderString({ payload: cuerpo, secret: 'whsec_prueba' })

    expect(verificarFirmaWebhook(cuerpo, firma).type).toBe('payment_intent.succeeded')
    expect(() => verificarFirmaWebhook(cuerpo.replace('pi_1', 'pi_2'), firma)).toThrow()
  })
})
