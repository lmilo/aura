<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: 'auth' })
useSeoMeta({ title: 'Pedidos', robots: 'noindex, nofollow' })

type EstadoPedido = 'pendiente' | 'pagado' | 'cancelado'
type Pedido = {
  id: number
  codigo: string
  estado: EstadoPedido
  clienteNombre: string
  clienteEmail: string
  total: number
  creadoEn: string
  enviadoEn: string | null
}
type ProductoAdmin = {
  id: number
  nombre: string
  precio: number
  activo: boolean
  familia: { nombre: string }
}

const filtro = ref<EstadoPedido | ''>('')
const { data: pedidos, refresh: refrescarPedidos } = await useFetch<Pedido[]>('/api/pedidos', {
  query: computed(() => (filtro.value ? { estado: filtro.value } : {}))
})
const { data: productos, refresh: refrescarProductos } = await useFetch<ProductoAdmin[]>('/api/productos')

const colorEstado: Record<EstadoPedido, string> = {
  pendiente: 'var(--tinta-tenue)',
  pagado: 'var(--exito)',
  cancelado: 'var(--peligro)'
}

async function marcarEnviado(id: number, valor: boolean) {
  await $fetch(`/api/pedidos/${id}`, { method: 'PATCH', body: { marcarEnviado: valor } })
  refrescarPedidos()
}

async function actualizarProducto(p: ProductoAdmin, cambios: Partial<{ precio: number; activo: boolean }>) {
  await $fetch(`/api/productos/${p.id}`, { method: 'PATCH', body: cambios })
  refrescarProductos()
}
</script>

<template>
  <div class="space-y-12">
    <section>
      <div class="flex items-center justify-between">
        <h1 class="font-display text-3xl">Pedidos</h1>
        <select v-model="filtro" class="rounded-[10px] border border-[var(--borde)] bg-[var(--bg-elevado)] px-3 py-1.5 text-sm">
          <option value="">Todos</option>
          <option value="pendiente">Pendiente</option>
          <option value="pagado">Pagado</option>
          <option value="cancelado">Cancelado</option>
        </select>
      </div>
      <div class="mt-4 overflow-x-auto tarjeta">
        <table class="w-full text-left text-sm">
          <thead class="text-tinta-media">
            <tr>
              <th class="px-4 py-3">Código</th>
              <th class="px-4 py-3">Cliente</th>
              <th class="px-4 py-3">Total</th>
              <th class="px-4 py-3">Estado</th>
              <th class="px-4 py-3">Enviado</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in pedidos" :key="p.id" class="border-t border-[var(--borde)]">
              <td class="dato px-4 py-3">{{ p.codigo }}</td>
              <td class="px-4 py-3">
                <div>{{ p.clienteNombre }}</div>
                <div class="text-xs text-tinta-media">{{ p.clienteEmail }}</div>
              </td>
              <td class="dato px-4 py-3">{{ formatoPesos(p.total) }}</td>
              <td class="px-4 py-3">
                <span class="pastilla" :style="{ backgroundColor: `color-mix(in oklab, ${colorEstado[p.estado]} 18%, transparent)`, color: colorEstado[p.estado] }">
                  {{ p.estado }}
                </span>
              </td>
              <td class="px-4 py-3">
                <button
                  v-if="p.estado === 'pagado'"
                  class="text-xs underline"
                  @click="marcarEnviado(p.id, !p.enviadoEn)"
                >
                  {{ p.enviadoEn ? 'Enviado ✓' : 'Marcar enviado' }}
                </button>
                <span v-else class="text-xs text-tinta-tenue">—</span>
              </td>
            </tr>
            <tr v-if="pedidos && pedidos.length === 0">
              <td colspan="5" class="px-4 py-6 text-center text-tinta-media">No hay pedidos con ese filtro.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section>
      <h2 class="font-display text-3xl">Catálogo</h2>
      <div class="mt-4 overflow-x-auto tarjeta">
        <table class="w-full text-left text-sm">
          <thead class="text-tinta-media">
            <tr>
              <th class="px-4 py-3">Producto</th>
              <th class="px-4 py-3">Familia</th>
              <th class="px-4 py-3">Precio</th>
              <th class="px-4 py-3">Activo</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in productos" :key="p.id" class="border-t border-[var(--borde)]">
              <td class="px-4 py-3">{{ p.nombre }}</td>
              <td class="px-4 py-3 text-tinta-media">{{ p.familia?.nombre }}</td>
              <td class="px-4 py-3">
                <input
                  class="dato w-28 rounded-[8px] border border-[var(--borde)] bg-[var(--bg)] px-2 py-1"
                  type="number"
                  :value="p.precio"
                  @change="actualizarProducto(p, { precio: Number(($event.target as HTMLInputElement).value) })"
                />
              </td>
              <td class="px-4 py-3">
                <input type="checkbox" :checked="p.activo" @change="actualizarProducto(p, { activo: ($event.target as HTMLInputElement).checked })" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
