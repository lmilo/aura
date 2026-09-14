export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, fetch: refrescarSesion } = useUserSession()

  if (import.meta.server && !loggedIn.value) {
    await refrescarSesion()
  }

  if (!loggedIn.value) {
    return navigateTo({ path: '/panel/login', query: { redirigir: to.fullPath } })
  }
})
