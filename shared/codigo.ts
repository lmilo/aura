/**
 * Codigo corto de pedido: 6 caracteres de un alfabeto sin ambiguedad (sin
 * 0/O, 1/I/L) para que se pueda leer o dictar en voz alta sin confusion.
 */
const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export function generarCodigo(longitud = 6): string {
  let out = ''
  for (let i = 0; i < longitud; i++) {
    out += ALFABETO[Math.floor(Math.random() * ALFABETO.length)]
  }
  return out
}
