<script setup lang="ts">
defineProps<{
  producto: { id: number; nombre: string; precio: number; imagenUrl: string | null }
  familiaNombre: string
}>()
</script>

<template>
  <NuxtLink :to="`/producto/${producto.id}`" class="tarjeta group block overflow-hidden transition-transform duration-200 hover:-translate-y-1">
    <div class="aspect-square overflow-hidden bg-[var(--bg)]">
      <img
        v-if="producto.imagenUrl"
        :src="producto.imagenUrl"
        :srcset="srcsetImagen(producto.imagenUrl)"
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
        loading="lazy"
        width="800"
        height="800"
        :alt="producto.nombre"
        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div v-else class="flex h-full w-full items-center justify-center text-tinta-tenue">
        <IconoVela class="h-10 w-10" />
      </div>
    </div>
    <div class="p-4">
      <PastillaFamilia :nombre="familiaNombre" class="mb-2" />
      <h3 class="font-display text-xl leading-tight">{{ producto.nombre }}</h3>
      <p class="dato mt-1 text-acento">{{ formatoPesos(producto.precio) }}</p>
    </div>
  </NuxtLink>
</template>
