import { eq } from 'drizzle-orm'
import { useDb } from '../../db/cliente'
import { categorias, productos } from '../../db/esquema'

/** Catálogo público: familias olfativas con sus productos activos. */
export default defineEventHandler(async () => {
  const db = useDb()
  const familias = await db.query.categorias.findMany({ orderBy: (c, { asc }) => asc(c.orden) })
  const activos = await db.select().from(productos).where(eq(productos.activo, true))

  return familias.map((f) => ({
    ...f,
    productos: activos.filter((p) => p.familiaId === f.id).sort((a, b) => a.orden - b.orden)
  }))
})
