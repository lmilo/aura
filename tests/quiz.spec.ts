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

const RESPUESTAS = {
  estadoAnimo: 'Tranquilo',
  momentoDelDia: 'Noche de descanso',
  intensidadPreferida: 'Sutil',
  notaAEvitar: 'Cítrico'
}

describe('recomendarPorQuiz', () => {
  beforeEach(() => {
    crearMock.mockReset()
    process.env.ANTHROPIC_API_KEY = 'sk-ant-test'
    vi.resetModules()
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
    const resultado = await recomendarPorQuiz(RESPUESTAS)

    expect(resultado.familiaRecomendada).toBe('Café')
    expect(resultado.productosRecomendadosIds).toEqual([10])
    expect(crearMock).toHaveBeenCalledTimes(1)
    expect(crearMock.mock.calls[0][0].model).toBe('claude-haiku-4-5-20251001')
  })

  it('descarta ids inventados por el modelo y usa solo los del catálogo', async () => {
    crearMock.mockResolvedValue({
      content: [
        {
          type: 'tool_use',
          name: 'recomendar',
          input: { familiaRecomendada: 'Café', productosRecomendadosIds: [999, 10, 10], razon: 'x' }
        }
      ]
    })
    const { recomendarPorQuiz } = await import('../server/utils/quiz')
    const r = await recomendarPorQuiz(RESPUESTAS)
    expect(r.origen).toBe('ia')
    expect(r.productosRecomendadosIds).toEqual([10])
  })

  it('limita la salida a 300 tokens', async () => {
    crearMock.mockResolvedValue({ content: [] })
    const { recomendarPorQuiz } = await import('../server/utils/quiz')
    await recomendarPorQuiz(RESPUESTAS)
    expect(crearMock.mock.calls[0][0].max_tokens).toBeLessThanOrEqual(300)
  })

  it('cae al respaldo si la API falla', async () => {
    crearMock.mockRejectedValue(new Error('529 overloaded'))
    const { recomendarPorQuiz } = await import('../server/utils/quiz')
    const r = await recomendarPorQuiz(RESPUESTAS)
    expect(r.origen).toBe('respaldo')
    expect(r.productosRecomendadosIds).toEqual([10])
  })

  it('cae al respaldo si el modelo no devuelve tool_use', async () => {
    crearMock.mockResolvedValue({ content: [{ type: 'text', text: 'hola' }] })
    const { recomendarPorQuiz } = await import('../server/utils/quiz')
    expect((await recomendarPorQuiz(RESPUESTAS)).origen).toBe('respaldo')
  })

  it('cae al respaldo, sin llamar a la API, si falta ANTHROPIC_API_KEY', async () => {
    delete process.env.ANTHROPIC_API_KEY
    vi.resetModules()
    const { recomendarPorQuiz } = await import('../server/utils/quiz')
    const r = await recomendarPorQuiz(RESPUESTAS)
    expect(r.origen).toBe('respaldo')
    expect(crearMock).not.toHaveBeenCalled()
  })
})
