import { describe, expect, it } from 'vitest'
import { calcularLineasYTotal } from '../server/utils/pedidos'

const catalogo = [
  { id: 1, nombre: 'Vela Café de Cocora', precio: 58000, activo: true },
  { id: 2, nombre: 'Vela Chingaza', precio: 55000, activo: true },
  { id: 3, nombre: 'Producto pausado', precio: 10000, activo: false }
]

describe('calcularLineasYTotal', () => {
  it('ignora el precio que mande el cliente y usa el real del catálogo', () => {
    const { lineas, total } = calcularLineasYTotal(
      // @ts-expect-error el cliente no debería poder mandar precio, se simula igual
      [{ productoId: 1, cantidad: 2, precioUnit: 1 }],
      catalogo
    )
    expect(lineas[0].precioUnit).toBe(58000)
    expect(total).toBe(116000)
  })

  it('suma varias líneas correctamente', () => {
    const { total } = calcularLineasYTotal(
      [
        { productoId: 1, cantidad: 1 },
        { productoId: 2, cantidad: 2 }
      ],
      catalogo
    )
    expect(total).toBe(58000 + 55000 * 2)
  })

  it('rechaza un producto inactivo', () => {
    expect(() => calcularLineasYTotal([{ productoId: 3, cantidad: 1 }], catalogo)).toThrow()
  })

  it('rechaza un producto que no existe', () => {
    expect(() => calcularLineasYTotal([{ productoId: 999, cantidad: 1 }], catalogo)).toThrow()
  })

  it('rechaza un pedido vacío', () => {
    expect(() => calcularLineasYTotal([], catalogo)).toThrow()
  })
})
