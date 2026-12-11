<script setup lang="ts">
definePageMeta({ layout: 'default' })
useSeoMeta({ title: 'Entrar al panel', robots: 'noindex, nofollow' })

const { fetch: refrescarSesion } = useUserSession()
const ruta = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const cargando = ref(false)
const error = ref('')

async function enviar() {
  cargando.value = true
  error.value = ''
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { email: email.value, password: password.value } })
    await refrescarSesion()
    const destino = typeof ruta.query.redirigir === 'string' ? ruta.query.redirigir : '/panel'
    await router.push(destino)
  } catch (e: any) {
    error.value = e?.data?.message ?? 'No se pudo iniciar sesión'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-sm px-6 py-16">
    <h1 class="font-display text-3xl">Panel Aura</h1>
    <p class="mt-2 text-tinta-media">Solo para la dueña de la tienda.</p>

    <form class="mt-8 space-y-4" @submit.prevent="enviar">
      <div>
        <label for="login-email" class="mb-1 block text-sm text-tinta-media">Correo</label>
        <input id="login-email" v-model="email" autocomplete="username" type="email" required class="w-full rounded-[10px] border border-[var(--borde)] bg-[var(--bg-elevado)] px-3 py-2.5" />
      </div>
      <div>
        <label for="login-password" class="mb-1 block text-sm text-tinta-media">Contraseña</label>
        <input id="login-password" v-model="password" autocomplete="current-password" type="password" required class="w-full rounded-[10px] border border-[var(--borde)] bg-[var(--bg-elevado)] px-3 py-2.5" />
      </div>
      <p v-if="error" class="text-sm text-peligro">{{ error }}</p>
      <button
        type="submit"
        :disabled="cargando"
        class="w-full rounded-[10px] bg-acento py-3 font-medium text-[var(--acento-tinta)] disabled:opacity-50"
      >
        {{ cargando ? 'Entrando…' : 'Entrar' }}
      </button>
    </form>
  </section>
</template>
