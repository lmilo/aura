type LineaCarrito = {
  productoId: number
  nombre: string
  precio: number
  imagenUrl: string | null
  cantidad: number
}

const LLAVE = 'aura:carrito:v1'

// Estado modulo-level: un solo carrito compartido por toda la app, sin
// libreria de estado — no hace falta mas que un ref reactivo + localStorage.
const lineas = ref<LineaCarrito[]>([])
const abierto = ref(false)
let cargado = false

function cargar() {
  if (cargado || !import.meta.client) return
  cargado = true
  try {
    const crudo = localStorage.getItem(LLAVE)
    if (crudo) lineas.value = JSON.parse(crudo)
  } catch {
    // localStorage puede fallar (modo privado, cuota) — el carrito arranca vacio.
  }
}

function guardar() {
  if (!import.meta.client) return
  try {
    localStorage.setItem(LLAVE, JSON.stringify(lineas.value))
  } catch {
    // idem: no bloquear la compra por un fallo de storage.
  }
}

export function useCarrito() {
  // Después de hidratar, no durante el setup: si no, el badge del carrito
  // sale en el cliente y no en el HTML del servidor (hydration mismatch).
  if (getCurrentInstance()) onMounted(cargar)
  else cargar()

  const total = computed(() => lineas.value.reduce((acc, l) => acc + l.precio * l.cantidad, 0))
  const cantidadTotal = computed(() => lineas.value.reduce((acc, l) => acc + l.cantidad, 0))

  function agregar(producto: { id: number; nombre: string; precio: number; imagenUrl: string | null }) {
    const existente = lineas.value.find((l) => l.productoId === producto.id)
    if (existente) existente.cantidad++
    else
      lineas.value.push({
        productoId: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        imagenUrl: producto.imagenUrl,
        cantidad: 1
      })
    guardar()
    abierto.value = true
  }

  function quitar(productoId: number) {
    lineas.value = lineas.value.filter((l) => l.productoId !== productoId)
    guardar()
  }

  function cambiarCantidad(productoId: number, cantidad: number) {
    const linea = lineas.value.find((l) => l.productoId === productoId)
    if (!linea) return
    if (cantidad <= 0) return quitar(productoId)
    linea.cantidad = cantidad
    guardar()
  }

  function vaciar() {
    lineas.value = []
    guardar()
  }

  return { lineas, total, cantidadTotal, abierto, agregar, quitar, cambiarCantidad, vaciar }
}
