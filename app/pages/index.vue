<script setup lang="ts">
import { SITE_URL } from '#shared/sitio'

definePageMeta({ layout: 'default' })

useSeoMeta({
  title: 'Velas artesanales colombianas',
  description:
    'Aura: velas y fragancias artesanales inspiradas en lugares reales de Colombia — café, páramo, madera y humo, cítricos del Caribe, especias.',
  ogType: 'website',
  ogUrl: SITE_URL,
  ogTitle: 'Aura — velas artesanales colombianas',
  ogDescription: 'Velas y fragancias inspiradas en lugares reales de Colombia.',
  twitterCard: 'summary_large_image',
  robots: 'index, follow'
})

useHead({
  link: [{ rel: 'canonical', href: SITE_URL }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': `${SITE_URL}/#org`,
            name: 'Aura',
            url: SITE_URL,
            description: 'Velas y fragancias artesanales inspiradas en lugares reales de Colombia.'
          },
          {
            '@type': 'LocalBusiness',
            '@id': `${SITE_URL}/#negocio`,
            name: 'Aura',
            url: SITE_URL,
            priceRange: '$$',
            areaServed: 'CO'
          }
        ]
      })
    }
  ]
})

const { data: familias } = await useFetch('/api/publico/categorias')
const destacadas = computed(() => (familias.value ?? []).slice(0, 3))

onMounted(async () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const { gsap } = await import('gsap')
  const { ScrollTrigger } = await import('gsap/ScrollTrigger')
  gsap.registerPlugin(ScrollTrigger)
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((grupo) => {
    const items = grupo.querySelectorAll<HTMLElement>('[data-reveal-item]')
    gsap.fromTo(
      items,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.08, scrollTrigger: { trigger: grupo, start: 'top 82%' } }
    )
  })
})
</script>

<template>
  <div>
    <section class="mx-auto max-w-2xl px-6 pb-16 pt-20 text-center">
      <p class="dato mb-4 text-xs uppercase tracking-[0.14em] text-acento">Hecho a mano en Colombia</p>
      <h1 class="font-display text-5xl font-medium leading-[1.05] sm:text-6xl">
        Velas que huelen<br />a un lugar, no a un número.
      </h1>
      <p class="mt-6 text-lg text-tinta-media">
        Café de finca, páramo después de la lluvia, madera con humo de fogata. Cada vela describe un
        lugar real de Colombia antes de hablar de cera.
      </p>
      <div class="mt-8 flex flex-wrap items-center justify-center gap-4">
        <NuxtLink
          to="/quiz"
          class="rounded-[10px] bg-acento px-6 py-3 font-medium text-[var(--acento-tinta)] transition-transform active:scale-[0.97]"
        >
          Encuentra tu aroma
        </NuxtLink>
        <NuxtLink to="/catalogo" class="flex items-center gap-1 text-sm text-tinta-media hover:text-tinta">
          Ver el catálogo <IconoFlecha class="h-4 w-4" />
        </NuxtLink>
      </div>
    </section>

    <section class="mx-auto max-w-6xl px-6 py-12" data-reveal>
      <h2 class="mb-8 text-center font-display text-2xl">Tres familias, tres lugares</h2>
      <div class="grid gap-6 sm:grid-cols-3">
        <NuxtLink
          v-for="f in destacadas"
          :key="f.id"
          :to="`/catalogo/${f.id}`"
          data-reveal-item
          class="tarjeta group block overflow-hidden"
        >
          <div class="aspect-[4/3] overflow-hidden bg-[var(--bg)]">
            <img
              v-if="f.productos[0]?.imagenUrl"
              :src="f.productos[0].imagenUrl"
              :srcset="srcsetImagen(f.productos[0].imagenUrl)"
              sizes="(min-width: 1024px) 33vw, 100vw"
              loading="lazy"
              :alt="f.nombre"
              class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div class="p-5">
            <h3 class="font-display text-xl">{{ f.nombre }}</h3>
            <p class="mt-1 text-sm text-tinta-media">{{ f.descripcion }}</p>
          </div>
        </NuxtLink>
      </div>
    </section>

    <section class="mx-auto max-w-6xl px-6 pb-20" data-reveal>
      <div class="flex flex-wrap justify-center gap-3" data-reveal-item>
        <NuxtLink
          v-for="f in familias"
          :key="f.id"
          :to="`/catalogo/${f.id}`"
        >
          <PastillaFamilia :nombre="f.nombre" />
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
