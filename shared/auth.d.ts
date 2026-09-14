/**
 * Forma de la sesion de nuxt-auth-utils.
 *
 * Vive en shared/ y no en la raiz: el tsconfig.server.json que genera Nuxt 4
 * no incluye .d.ts sueltos de raiz, solo shared/**\/*.d.ts (aprendido
 * construyendo Bruma) — en la raiz la ampliacion no se veia desde
 * server/utils/guardias.ts.
 */
declare module '#auth-utils' {
  interface User {
    id: number
    nombre: string
    email: string
    versionSesion: number
  }
}

export {}
