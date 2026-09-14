<script setup lang="ts">
definePageMeta({ layout: 'default' })
useSeoMeta({
  title: 'Encuentra tu aroma',
  description: 'Un quiz corto que recomienda tu familia olfativa Aura.',
  robots: 'index, follow'
})

type Pregunta = { clave: 'estadoAnimo' | 'momentoDelDia' | 'intensidadPreferida' | 'notaAEvitar'; texto: string; opciones: string[] }

const PREGUNTAS: Pregunta[] = [
  { clave: 'estadoAnimo', texto: '¿Cómo quieres sentirte?', opciones: ['Tranquilo', 'Con energía', 'Nostálgico', 'Enfocado'] },
  { clave: 'momentoDelDia', texto: '¿Para qué momento es?', opciones: ['Mañana', 'Tarde de trabajo', 'Noche de descanso', 'Una cena'] },
  { clave: 'intensidadPreferida', texto: '¿Qué tan intenso lo prefieres?', opciones: ['Sutil', 'Equilibrado', 'Envolvente'] },
  { clave: 'notaAEvitar', texto: '¿Qué prefieres evitar?', opciones: ['Dulce', 'Cítrico', 'Ahumado', 'Floral'] }
]

const paso = ref(0)
const respuestas = reactive<Record<string, string>>({})
const cargando = ref(false)
const error = ref('')
const resultado = ref<{
  familiaRecomendada: string
  razon: string
  productos: { id: number; nombre: string; precio: number; imagenUrl: string | null }[]
} | null>(null)

const preguntaActual = computed(() => PREGUNTAS[paso.value])
const progreso = computed(() => ((paso.value + (resultado.value ? 1 : 0)) / PREGUNTAS.length) * 100)

async function elegir(opcion: string) {
  if (!preguntaActual.value) return
  respuestas[preguntaActual.value.clave] = opcion
  if (paso.value < PREGUNTAS.length - 1) {
    paso.value++
    return
  }
  cargando.value = true
  error.value = ''
  try {
    // fetch nativo y no $fetch: el body `Record<string,string>` reactivo
    // contra la union tipada de rutas de Nuxt dispara "excessive stack
    // depth" en tsc (no es un error real de tipos, es un límite del
    // compilador) — este endpoint es solo cliente, no necesita el wrapper.
    const resp = await fetch('/api/publico/quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(respuestas)
    })
    if (!resp.ok) throw new Error('quiz falló')
    resultado.value = await resp.json()
  } catch {
    error.value = 'No pudimos generar tu recomendación en este momento — falta configurar la IA en este entorno.'
  } finally {
    cargando.value = false
  }
}

function reiniciar() {
  paso.value = 0
  resultado.value = null
  error.value = ''
  Object.keys(respuestas).forEach((k) => delete respuestas[k])
}
</script>

<template>
  <div class="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-6 py-16">
    <div class="mb-10 h-1 w-full overflow-hidden rounded-full bg-[var(--borde)]">
      <div class="h-full bg-acento transition-all duration-300" :style="{ width: `${progreso}%` }" />
    </div>

    <div v-if="cargando" class="text-center text-tinta-media">Buscando tu familia olfativa…</div>

    <div v-else-if="error" class="text-center">
      <p class="text-peligro">{{ error }}</p>
      <button class="mt-4 text-sm underline" @click="reiniciar">Volver a intentar</button>
    </div>

    <div v-else-if="resultado" class="text-center">
      <p class="dato text-xs uppercase tracking-[0.14em] text-acento">Tu familia recomendada</p>
      <h1 class="mt-2 font-display text-4xl">{{ resultado.familiaRecomendada }}</h1>
      <p class="mx-auto mt-4 max-w-md text-lg text-tinta-media">{{ resultado.razon }}</p>

      <div v-if="resultado.productos.length" class="mt-10 grid gap-6 sm:grid-cols-2">
        <TarjetaProducto
          v-for="p in resultado.productos"
          :key="p.id"
          :producto="p"
          :familia-nombre="resultado.familiaRecomendada"
        />
      </div>
      <button class="mt-8 text-sm text-tinta-media underline" @click="reiniciar">Hacer el quiz de nuevo</button>
    </div>

    <div v-else-if="preguntaActual" class="text-center">
      <h1 class="font-display text-3xl">{{ preguntaActual.texto }}</h1>
      <div class="mt-8 flex flex-col gap-3">
        <button
          v-for="op in preguntaActual.opciones"
          :key="op"
          class="tarjeta py-4 text-lg transition-transform active:scale-[0.98] hover:border-acento"
          @click="elegir(op)"
        >
          {{ op }}
        </button>
      </div>
    </div>
  </div>
</template>
