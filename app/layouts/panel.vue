<script setup lang="ts">
const { user, clear } = useUserSession()
const router = useRouter()

async function salir() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await clear()
  router.push('/panel/login')
}
</script>

<template>
  <div class="min-h-screen bg-bg text-tinta">
    <header class="border-b border-[var(--borde)]">
      <div class="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <NuxtLink to="/panel" class="font-display text-xl">Panel Aura</NuxtLink>
        <div class="flex items-center gap-4 text-sm text-tinta-media">
          <span v-if="user">{{ user.nombre }}</span>
          <button class="underline" @click="salir">Salir</button>
        </div>
      </div>
    </header>
    <main class="mx-auto max-w-5xl px-6 py-10">
      <slot />
    </main>
  </div>
</template>
