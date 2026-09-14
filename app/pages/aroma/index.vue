<script setup lang="ts">
import { AROMAS } from '~/data/aromas'

useSeoMeta({
  title: 'Notas y guías olfativas',
  description: 'Qué significa cada nota olfativa colombiana, familia por familia, y cómo elegir según la ocasión.',
  robots: 'index, follow'
})
</script>

<template>
  <div class="mx-auto max-w-4xl px-6 py-12">
    <h1 class="font-display text-4xl">Notas y guías olfativas</h1>
    <p class="mt-3 max-w-xl text-tinta-media">
      Cada familia de Aura viene de un lugar real de Colombia. Aquí explicamos qué significa cada nota.
    </p>
    <div class="mt-8 grid gap-4 sm:grid-cols-2">
      <NuxtLink
        v-for="a in AROMAS"
        :key="a.slug"
        :to="`/aroma/${a.slug}`"
        class="tarjeta block p-5 transition-transform hover:-translate-y-0.5"
      >
        <h2 class="font-display text-xl">{{ a.titulo }}</h2>
        <p class="mt-2 text-sm text-tinta-media">{{ a.respuestaDirecta }}</p>
      </NuxtLink>
    </div>
  </div>
</template>
