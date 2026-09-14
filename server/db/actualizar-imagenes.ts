/**
 * Script puntual: asigna las fotos reales generadas en public/productos/ a
 * cada producto sembrado. Se corre una sola vez tras generar las imágenes;
 * no forma parte del ciclo normal de seed/migrate.
 */
import { eq } from 'drizzle-orm'
import { closeDb, useDb } from './cliente'
import { productos } from './esquema'

const ARCHIVOS: Record<number, string> = {
  1: '1-vela-cafe-de-cocora.jpg',
  2: '2-vela-finca-de-altura.jpg',
  3: '3-difusor-recolector.jpg',
  4: '4-vela-chingaza.jpg',
  5: '5-vela-sumapaz.jpg',
  6: '6-bruma-de-monserrate-spray.jpg',
  7: '7-vela-fogata-del-llano.jpg',
  8: '8-vela-cabana-de-salento.jpg',
  9: '9-vela-brisa-de-taganga.jpg',
  10: '10-vela-mercado-de-getsemani.jpg',
  11: '11-difusor-palenque.jpg',
  12: '12-vela-panela-y-canela.jpg',
  13: '13-vela-mercado-de-especias.jpg',
  14: '14-vela-aguapanela-con-limon.jpg'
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
