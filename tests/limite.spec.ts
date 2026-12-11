import { describe, expect, it } from 'vitest'
import { aplicarLimite, reiniciarLimites } from '../server/utils/limite'

function eventoConIp(ip: string) {
  const cabeceras: Record<string, string> = {}
  return {
    context: {},
    node: {
      req: { headers: { 'x-forwarded-for': ip }, socket: { remoteAddress: '127.0.0.1' } },
      res: { setHeader: (k: string, v: string) => (cabeceras[k] = v) }
    },
    cabeceras
  } as any
}

const OPC = { ventanaMs: 60_000, maxPorIp: 2, maxGlobalDia: 3 }

describe('aplicarLimite', () => {
  it('bloquea la tercera petición de la misma IP dentro de la ventana, con Retry-After', () => {
    reiniciarLimites()
    const ev = eventoConIp('1.1.1.1')
    aplicarLimite(ev, OPC, 1_000)
    aplicarLimite(ev, OPC, 2_000)
    expect(() => aplicarLimite(ev, OPC, 3_000)).toThrowError(/Demasiados intentos/)
    expect(ev.cabeceras['Retry-After']).toBe('58')
  })

  it('libera a la IP cuando pasa la ventana', () => {
    reiniciarLimites()
    const ev = eventoConIp('1.1.1.1')
    aplicarLimite(ev, OPC, 1_000)
    aplicarLimite(ev, OPC, 2_000)
    expect(() => aplicarLimite(ev, OPC, 62_000)).not.toThrow()
  })

  it('no mezcla IPs distintas', () => {
    reiniciarLimites()
    aplicarLimite(eventoConIp('1.1.1.1'), OPC, 1_000)
    aplicarLimite(eventoConIp('1.1.1.1'), OPC, 1_100)
    expect(() => aplicarLimite(eventoConIp('2.2.2.2'), OPC, 1_200)).not.toThrow()
  })

  it('el tope global diario corta a todos, y se reinicia al día siguiente', () => {
    reiniciarLimites()
    const dia = Date.UTC(2026, 11, 10, 12)
    aplicarLimite(eventoConIp('1.1.1.1'), OPC, dia)
    aplicarLimite(eventoConIp('2.2.2.2'), OPC, dia)
    aplicarLimite(eventoConIp('3.3.3.3'), OPC, dia)
    expect(() => aplicarLimite(eventoConIp('4.4.4.4'), OPC, dia)).toThrowError(/tope diario/)
    expect(() => aplicarLimite(eventoConIp('4.4.4.4'), OPC, dia + 86_400_000)).not.toThrow()
  })
})
