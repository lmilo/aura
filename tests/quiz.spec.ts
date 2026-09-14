import { beforeEach, describe, expect, it, vi } from 'vitest'

const familiasFalsas = [{ id: 1, nombre: 'Café', descripcion: 'Tueste y madera', orden: 0 }]
const productosFalsos = [
  { id: 10, nombre: 'Vela Café de Cocora', familiaId: 1, notasOlfativas: ['café', 'vainilla'], activo: true, precio: 58000 }
]

vi.mock('../server/db/cliente', () => ({
  useDb: () => ({
    query: {
      categorias: { findMany: async () => familiasFalsas },
      productos: { findMany: async () => productosFalsos }
    }
  })
}))

const crearMock = vi.fn()
vi.mock('@anthropic-ai/sdk', () => ({
  default: class {
    messages = { create: crearMock }
  }
}))

describe('recomendarPorQuiz', () => {
  beforeEach(() => {
    crearMock.mockReset()
    process.env.ANTHROPIC_API_KEY = 'sk-ant-test'
  })

  it('parsea el bloque tool_use y nunca llama a la API real', async () => {
    crearMock.mockResolvedValue({
      content: [
        {
          type: 'tool_use',
          name: 'recomendar',
          input: { familiaRecomendada: 'Café', productosRecomendadosIds: [10], razon: 'Te gusta lo tostado.' }
        }
      ]
    })

    const { recomendarPorQuiz } = await import('../server/utils/quiz')
    const resultado = await recomendarPorQuiz({
      estadoAnimo: 'relajado',
      momentoDelDia: 'noche',
      intensidadPreferida: 'suave',
      notaAEvitar: 'cítricos'
    })

    expect(resultado.familiaRecomendada).toBe('Café')
    expect(resultado.productosRecomendadosIds).toEqual([10])
    expect(crearMock).toHaveBeenCalledTimes(1)
    expect(crearMock.mock.calls[0][0].model).toBe('claude-haiku-4-5-20251001')
  })

  it('falla claro si falta ANTHROPIC_API_KEY', async () => {
    delete process.env.ANTHROPIC_API_KEY
    vi.resetModules()
    const { recomendarPorQuiz } = await import('../server/utils/quiz')
    await expect(
      recomendarPorQuiz({ estadoAnimo: 'a', momentoDelDia: 'b', intensidadPreferida: 'c', notaAEvitar: 'd' })
    ).rejects.toThrow()
  })
})
