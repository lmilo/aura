<script setup lang="ts">
const { lineas, total, abierto, quitar, cambiarCantidad } = useCarrito()
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div v-if="abierto" class="fixed inset-0 z-40 bg-black/30" @click="abierto = false" />
  </Transition>
  <Transition
    enter-active-class="transition duration-260 [transition-timing-function:var(--ease-out)]"
    enter-from-class="translate-x-full"
    enter-to-class="translate-x-0"
    leave-active-class="transition duration-200 [transition-timing-function:var(--ease-in-out)]"
    leave-from-class="translate-x-0"
    leave-to-class="translate-x-full"
  >
    <aside
      v-if="abierto"
      class="fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col bg-[var(--bg-elevado)] p-6 shadow-2xl"
    >
      <div class="flex items-center justify-between">
        <h2 class="font-display text-2xl">Tu carrito</h2>
        <button aria-label="Cerrar carrito" class="text-tinta-media hover:text-tinta" @click="abierto = false">
          <IconoCerrar class="h-5 w-5" />
        </button>
      </div>

      <p v-if="lineas.length === 0" class="mt-10 text-tinta-media">Todavía no has agregado nada.</p>

      <div v-else class="mt-6 flex-1 space-y-4 overflow-y-auto">
        <div v-for="l in lineas" :key="l.productoId" class="flex gap-3">
          <div class="h-16 w-16 shrink-0 overflow-hidden rounded-[10px] bg-[var(--bg)]">
            <img v-if="l.imagenUrl" :src="miniaturaImagen(l.imagenUrl)" :alt="l.nombre" class="h-full w-full object-cover" />
          </div>
          <div class="flex-1">
            <p class="text-sm font-medium leading-tight">{{ l.nombre }}</p>
            <p class="dato text-sm text-tinta-media">{{ formatoPesos(l.precio) }}</p>
            <div class="mt-1 flex items-center gap-2">
              <button
                class="h-6 w-6 rounded-full border border-[var(--borde)] text-sm"
                @click="cambiarCantidad(l.productoId, l.cantidad - 1)"
              >
                −
              </button>
              <span class="dato w-4 text-center text-sm">{{ l.cantidad }}</span>
              <button
                class="h-6 w-6 rounded-full border border-[var(--borde)] text-sm"
                @click="cambiarCantidad(l.productoId, l.cantidad + 1)"
              >
                +
              </button>
              <button class="ml-auto text-xs text-tinta-tenue underline" @click="quitar(l.productoId)">quitar</button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="lineas.length > 0" class="mt-6 border-t border-[var(--borde)] pt-4">
        <div class="flex items-center justify-between text-lg">
          <span>Total</span>
          <span class="dato font-semibold text-acento">{{ formatoPesos(total) }}</span>
        </div>
        <NuxtLink
          to="/checkout"
          class="mt-4 block w-full rounded-[10px] bg-acento py-3 text-center font-medium text-[var(--acento-tinta)] transition-transform active:scale-[0.98]"
          @click="abierto = false"
        >
          Ir a pagar
        </NuxtLink>
      </div>
    </aside>
  </Transition>
</template>
