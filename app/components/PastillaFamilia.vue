<script setup lang="ts">
const props = defineProps<{ nombre: string }>()
const color = computed(() => colorFamilia(props.nombre))
</script>

<template>
  <span
    class="pastilla"
    :style="{ backgroundColor: `color-mix(in oklab, ${color} 18%, transparent)`, color }"
  >
    {{ nombre }}
  </span>
</template>
