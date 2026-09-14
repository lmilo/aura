import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db/cliente'
import { productos } from '../../db/esquema'
import { noEncontrado, requireActor } from '../../utils/guardias'

const esquema = z.object({
  nombre: z.string().min(1).max(120).optional(),
  descripcion: z.string().optional(),
  notasOlfativas: z.array(z.string()).optional(),
  familiaId: z.number().int().optional(),
  precio: z.number().int().positive().optional(),
  imagenUrl: z.string().nullable().optional(),
  orden: z.number().int().optional(),
  activo: z.boolean().optional()
})

export default defineEventHandler(async (event) => {
  await requireActor(event)
  const id = Number(getRouterParam(event, 'id'))
  const cambios = await readValidatedBody(event, esquema.parse)

  const [actualizado] = await useDb().update(productos).set(cambios).where(eq(productos.id, id)).returning()
  if (!actualizado) noEncontrado('Producto')
  return actualizado
})
