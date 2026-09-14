import bcrypt from 'bcryptjs'
import { generarCodigo } from '../../shared/codigo'
import { closeDb, useDb } from './cliente'
import { categorias, pedidoLineas, pedidos, productos, usuarios } from './esquema'

const email = process.env.SEMILLA_EMAIL ?? 'aura@ejemplo.com'
const clave = process.env.SEMILLA_CLAVE ?? 'cambiame'

const db = useDb()

const [admin] = await db
  .insert(usuarios)
  .values({ email, nombre: 'Aura', hashClave: await bcrypt.hash(clave, 10) })
  .onConflictDoNothing({ target: usuarios.email })
  .returning()
console.log(admin ? `Usuaria admin creada: ${email}` : `Usuaria admin ya existia: ${email}`)

const FAMILIAS = [
  { nombre: 'Café', descripcion: 'Tueste, madera húmeda y el aroma de una finca cafetera al amanecer.' },
  { nombre: 'Flores de páramo', descripcion: 'Frailejón, agua fría y flores que solo crecen sobre los 3.000 msnm.' },
  { nombre: 'Madera y humo', descripcion: 'Cedro, leña y la calidez de una fogata en la montaña.' },
  { nombre: 'Cítricos del Caribe', descripcion: 'Lima, mandarina y la brisa salada de la costa.' },
  { nombre: 'Especias', descripcion: 'Canela, clavo y panela — el olor de una cocina de pueblo.' }
]

const familiaIds: Record<string, number> = {}
for (const [i, f] of FAMILIAS.entries()) {
  const [row] = await db
    .insert(categorias)
    .values({ nombre: f.nombre, descripcion: f.descripcion, orden: i })
    .onConflictDoNothing({ target: categorias.nombre })
    .returning()
  const id = row?.id ?? (await db.query.categorias.findFirst({ where: (c, { eq }) => eq(c.nombre, f.nombre) }))?.id
  if (!id) throw new Error(`No pude resolver la familia ${f.nombre}`)
  familiaIds[f.nombre] = id
}

const PRODUCTOS = [
  {
    familia: 'Café',
    nombre: 'Vela Café de Cocora',
    descripcion: 'Cera de soya con aceite esencial de café tostado, mecha de madera.',
    notas: ['café tostado', 'vainilla', 'madera húmeda'],
    precio: 58000
  },
  {
    familia: 'Café',
    nombre: 'Vela Finca de Altura',
    descripcion: 'Un tueste más oscuro, con fondo de cacao y avellana.',
    notas: ['café oscuro', 'cacao', 'avellana'],
    precio: 62000
  },
  {
    familia: 'Café',
    nombre: 'Difusor Recolector',
    descripcion: 'Varillas de ratán con esencia de café verde y flor de café.',
    notas: ['café verde', 'flor de café'],
    precio: 45000
  },
  {
    familia: 'Flores de páramo',
    nombre: 'Vela Chingaza',
    descripcion: 'Frescor de agua de páramo con fondo floral suave.',
    notas: ['frailejón', 'agua fría', 'musgo'],
    precio: 55000
  },
  {
    familia: 'Flores de páramo',
    nombre: 'Vela Sumapaz',
    descripcion: 'Flores silvestres de altura, ligera y verde.',
    notas: ['flores silvestres', 'hierba fresca'],
    precio: 55000
  },
  {
    familia: 'Flores de páramo',
    nombre: 'Bruma de Monserrate',
    descripcion: 'Ambientador en spray, niebla de montaña con toque floral.',
    notas: ['niebla', 'flores blancas'],
    precio: 38000
  },
  {
    familia: 'Madera y humo',
    nombre: 'Vela Fogata del Llano',
    descripcion: 'Leña, cedro y un toque ahumado — sin ser agresiva.',
    notas: ['leña', 'cedro', 'humo suave'],
    precio: 60000
  },
  {
    familia: 'Madera y humo',
    nombre: 'Vela Cabaña de Salento',
    descripcion: 'Madera de guadua y resina, cálida y envolvente.',
    notas: ['guadua', 'resina', 'vainilla'],
    precio: 64000
  },
  {
    familia: 'Cítricos del Caribe',
    nombre: 'Vela Brisa de Taganga',
    descripcion: 'Lima y mandarina sobre un fondo salado, muy fresca.',
    notas: ['lima', 'mandarina', 'sal marina'],
    precio: 52000
  },
  {
    familia: 'Cítricos del Caribe',
    nombre: 'Vela Mercado de Getsemaní',
    descripcion: 'Cítricos maduros con un toque de coco.',
    notas: ['naranja', 'coco', 'lima'],
    precio: 52000
  },
  {
    familia: 'Cítricos del Caribe',
    nombre: 'Difusor Palenque',
    descripcion: 'Cítricos y flor de azahar en varillas de ratán.',
    notas: ['azahar', 'lima'],
    precio: 45000
  },
  {
    familia: 'Especias',
    nombre: 'Vela Panela y Canela',
    descripcion: 'Panela derretida, canela y un toque de clavo — huele a diciembre.',
    notas: ['panela', 'canela', 'clavo'],
    precio: 58000
  },
  {
    familia: 'Especias',
    nombre: 'Vela Mercado de Especias',
    descripcion: 'Cardamomo, nuez moscada y jengibre, cálida y densa.',
    notas: ['cardamomo', 'nuez moscada', 'jengibre'],
    precio: 60000
  },
  {
    familia: 'Especias',
    nombre: 'Vela Aguapanela con Limón',
    descripcion: 'Panela y un toque cítrico — reconfortante, no empalagosa.',
    notas: ['panela', 'limón', 'jengibre'],
    precio: 58000
  }
]

const productoIds: Record<string, number> = {}
for (const [i, p] of PRODUCTOS.entries()) {
  const familiaId = familiaIds[p.familia]
  if (!familiaId) throw new Error(`Familia desconocida: ${p.familia}`)
  const [row] = await db
    .insert(productos)
    .values({
      nombre: p.nombre,
      descripcion: p.descripcion,
      notasOlfativas: p.notas,
      familiaId,
      precio: p.precio,
      imagenUrl: null,
      orden: i
    })
    .onConflictDoNothing()
    .returning()
  if (row) productoIds[p.nombre] = row.id
}
console.log(`Productos sembrados: ${Object.keys(productoIds).length}/${PRODUCTOS.length} (los que ya existían se omiten)`)

// Pedidos de ejemplo en distintos estados, solo si no hay ninguno todavía.
const existentes = await db.query.pedidos.findMany({ limit: 1 })
if (existentes.length === 0 && Object.keys(productoIds).length > 0) {
  const ids = Object.entries(productoIds)
  const ejemplo = async (estado: 'pendiente' | 'pagado' | 'cancelado', lineas: [string, number][]) => {
    const detalladas = lineas.map(([nombre, cantidad]) => {
      const prod = PRODUCTOS.find((p) => p.nombre === nombre)
      const productoId = productoIds[nombre]
      if (!prod || !productoId) throw new Error(`Producto de ejemplo desconocido: ${nombre}`)
      return { productoId, nombre, precioUnit: prod.precio, cantidad }
    })
    const total = detalladas.reduce((acc, l) => acc + l.precioUnit * l.cantidad, 0)
    const [pedido] = await db
      .insert(pedidos)
      .values({
        codigo: generarCodigo(),
        estado,
        clienteNombre: 'Cliente de prueba',
        clienteEmail: 'cliente@ejemplo.com',
        direccionEnvio: 'Calle 10 # 5-30, Bogotá',
        total,
        pagadoEn: estado === 'pagado' ? new Date() : null
      })
      .returning()
    if (!pedido) throw new Error('No se pudo crear el pedido de ejemplo')
    await db.insert(pedidoLineas).values(detalladas.map((l) => ({ ...l, pedidoId: pedido.id })))
  }
  await ejemplo('pendiente', [[ids[0]![0], 1]])
  await ejemplo('pagado', [
    [ids[1]![0], 2],
    [ids[3]![0], 1]
  ])
  await ejemplo('cancelado', [[ids[5]![0], 1]])
  console.log('3 pedidos de ejemplo creados (pendiente/pagado/cancelado)')
}

await closeDb()
