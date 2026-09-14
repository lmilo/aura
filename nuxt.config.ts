import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-09-14',
  devtools: { enabled: true },

  modules: ['@nuxtjs/color-mode', 'nuxt-auth-utils', '@nuxt/fonts'],

  css: ['~/assets/css/main.css'],

  experimental: {
    viewTransition: true
  },

  routeRules: {
    '/': { swr: 60 },
    '/catalogo/**': { swr: 60 },
    '/panel/**': { ssr: true }
  },

  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      titleTemplate: '%s · Aura',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'color-scheme', content: 'light dark' }
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]
    }
  },

  fonts: {
    families: [
      { name: 'Cormorant', provider: 'google', weights: [500, 600] },
      { name: 'Work Sans', provider: 'google', weights: [400, 500, 600] },
      { name: 'Space Mono', provider: 'google', weights: [400, 700] }
    ]
  },

  vite: {
    // `as any`: pnpm resuelve dos copias de vite (la de Nuxt y la que
    // arrastra @nuxt/test-utils/vitest) con tipos nominalmente distintos
    // aunque compatibles en runtime — mismo problema y fix que en Bruma.
    plugins: [tailwindcss() as any]
  },

  colorMode: {
    classSuffix: '',
    preference: 'system',
    fallback: 'light',
    storageKey: 'aura-modo-color'
  },

  runtimeConfig: {
    // DATABASE_URL, ANTHROPIC_API_KEY, STRIPE_SECRET_KEY y
    // STRIPE_WEBHOOK_SECRET se leen directo de process.env en server/ (no
    // via runtimeConfig): esos modulos los importan tal cual los tests de
    // Vitest, fuera del contexto de Nitro.
    public: {
      // Unica llave que SI debe llegar al cliente: inicializa Stripe.js.
      stripePublishableKey: process.env.NUXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''
    }
  }
})
