/**
 * Script puntual: asigna las fotos reales generadas en public/productos/ a
 * cada producto sembrado. Se corre una sola vez tras generar las imágenes;
 * no forma parte del ciclo normal de seed/migrate.
 */
import { eq } from 'drizzle-orm'
import { closeDb, useDb } from './cliente'
import { productos } from './esquema'

const ARCHIVOS: Record<number, string> = {
  1: '1-vela-cafe-de-cocora.webp',
  2: '2-vela-finca-de-altura.webp',
  3: '3-difusor-recolector.webp',
  4: '4-vela-chingaza.webp',
  5: '5-vela-sumapaz.webp',
  6: '6-bruma-de-monserrate-spray.webp',
  7: '7-vela-fogata-del-llano.webp',
  8: '8-vela-cabana-de-salento.webp',
  9: '9-vela-brisa-de-taganga.webp',
  10: '10-vela-mercado-de-getsemani.webp',
  11: '11-difusor-palenque.webp',
  12: '12-vela-panela-y-canela.webp',
  13: '13-vela-mercado-de-especias.webp',
  14: '14-vela-aguapanela-con-limon.webp'
}

const db = useDb()
for (const [id, archivo] of Object.entries(ARCHIVOS)) {
  await db
    .update(productos)
    .set({ imagenUrl: `/productos/${archivo}` })
    .where(eq(productos.id, Number(id)))
}
console.log(`Imágenes asignadas a ${Object.keys(ARCHIVOS).length} productos`)
await closeDb()
