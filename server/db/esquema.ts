import { relations, sql } from 'drizzle-orm'
import { boolean, check, index, integer, pgEnum, pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core'
import { ESTADOS } from '../../shared/pedido'

/* ─────────────────────────── Enumeraciones ─────────────────────────── */

/**
 * A diferencia de unidelicias (que vive "a la fe": QR + reportar por
 * WhatsApp + verificacion manual), Aura tiene pasarela real. El ciclo de
 * vida es simple porque quien decide la transicion es el webhook de Stripe,
 * no una persona:
 *
 *   pendiente   el pedido se creo y se genero el intento de pago. Stripe
 *               todavia no confirmo nada.
 *   pagado      el webhook `payment_intent.succeeded` disparo esto. Es la
 *               UNICA fuente de verdad — nunca se marca pagado desde el
 *               cliente ni desde una redireccion de exito.
 *   cancelado   se descarto a mano (no llega por webhook).
 */
export const estadoPedidoEnum = pgEnum('estado_pedido', ESTADOS as unknown as [string, ...string[]])

/* ─────────────────────────── Catalogo ─────────────────────────── */

/**
 * Familias olfativas. Metadatos con fila propia (a diferencia de
 * unidelicias, donde la categoria es un texto suelto en el producto):
 * aqui SI hace falta describirlas en el catalogo publico (cada familia
 * tiene su propio parrafo de presentacion), asi que ganan tabla real desde
 * el principio en vez de colgar de un texto.
 */
export const categorias = pgTable('categorias', {
  id: serial('id').primaryKey(),
  nombre: varchar('nombre', { length: 60 }).notNull().unique(),
  descripcion: text('descripcion'),
  orden: integer('orden').notNull().default(0)
})

export const productos = pgTable(
  'productos',
  {
    id: serial('id').primaryKey(),
    nombre: varchar('nombre', { length: 120 }).notNull(),
    descripcion: text('descripcion'),
    /** Notas olfativas para el filtro del catalogo y el prompt del quiz. */
    notasOlfativas: text('notas_olfativas').array().notNull().default([]),
    familiaId: integer('familia_id')
      .notNull()
      .references(() => categorias.id, { onDelete: 'restrict' }),
    /** COP enteros. Colombia no usa centavos y guardarlos invita a errores. */
    precio: integer('precio').notNull(),
    /** Nula hasta que la etapa de diseño genere y suba la foto real. */
    imagenUrl: text('imagen_url'),
    orden: integer('orden').notNull().default(0),
    activo: boolean('activo').notNull().default(true),
    creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [check('precio_positivo', sql`${t.precio} > 0`), index('productos_activo_orden_idx').on(t.activo, t.orden)]
)

/* ─────────────────────────── Pedidos ─────────────────────────── */

export const pedidos = pgTable(
  'pedidos',
  {
    id: serial('id').primaryKey(),
    /** Codigo corto que el cliente puede dictar/buscar, igual que unidelicias. */
    codigo: varchar('codigo', { length: 6 }).notNull().unique(),
    estado: estadoPedidoEnum('estado').notNull().default('pendiente'),
    clienteNombre: varchar('cliente_nombre', { length: 120 }).notNull(),
    clienteEmail: varchar('cliente_email', { length: 160 }).notNull(),
    direccionEnvio: text('direccion_envio').notNull(),
    /**
     * Calculado SIEMPRE en el servidor sumando las lineas al precio real de
     * `productos`. El cliente manda cantidades, nunca precios ni totales.
     */
    total: integer('total').notNull(),
    stripePaymentIntentId: varchar('stripe_payment_intent_id', { length: 255 }).unique(),
    creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
    pagadoEn: timestamp('pagado_en', { withTimezone: true }),
    /** Lo setea la dueña a mano desde el panel cuando despacha el pedido. */
    enviadoEn: timestamp('enviado_en', { withTimezone: true })
  },
  (t) => [
    check('total_no_negativo', sql`${t.total} >= 0`),
    index('pedidos_estado_creado_idx').on(t.estado, t.creadoEn)
  ]
)

export const pedidoLineas = pgTable(
  'pedido_lineas',
  {
    id: serial('id').primaryKey(),
    pedidoId: integer('pedido_id')
      .notNull()
      .references(() => pedidos.id, { onDelete: 'cascade' }),
    /** `restrict`: un producto ya vendido no se puede borrar de la historia. */
    productoId: integer('producto_id')
      .notNull()
      .references(() => productos.id, { onDelete: 'restrict' }),
    /** Nombre y precio congelados al momento de la venta. */
    nombre: varchar('nombre', { length: 120 }).notNull(),
    precioUnit: integer('precio_unit').notNull(),
    cantidad: integer('cantidad').notNull()
  },
  (t) => [
    check('cantidad_positiva', sql`${t.cantidad} > 0`),
    check('precio_unit_positivo', sql`${t.precioUnit} > 0`),
    index('pedido_lineas_pedido_idx').on(t.pedidoId)
  ]
)

/* ─────────────────────────── Cuenta ─────────────────────────── */

/** Una sola usuaria: la dueña de Aura. Sin registro abierto. */
export const usuarios = pgTable('usuarios', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 160 }).notNull().unique(),
  nombre: varchar('nombre', { length: 60 }).notNull(),
  hashClave: text('hash_clave').notNull(),
  versionSesion: integer('version_sesion').notNull().default(1),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow()
})

/* ─────────────────────────── Relaciones ─────────────────────────── */

export const pedidosRelaciones = relations(pedidos, ({ many }) => ({ lineas: many(pedidoLineas) }))
export const pedidoLineasRelaciones = relations(pedidoLineas, ({ one }) => ({
  pedido: one(pedidos, { fields: [pedidoLineas.pedidoId], references: [pedidos.id] }),
  producto: one(productos, { fields: [pedidoLineas.productoId], references: [productos.id] })
}))
export const productosRelaciones = relations(productos, ({ one, many }) => ({
  familia: one(categorias, { fields: [productos.familiaId], references: [categorias.id] }),
  lineas: many(pedidoLineas)
}))
export const categoriasRelaciones = relations(categorias, ({ many }) => ({ productos: many(productos) }))

/* ─────────────────────────── Tipos ─────────────────────────── */

export type Categoria = typeof categorias.$inferSelect
export type Producto = typeof productos.$inferSelect
export type ProductoNuevo = typeof productos.$inferInsert
export type Pedido = typeof pedidos.$inferSelect
export type PedidoLinea = typeof pedidoLineas.$inferSelect
export type Usuario = typeof usuarios.$inferSelect

export type { EstadoPedido } from '../../shared/pedido'
