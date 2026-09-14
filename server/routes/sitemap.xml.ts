import { eq } from 'drizzle-orm'
import { AROMAS } from '../../app/data/aromas'
import { useDb } from '../db/cliente'
import { categorias, productos } from '../db/esquema'
import { SITE_URL } from '../../shared/sitio'

/**
 * Dinamico de verdad: las URL de producto y familia se generan consultando
 * la base (nunca una lista escrita a mano) — solo /aroma/* sale de un array
 * en codigo porque ese contenido SI es fijo (ver app/data/aromas.ts).
 */
export default defineEventHandler(async (event) => {
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')

  const db = useDb()
  const [familias, productosActivos] = await Promise.all([
    db.select().from(categorias),
    db.select({ id: productos.id }).from(productos).where(eq(productos.activo, true))
  ])

  const urls = [
    `${SITE_URL}/`,
    `${SITE_URL}/catalogo`,
    `${SITE_URL}/quiz`,
    `${SITE_URL}/aroma`,
    ...familias.map((f) => `${SITE_URL}/catalogo/${f.id}`),
    ...productosActivos.map((p) => `${SITE_URL}/producto/${p.id}`),
    ...AROMAS.map((a) => `${SITE_URL}/aroma/${a.slug}`)
  ]

  const xml = urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xml}\n</urlset>`
})
