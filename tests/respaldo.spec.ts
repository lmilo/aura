import { describe, expect, it } from 'vitest'
import { recomendarRespaldo } from '../shared/quiz'

const familias = [
  { id: 1, nombre: 'Café' },
  { id: 2, nombre: 'Cítricos del Caribe' },
  { id: 3, nombre: 'Flores de páramo' }
]
const catalogo = [
  { id: 10, nombre: 'Vela Café', familiaId: 1, notasOlfativas: ['café', 'vainilla'] },
  { id: 20, nombre: 'Vela Lima', familiaId: 2, notasOlfativas: ['lima', 'sal'] },
  { id: 30, nombre: 'Vela Frailejón', familiaId: 3, notasOlfativas: ['frailejón', 'agua fría'] }
]
const base = { estadoAnimo: 'Con energía', momentoDelDia: 'Mañana', intensidadPreferida: 'Sutil', notaAEvitar: 'Floral' }

describe('recomendarRespaldo', () => {
  it('elige la familia que corresponde al ánimo', () => {
    expect(recomendarRespaldo(base, familias, catalogo)?.familiaRecomendada).toBe('Cítricos del Caribe')
  })

  it('no recomienda productos con la nota que el cliente quiere evitar', () => {
    const r = recomendarRespaldo({ ...base, notaAEvitar: 'Cítrico' }, familias, catalogo)
    expect(r?.familiaRecomendada).toBe('Café')
    expect(r?.productosRecomendadosIds).toEqual([10])
  })

  it('devuelve null si el catálogo queda vacío', () => {
    expect(recomendarRespaldo(base, familias, [])).toBeNull()
  })
})
