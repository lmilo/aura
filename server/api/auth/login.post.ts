import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db/cliente'
import { usuarios } from '../../db/esquema'

const esquema = z.object({
  email: z.email('Correo inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria')
})

export default defineEventHandler(async (event) => {
  const { email, password } = await readValidatedBody(event, esquema.parse)

  const [usuario] = await useDb()
    .select()
    .from(usuarios)
    .where(eq(usuarios.email, email.toLowerCase().trim()))
    .limit(1)

  const credencialesInvalidas = () => createError({ statusCode: 401, message: 'Correo o contraseña incorrectos' })

  if (!usuario) throw credencialesInvalidas()
  if (!(await bcrypt.compare(password, usuario.hashClave))) throw credencialesInvalidas()

  await setUserSession(event, {
    user: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, versionSesion: usuario.versionSesion }
  })

  return { ok: true }
})
