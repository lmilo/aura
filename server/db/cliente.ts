import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as esquema from './esquema'

/**
 * Cliente compartido entre el runtime de Nitro y los scripts de CLI (seed,
 * migrar). Se crea perezosamente para que importar el modulo no abra
 * conexiones en los tests.
 */
let _db: ReturnType<typeof drizzle<typeof esquema>> | null = null
let _sql: ReturnType<typeof postgres> | null = null

function cadenaConexion(): string {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('Falta DATABASE_URL en el entorno')
  return url
}

export function useDb() {
  if (!_db) {
    _sql = postgres(cadenaConexion(), { max: 10 })
    _db = drizzle(_sql, { schema: esquema })
  }
  return _db
}

export async function closeDb() {
  await _sql?.end()
  _sql = null
  _db = null
}

export { esquema }
