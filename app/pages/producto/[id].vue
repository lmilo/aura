<script setup lang="ts">
import { SITE_URL } from '#shared/sitio'

definePageMeta({ layout: 'default' })

const ruta = useRoute()
const { data: producto } = await useFetch(`/api/publico/productos/${ruta.params.id}`)
const { data: familias } = await useFetch('/api/publico/categorias')
const familiaNombre = computed(
  () => familias.value?.find((f) => f.productos.some((p) => p.id === producto.value?.id))?.nombre ?? ''
)

const url = computed(() => `${SITE_URL}/producto/${producto.value?.id}`)
// og:image y el `image` de Product en JSON-LD exigen URL absoluta — los
// validadores de rich results de Google descartan rutas relativas.
const imagenAbsoluta = computed(() =>
  producto.value?.imagenUrl ? `${SITE_URL}${producto.value.imagenUrl}` : undefined
)

useSeoMeta({
  title: () => producto.value?.nombre ?? 'Producto',
  description: () => producto.value?.descripcion ?? '',
  // 'product' es un og:type válido en la práctica, pero exige declarar el
  // namespace product: (og:price:amount, etc.) para que valga la pena frente
  // a 'website' — sin eso, y sin esa unión en el tipo de unhead, no aporta.
  ogType: 'website',
  ogUrl: () => url.value,
  ogTitle: () => producto.value?.nombre ?? '',
  ogDescription: () => producto.value?.descripcion ?? '',
  ogImage: () => imagenAbsoluta.value,
  twitterCard: 'summary_large_image',
  robots: () => (producto.value?.activo ? 'index, follow' : 'noindex, follow')
})

useHead({
  link: [{ rel: 'canonical', href: () => url.value }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() => {
        if (!producto.value) return '{}'
        return JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: producto.value.nombre,
          description: producto.value.descripcion,
          image: imagenAbsoluta.value ? [imagenAbsoluta.value] : undefined,
          category: familiaNombre.value || undefined,
          url: url.value,
          offers: {
            '@type': 'Offer',
            url: url.value,
            priceCurrency: 'COP',
            price: producto.value.precio,
            availability: producto.value.activo
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition'
          }
        })
      })
    }
  ]
})

const { agregar } = useCarrito()
const agregado = ref(false)
function agregarAlCarrito() {
  if (!producto.value) return
  agregar(producto.value)
  agregado.value = true
  setTimeout(() => (agregado.value = false), 1400)
}

// Colores de familia (calcados de --familia-* en main.css) para teñir la
// cera del visor 3D — un lookup simple en vez de leer la variable CSS
// computada, que en SSR/hidratación llega tarde para el primer frame.
const COLOR_FAMILIA: Record<string, string> = {
  Café: '#8a5a34',
  'Flores de páramo': '#5e7a52',
  'Madera y humo': '#4a4038',
  'Cítricos del Caribe': '#d98a3d',
  Especias: '#a63b2e'
}
const colorFamilia3D = computed(() => COLOR_FAMILIA[familiaNombre.value] ?? '#c99a6d')

const vista = ref<'foto' | '3d'>('foto')
</script>

<template>
  <div v-if="producto" class="mx-auto max-w-5xl px-6 py-12">
    <div class="grid gap-10 md:grid-cols-2">
      <div>
        <div class="mb-3 flex gap-1 rounded-full border border-[var(--borde)] p-1 text-sm" role="tablist">
          <button
            role="tab"
            :aria-selected="vista === 'foto'"
            class="rounded-full px-4 py-1.5 transition-colors"
            :class="vista === 'foto' ? 'bg-acento text-[var(--acento-tinta)]' : 'text-tinta-media'"
            @click="vista = 'foto'"
          >
            Foto
          </button>
          <button
            role="tab"
            :aria-selected="vista === '3d'"
            class="rounded-full px-4 py-1.5 transition-colors"
            :class="vista === '3d' ? 'bg-acento text-[var(--acento-tinta)]' : 'text-tinta-media'"
            @click="vista = '3d'"
          >
            Vista 3D
          </button>
        </div>
        <div class="tarjeta aspect-square overflow-hidden">
          <img
            v-if="vista === 'foto' && producto.imagenUrl"
            :src="producto.imagenUrl"
            :srcset="srcsetImagen(producto.imagenUrl)"
            sizes="(min-width: 1024px) 50vw, 100vw"
            :alt="producto.nombre"
            class="h-full w-full object-cover"
          />
          <div v-else-if="vista === 'foto'" class="flex h-full items-center justify-center text-tinta-tenue">
            <IconoVela class="h-16 w-16" />
          </div>
          <VelaVisor3D v-else :color-familia="colorFamilia3D" :nombre="producto.nombre" />
        </div>
        <p v-if="vista === '3d'" class="mt-2 text-center text-xs text-tinta-tenue">Arrastra para girar</p>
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
