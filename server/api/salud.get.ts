import { sql } from 'drizzle-orm'
import { useDb } from '../db/cliente'

/** Toca la base, no solo el proceso: responder sin llegar a Postgres no cuenta. */
export default defineEventHandler(async (event) => {
  try {
    await useDb().execute(sql`select 1`)
    return { ok: true }
  } catch {
    setResponseStatus(event, 503)
    return { ok: false, error: 'sin base de datos' }
  }
})
