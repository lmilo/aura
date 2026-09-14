import { migrate } from 'drizzle-orm/postgres-js/migrator'
import { closeDb, useDb } from './cliente'

/**
 * Se corre a mano en desarrollo (`pnpm db:migrar`). En produccion migra sola
 * el plugin `server/plugins/migrar.ts` al arrancar el contenedor — el plan
 * gratuito de Render no da consola para correr un comando aparte.
 */
await migrate(useDb(), { migrationsFolder: './server/db/migraciones' })
console.log('Migraciones aplicadas')
await closeDb()
