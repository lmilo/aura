import { createError, type H3Event } from 'h3'

/** Actor autenticado o 401. Una sola usuaria, sin roles. */
export async function requireActor(event: H3Event): Promise<{ id: number; nombre: string; email: string }> {
  const { user } = await requireUserSession(event)
  return { id: user.id, nombre: user.nombre, email: user.email }
}

export function noEncontrado(recurso = 'Recurso'): never {
  throw createError({ statusCode: 404, message: `${recurso} no encontrado` })
}
