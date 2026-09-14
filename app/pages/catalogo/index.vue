<script setup lang="ts">
definePageMeta({ layout: 'default' })
useSeoMeta({
  title: 'Catálogo',
  description: 'Todas las velas y fragancias artesanales de Aura, por familia olfativa.',
  robots: 'index, follow'
})

const { data: familias } = await useFetch('/api/publico/categorias')

function familiaDe(productoId: number) {
  return familias.value?.find((f) => f.productos.some((p) => p.id === productoId))?.nombre ?? ''
}

const todos = computed(() => (familias.value ?? []).flatMap((f) => f.productos.map((p) => ({ ...p, familiaNombre: f.nombre }))))
</script>

<template>
  <div class="mx-auto max-w-6xl px-6 py-12">
    <h1 class="font-display text-4xl">Catálogo</h1>
    <div class="mt-6 flex flex-wrap gap-3">
      <NuxtLink v-for="f in familias" :key="f.id" :to="`/catalogo/${f.id}`">
        <PastillaFamilia :nombre="f.nombre" />
      </NuxtLink>
    </div>
    <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <TarjetaProducto v-for="p in todos" :key="p.id" :producto="p" :familia-nombre="p.familiaNombre" />
    </div>
  </div>
</template>
