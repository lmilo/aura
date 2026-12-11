<script setup lang="ts">
definePageMeta({ layout: 'default' })
useSeoMeta({ title: 'Pagar', description: 'Termina tu pedido en Aura.', robots: 'noindex, nofollow' })

const { lineas, total, vaciar } = useCarrito()
const config = useRuntimeConfig()
const router = useRouter()

const nombre = ref('')
const email = ref('')
const direccion = ref('')
const enviando = ref(false)
const errorPedido = ref('')
const clientSecret = ref('')
const codigoPedido = ref('')
const avisoStripe = ref('')
const contenedorPago = ref<HTMLDivElement | null>(null)
const pagando = ref(false)
const errorPago = ref('')

async function crearPedido() {
  if (lineas.value.length === 0) return
  enviando.value = true
  errorPedido.value = ''
  try {
    const resp = await $fetch('/api/publico/pedidos', {
      method: 'POST',
      body: {
        clienteNombre: nombre.value,
        clienteEmail: email.value,
        direccionEnvio: direccion.value,
        lineas: lineas.value.map((l) => ({ productoId: l.productoId, cantidad: l.cantidad }))
      }
    })
    codigoPedido.value = resp.codigo
    if (!resp.clientSecret) {
      // El pedido sí se creó — solo Stripe no pudo iniciar el pago (llaves
      // ausentes/placeholder). Se muestra el pedido igual, con el aviso.
      avisoStripe.value = 'No se pudo iniciar el pago (Stripe no está configurado en este entorno). Tu pedido quedó guardado con el código de arriba.'
      clientSecret.value = 'sin-pago'
      return
    }
    clientSecret.value = resp.clientSecret
    await montarStripe()
  } catch (e: any) {
    errorPedido.value = e?.data?.message ?? 'No se pudo crear el pedido. Revisa los datos e intenta otra vez.'
  } finally {
    enviando.value = false
  }
}

let elements: any = null
let stripe: any = null

async function montarStripe() {
  const llave = config.public.stripePublishableKey
  if (!llave) {
    avisoStripe.value = 'Stripe no está configurado en este entorno — el pedido quedó creado, pero el pago no se puede procesar aún.'
    return
  }
  const { loadStripe } = await import('@stripe/stripe-js')
  stripe = await loadStripe(llave)
  if (!stripe) {
    avisoStripe.value = 'No se pudo inicializar Stripe con la llave configurada.'
    return
  }
  elements = stripe.elements({
    clientSecret: clientSecret.value,
    appearance: {
      theme: 'flat',
      variables: {
        colorPrimary: '#c1502e',
        colorBackground: 'transparent',
        colorText: 'var(--tinta)',
        fontFamily: 'Work Sans, sans-serif',
        borderRadius: '10px'
      },
      rules: {
        '.Input': { border: '1px solid var(--vidrio-borde)', backgroundColor: 'rgba(255,255,255,0.4)' },
        '.Label': { color: 'var(--tinta-media)' }
      }
    }
  })
  await nextTick()
  const pagoElement = elements.create('payment')
  pagoElement.mount(contenedorPago.value)
}

async function pagar() {
  if (!stripe || !elements) return
  pagando.value = true
  errorPago.value = ''
  const { error } = await stripe.confirmPayment({
    elements,
    confirmParams: { return_url: `${window.location.origin}/pedido-confirmado?codigo=${codigoPedido.value}` },
    redirect: 'if_required'
  })
  if (error) {
    errorPago.value = error.message ?? 'El pago no se pudo procesar.'
    pagando.value = false
    return
  }
  vaciar()
  router.push(`/pedido-confirmado?codigo=${codigoPedido.value}`)
}
</script>

<template>
  <div class="mx-auto max-w-3xl px-6 py-12">
    <h1 class="font-display text-4xl">Pagar</h1>

    <div v-if="lineas.length === 0 && !codigoPedido" class="mt-8 text-tinta-media">
      Tu carrito está vacío. <NuxtLink to="/catalogo" class="underline">Ir al catálogo</NuxtLink>.
    </div>

    <template v-else>
      <div class="mt-6 tarjeta p-5">
        <p class="mb-2 text-sm text-tinta-media">Resumen</p>
        <div v-for="l in lineas" :key="l.productoId" class="flex justify-between py-1 text-sm">
          <span>{{ l.cantidad }}× {{ l.nombre }}</span>
          <span class="dato">{{ formatoPesos(l.precio * l.cantidad) }}</span>
        </div>
        <div class="mt-2 flex justify-between border-t border-[var(--borde)] pt-2 font-medium">
          <span>Total</span>
          <span class="dato text-acento">{{ formatoPesos(total) }}</span>
        </div>
      </div>

      <form v-if="!clientSecret" class="mt-8 space-y-4" @submit.prevent="crearPedido">
        <div>
          <label for="co-nombre" class="mb-1 block text-sm text-tinta-media">Nombre</label>
          <input id="co-nombre" v-model="nombre" required class="w-full rounded-[10px] border border-[var(--borde)] bg-[var(--bg-elevado)] px-4 py-2.5" />
        </div>
        <div>
          <label for="co-email" class="mb-1 block text-sm text-tinta-media">Correo</label>
          <input id="co-email" v-model="email" type="email" required class="w-full rounded-[10px] border border-[var(--borde)] bg-[var(--bg-elevado)] px-4 py-2.5" />
        </div>
        <div>
          <label for="co-direccion" class="mb-1 block text-sm text-tinta-media">Dirección de envío</label>
          <textarea id="co-direccion" v-model="direccion" required rows="2" class="w-full rounded-[10px] border border-[var(--borde)] bg-[var(--bg-elevado)] px-4 py-2.5" />
        </div>
        <p v-if="errorPedido" class="text-sm text-peligro">{{ errorPedido }}</p>
        <button
          type="submit"
          :disabled="enviando"
          class="w-full rounded-[10px] bg-acento py-3.5 font-medium text-[var(--acento-tinta)] transition-transform active:scale-[0.98] disabled:opacity-50"
        >
          {{ enviando ? 'Creando pedido…' : 'Continuar al pago' }}
        </button>
      </form>

      <!--
        Único panel de vidrio del sitio (ver BRAND.md): el checkout es el
        momento transaccional, ahí sí conviene el lenguaje "seguro / moderno".
      -->
      <div v-else class="panel-vidrio mt-8 p-6">
        <p class="mb-4 text-sm text-tinta-media">
          Pedido <span class="dato text-tinta">{{ codigoPedido }}</span> creado.
          <template v-if="!avisoStripe">Completa el pago:</template>
        </p>
        <p v-if="avisoStripe" class="rounded-[10px] border border-[var(--peligro)]/40 bg-[var(--peligro)]/10 p-4 text-sm text-peligro">
          {{ avisoStripe }}
        </p>
        <template v-else>
          <div ref="contenedorPago" />
          <p v-if="errorPago" class="mt-3 text-sm text-peligro">{{ errorPago }}</p>
          <button
            :disabled="pagando"
            class="mt-5 w-full rounded-[10px] bg-acento py-3.5 font-medium text-[var(--acento-tinta)] transition-transform active:scale-[0.98] disabled:opacity-50"
            @click="pagar"
          >
            {{ pagando ? 'Procesando…' : `Pagar ${formatoPesos(total)}` }}
          </button>
        </template>
      </div>
    </template>
  </div>
</template>
