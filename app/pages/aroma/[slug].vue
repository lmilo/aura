<script setup lang="ts">
import { AROMAS, buscarAroma } from '~/data/aromas'
import { SITE_URL } from '../../../shared/sitio'

const ruta = useRoute()
const aroma = computed(() => buscarAroma(String(ruta.params.slug)))

if (!aroma.value) {
  throw createError({ statusCode: 404, statusMessage: 'Contenido no encontrado' })
}

const { data: familias } = await useFetch('/api/publico/categorias')
const familiaReal = computed(() => familias.value?.find((f) => f.nombre === aroma.value?.familiaNombre))
// Paginas tematicas (sin familia real) muestran una muestra del catalogo completo.
const productosRelacionados = computed(() => {
  if (familiaReal.value) return familiaReal.value.productos
  return (familias.value ?? []).flatMap((f) => f.productos).slice(0, 6)
})

const url = computed(() => `${SITE_URL}/aroma/${aroma.value?.slug}`)

useSeoMeta({
  title: () => aroma.value?.titulo ?? '',
  description: () => aroma.value?.respuestaDirecta ?? '',
  ogType: 'article',
  ogUrl: () => url.value,
  ogTitle: () => aroma.value?.titulo ?? '',
  ogDescription: () => aroma.value?.respuestaDirecta ?? '',
  twitterCard: 'summary',
  robots: 'index, follow'
})

useHead({
  link: [{ rel: 'canonical', href: () => url.value }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: aroma.value?.titulo,
          description: aroma.value?.respuestaDirecta,
          url: url.value,
          inLanguage: 'es-CO',
          publisher: { '@type': 'Organization', name: 'Aura' }
        })
      )
    }
  ]
})
</script>

<template>
  <div v-if="aroma" class="mx-auto max-w-3xl px-6 py-12">
    <NuxtLink to="/aroma" class="text-sm text-tinta-media hover:text-acento">← Todas las notas</NuxtLink>

    <h1 class="mt-4 font-display text-4xl">{{ aroma.titulo }}</h1>

    <p class="mt-6 rounded-[10px] border border-[var(--borde)] bg-[var(--tarjeta)] p-5 text-lg leading-relaxed">
      {{ aroma.respuestaDirecta }}
    </p>

    <div class="prose-aura mt-8 space-y-5 text-tinta-media">
      <p v-for="(parrafo, i) in aroma.cuerpo" :key="i" v-html="parrafo" />
    </div>

    <template v-if="productosRelacionados.length">
      <h2 class="mt-12 font-display text-2xl">
        {{ familiaReal ? `Productos de ${familiaReal.nombre}` : 'Del catálogo' }}
      </h2>
      <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <TarjetaProducto
          v-for="p in productosRelacionados"
          :key="p.id"
          :producto="p"
          :familia-nombre="familiaReal?.nombre ?? ''"
        />
      </div>
    </template>
  </div>
</template>
