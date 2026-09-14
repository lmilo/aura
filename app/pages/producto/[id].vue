<script setup lang="ts">
definePageMeta({ layout: 'default' })

const ruta = useRoute()
const { data: producto } = await useFetch(`/api/publico/productos/${ruta.params.id}`)
const { data: familias } = await useFetch('/api/publico/categorias')
const familiaNombre = computed(
  () => familias.value?.find((f) => f.productos.some((p) => p.id === producto.value?.id))?.nombre ?? ''
)

useSeoMeta({
  title: () => producto.value?.nombre ?? 'Producto',
  description: () => producto.value?.descripcion ?? '',
  ogImage: () => producto.value?.imagenUrl ?? undefined
})

const { agregar } = useCarrito()
const agregado = ref(false)
function agregarAlCarrito() {
  if (!producto.value) return
  agregar(producto.value)
  agregado.value = true
  setTimeout(() => (agregado.value = false), 1400)
}
</script>

<template>
  <div v-if="producto" class="mx-auto max-w-5xl px-6 py-12">
    <div class="grid gap-10 md:grid-cols-2">
      <div class="tarjeta aspect-square overflow-hidden">
        <img v-if="producto.imagenUrl" :src="producto.imagenUrl" :alt="producto.nombre" class="h-full w-full object-cover" />
        <div v-else class="flex h-full items-center justify-center text-tinta-tenue">
          <IconoVela class="h-16 w-16" />
        </div>
      </div>
      <div>
        <PastillaFamilia v-if="familiaNombre" :nombre="familiaNombre" />
        <h1 class="mt-3 font-display text-4xl">{{ producto.nombre }}</h1>
        <p class="mt-4 text-lg leading-relaxed text-tinta-media">{{ producto.descripcion }}</p>

        <div class="mt-6 flex flex-wrap gap-2">
          <span
            v-for="n in producto.notasOlfativas"
            :key="n"
            class="rounded-full border border-[var(--borde)] px-3 py-1 text-sm text-tinta-media"
          >
            {{ n }}
          </span>
        </div>

        <p class="dato mt-8 text-3xl text-acento">{{ formatoPesos(producto.precio) }}</p>

        <button
          class="mt-6 w-full rounded-[10px] bg-acento py-3.5 font-medium text-[var(--acento-tinta)] transition-transform active:scale-[0.98] sm:w-auto sm:px-10"
          @click="agregarAlCarrito"
        >
          <span v-if="!agregado">Agregar al carrito</span>
          <span v-else class="flex items-center justify-center gap-2"><IconoCheck class="h-4 w-4" /> Agregado</span>
        </button>
      </div>
    </div>
  </div>
</template>
