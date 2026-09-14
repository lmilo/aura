import { inArray } from 'drizzle-orm'
import { createError } from 'h3'
import { useDb } from '../db/cliente'
import { productos, type Producto } from '../db/esquema'

export type LineaSolicitada = { productoId: number; cantidad: number }
export type LineaCongelada = { productoId: number; nombre: string; precioUnit: number; cantidad: number }

/**
 * Núcleo puro del recálculo: recibe el catálogo YA consultado y arma las
 * líneas congeladas + el total ignorando cualquier precio que venga del
 * cliente — si no, cualquiera edita el JSON y compra por mil pesos. Mismo
 * principio que unidelicias, ahora con más razón porque hay dinero real de
 * por medio. Separado de `recalcularPedido` (que sí toca la base) para que
 * sea testeable sin mockear Drizzle.
 */
export function calcularLineasYTotal(
  lineasSolicitadas: LineaSolicitada[],
  catalogo: Pick<Producto, 'id' | 'nombre' | 'precio' | 'activo'>[]
): { lineas: LineaCongelada[]; total: number } {
  if (lineasSolicitadas.length === 0) {
    throw createError({ statusCode: 400, message: 'El pedido no puede estar vacío' })
  }
  const lineas: LineaCongelada[] = lineasSolicitadas.map((l) => {
    const producto = catalogo.find((p) => p.id === l.productoId && p.activo)
    if (!producto) throw createError({ statusCode: 400, message: `Producto ${l.productoId} no existe o no está activo` })
    if (l.cantidad <= 0) throw createError({ statusCode: 400, message: 'La cantidad debe ser positiva' })
    return { productoId: producto.id, nombre: producto.nombre, precioUnit: producto.precio, cantidad: l.cantidad }
  })
  const total = lineas.reduce((acc, l) => acc + l.precioUnit * l.cantidad, 0)
  return { lineas, total }
}

export async function recalcularPedido(lineasSolicitadas: LineaSolicitada[]): Promise<{
  lineas: LineaCongelada[]
  total: number
}> {
  const ids = lineasSolicitadas.map((l) => l.productoId)
  const catalogo = await useDb().select().from(productos).where(inArray(productos.id, ids))
  return calcularLineasYTotal(lineasSolicitadas, catalogo)
}
