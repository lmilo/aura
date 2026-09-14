<script setup lang="ts">
import { AROMAS } from '~/data/aromas'

definePageMeta({ layout: 'default' })

const ruta = useRoute()
const { data: familias } = await useFetch('/api/publico/categorias')
const familia = computed(() => familias.value?.find((f) => String(f.id) === ruta.params.familia))
const aromaRelacionado = computed(() => AROMAS.find((a) => a.familiaNombre === familia.value?.nombre))

useSeoMeta({
  title: () => familia.value?.nombre ?? 'Catálogo',
  description: () => familia.value?.descripcion ?? '',
  robots: 'index, follow'
})
</script>

<template>
  <div class="mx-auto max-w-6xl px-6 py-12">
    <div class="mt-6 flex flex-wrap gap-3">
      <NuxtLink v-for="f in familias" :key="f.id" :to="`/catalogo/${f.id}`">
        <PastillaFamilia :nombre="f.nombre" />
      </NuxtLink>
    </div>

    <template v-if="familia">
      <h1 class="mt-8 font-display text-4xl">{{ familia.nombre }}</h1>
      <p class="mt-2 max-w-xl text-tinta-media">{{ familia.descripcion }}</p>
      <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <TarjetaProducto v-for="p in familia.productos" :key="p.id" :producto="p" :familia-nombre="familia.nombre" />
      </div>
      <NuxtLink
        v-if="aromaRelacionado"
        :to="`/aroma/${aromaRelacionado.slug}`"
        class="mt-10 inline-block text-sm text-tinta-media hover:text-acento"
      >
        Leer sobre la nota {{ familia.nombre }} →
      </NuxtLink>
    </template>
  </div>
</template>
