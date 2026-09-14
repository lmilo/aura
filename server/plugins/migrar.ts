import { migrate } from 'drizzle-orm/postgres-js/migrator'
import { useDb } from '../db/cliente'

/**
 * Aplica las migraciones al arrancar, solo en produccion. En el plan
 * gratuito de Render no hay consola para correr un comando a mano, y un
 * despliegue con la base sin migrar deja la app rota — mismo patron que
 * gestor-fincas/Bruma.
 *
 * `import.meta.dev` y no `import.meta.env.PROD`: la segunda no existe en el
 * build de Nitro, la condicion se resolveria en tiempo de compilacion y el
 * plugin entero se eliminaria como codigo muerto.
 *
 * Con una sola instancia esto es seguro (Render free = 1 instancia).
 */
export default defineNitroPlugin(async () => {
  if (import.meta.dev) return

  const url = process.env.DATABASE_URL
  if (!url) {
    console.error('[migrar] falta DATABASE_URL: la aplicacion va a fallar')
    return
  }

  try {
    await migrate(useDb(), { migrationsFolder: './server/db/migraciones' })
    console.log('[migrar] migraciones al dia')
  } catch (e) {
    // No se relanza: un fallo aqui deja la app arriba para poder leer el
    // log. Si tumbara el proceso, Render reintentaria en bucle sin rastro.
    console.error('[migrar] fallaron las migraciones', e)
  }
})
