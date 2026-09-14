/**
 * Tipos de dominio del pedido. Viven en shared/ (no en server/db/esquema.ts)
 * porque el navegador los necesita y no puede pasar por Drizzle para
 * tenerlos — mismo patrón que unidelicias.
 */
export const ESTADOS = ['pendiente', 'pagado', 'cancelado'] as const
export type EstadoPedido = (typeof ESTADOS)[number]
