const FORMATO_COP = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0
})

/** Formatea pesos colombianos enteros: $58.000, sin decimales. */
export function formatoPesos(pesos: number): string {
  return FORMATO_COP.format(pesos)
}
