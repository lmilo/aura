import { z } from 'zod'
import { useDb } from '../../db/cliente'
import { productos } from '../../db/esquema'
import { requireActor } from '../../utils/guardias'

const esquema = z.object({
  nombre: z.string().min(1).max(120),
  descripcion: z.string().optional(),
  notasOlfativas: z.array(z.string()).default([]),
  familiaId: z.number().int(),
  precio: z.number().int().positive(),
  imagenUrl: z.string().nullable().optional(),
  orden: z.number().int().default(0)
})

export default defineEventHandler(async (event) => {
  await requireActor(event)
  const datos = await readValidatedBody(event, esquema.parse)
  const [creado] = await useDb().insert(productos).values(datos).returning()
  return creado
})
