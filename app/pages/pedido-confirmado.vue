<script setup lang="ts">
definePageMeta({ layout: 'default' })
useSeoMeta({ title: 'Pedido confirmado', robots: 'noindex, nofollow' })
const ruta = useRoute()
</script>

<template>
  <div class="mx-auto max-w-lg px-6 py-24 text-center">
    <IconoCheck class="mx-auto h-12 w-12 text-acento" />
    <h1 class="mt-4 font-display text-4xl">Gracias por tu pedido</h1>
    <p class="mt-4 text-tinta-media">
      Tu código de pedido es <span class="dato text-tinta">{{ ruta.query.codigo }}</span>. Te escribimos al
      correo que dejaste apenas lo despachemos.
    </p>
    <NuxtLink to="/catalogo" class="mt-8 inline-block text-sm text-acento underline">Seguir viendo el catálogo</NuxtLink>
  </div>
</template>
