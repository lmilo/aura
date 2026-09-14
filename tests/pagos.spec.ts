import { describe, expect, it } from 'vitest'
import { pesosACentavosCOP } from '../server/utils/pagos'

describe('pesosACentavosCOP', () => {
  it('multiplica por 100 (COP no es zero-decimal en Stripe)', () => {
    expect(pesosACentavosCOP(58000)).toBe(5800000)
  })

  it('redondea si hay residuo de punto flotante', () => {
    expect(pesosACentavosCOP(58000.4)).toBe(5800040)
  })
})
