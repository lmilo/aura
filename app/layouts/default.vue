<script setup lang="ts">
const { cantidadTotal, abierto } = useCarrito()
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg text-tinta">
    <header class="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
      <NuxtLink to="/" class="flex items-center gap-2 font-display text-2xl tracking-tight text-acento">
        <IconoVela class="h-6 w-6" />
        Aura
      </NuxtLink>
      <nav class="hidden items-center gap-6 text-sm sm:flex">
        <NuxtLink to="/catalogo" class="hover:text-acento">Catálogo</NuxtLink>
        <NuxtLink to="/quiz" class="hover:text-acento">Encuentra tu aroma</NuxtLink>
      </nav>
      <button
        class="relative text-tinta hover:text-acento"
        aria-label="Abrir carrito"
        @click="abierto = true"
      >
        <IconoCarrito class="h-6 w-6" />
        <span
          v-if="cantidadTotal > 0"
          class="dato absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-acento text-[10px] text-[var(--acento-tinta)]"
        >
          {{ cantidadTotal }}
        </span>
      </button>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="mx-auto w-full max-w-6xl px-6 py-10 text-sm text-tinta-tenue">
      <div class="flex flex-col items-start justify-between gap-4 border-t border-[var(--borde)] pt-6 sm:flex-row sm:items-center">
        <p>Aura — velas y fragancias artesanales de Colombia.</p>
        <NuxtLink to="/aroma" class="hover:text-acento">Notas y guías olfativas</NuxtLink>
        <p>© 2026</p>
      </div>
    </footer>

    <CarritoDrawer />
  </div>
</template>
