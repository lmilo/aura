import { describe, expect, it } from 'vitest'
import { generarCodigo } from '../shared/codigo'

describe('generarCodigo', () => {
  it('genera 6 caracteres por defecto', () => {
    expect(generarCodigo()).toHaveLength(6)
  })

  it('nunca usa caracteres ambiguos (0/O, 1/I/L)', () => {
    const codigo = generarCodigo(200)
    expect(codigo).not.toMatch(/[01ILO]/)
  })
})
