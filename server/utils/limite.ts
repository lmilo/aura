import { createError, getRequestIP, type H3Event } from 'h3'

/**
 * Límite de ritmo en memoria (ventana deslizante) más un tope global diario.
 * Basta para una demo de una sola instancia en Render free; con varias
 * instancias habría que moverlo a Redis/Upstash.
 */
type Opciones = { ventanaMs: number; maxPorIp: number; maxGlobalDia: number }

const porIp = new Map<string, number[]>()
let diaActual = ''
let contadorDia = 0

export function reiniciarLimites() {
  porIp.clear()
  diaActual = ''
  contadorDia = 0
}

export function aplicarLimite(event: H3Event, opciones: Opciones, ahora = Date.now()): void {
  // Render pone el proxy delante: la IP real viene en X-Forwarded-For.
  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'desconocida'

  const dia = new Date(ahora).toISOString().slice(0, 10)
  if (dia !== diaActual) {
    diaActual = dia
    contadorDia = 0
  }
  if (contadorDia >= opciones.maxGlobalDia) {
    throw createError({ statusCode: 429, message: 'La demo alcanzó su tope diario de recomendaciones. Vuelve mañana.' })
  }

  const recientes = (porIp.get(ip) ?? []).filter((t) => ahora - t < opciones.ventanaMs)
  if (recientes.length >= opciones.maxPorIp) {
    const espera = Math.ceil((opciones.ventanaMs - (ahora - recientes[0]!)) / 1000)
    event.node.res.setHeader('Retry-After', String(espera))
    throw createError({ statusCode: 429, message: `Demasiados intentos. Prueba de nuevo en ${espera} s.` })
  }

  recientes.push(ahora)
  porIp.set(ip, recientes)
  contadorDia++
}
