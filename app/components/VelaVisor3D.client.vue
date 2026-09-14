<script setup lang="ts">
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const props = withDefaults(
  defineProps<{
    colorFamilia?: string
    nombre?: string
  }>(),
  { colorFamilia: '#c99a6d', nombre: 'vela' }
)

const contenedor = ref<HTMLDivElement | null>(null)
let raf = 0

onMounted(() => {
  const el = contenedor.value
  if (!el) return

  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Fondo de estudio oscuro fijo: el visor 3D vive dentro de una tarjeta que
  // puede estar en modo claro, pero el producto se fotografia/renderiza
  // siempre sobre un fondo oscuro tipo estudio (misma direccion que las
  // fotos generadas del catalogo) para que ambas vistas — foto y 3D — se
  // sientan del mismo sistema.
  const FONDO = 0x1a130e

  const escena = new THREE.Scene()
  escena.background = new THREE.Color(FONDO)

  const camara = new THREE.PerspectiveCamera(38, el.clientWidth / el.clientHeight, 0.1, 20)
  camara.position.set(0, 0.55, 4.2)

  const renderizador = new THREE.WebGLRenderer({ antialias: true })
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderizador.setSize(el.clientWidth, el.clientHeight)
  renderizador.shadowMap.enabled = true
  renderizador.shadowMap.type = THREE.PCFSoftShadowMap
  el.appendChild(renderizador.domElement)

  // Ambiente generado (RoomEnvironment), no un HDR externo: sin esto el
  // vidrio con transmission=1 se ve negro/plano porque no tiene nada que
  // reflejar/refractar. Procedural, cero assets que cargar.
  const pmrem = new THREE.PMREMGenerator(renderizador)
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

  // ── Grupo del producto (lo que gira) ──────────────────────────────────
  const producto = new THREE.Group()
  escena.add(producto)

  // Vidrio del frasco: PhysicalMaterial con transmission, no Basic/Standard
  // — es la unica forma de que se vea vidrio de verdad y no un plastico
  // opaco tenido.
  const vidrio = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.88, 1.55, 48, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0xfff6ea,
      metalness: 0,
      roughness: 0.04,
      transmission: 1,
      thickness: 0.35,
      ior: 1.45,
      side: THREE.DoubleSide,
      envMapIntensity: 1.2
    })
  )
  vidrio.position.y = 0.05
  producto.add(vidrio)

  // Base del frasco (el fondo del vidrio SI tiene algo de opacidad/grosor
  // visible desde abajo — un cilindro cerrado por dentro se ve raro).
  const baseVidrio = new THREE.Mesh(
    new THREE.CircleGeometry(0.88, 48),
    new THREE.MeshPhysicalMaterial({ color: 0xfff6ea, roughness: 0.05, transmission: 0.9, ior: 1.45 })
  )
  baseVidrio.rotation.x = -Math.PI / 2
  baseVidrio.position.y = -0.72
  producto.add(baseVidrio)

  // Cera: tinte de familia mezclado con crema base, con un toque de
  // translucidez (transmission bajo) — la cera deja pasar algo de luz
  // cerca de la mecha, no es un solido opaco.
  const colorCera = new THREE.Color('#f3e6ce').lerp(new THREE.Color(props.colorFamilia), 0.32)
  const cera = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.8, 1.28, 40),
    new THREE.MeshPhysicalMaterial({
      color: colorCera,
      roughness: 0.65,
      transmission: 0.18,
      thickness: 0.6,
      ior: 1.3
    })
  )
  cera.position.y = -0.05
  cera.castShadow = true
  producto.add(cera)

  // Mecha
  const mecha = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.022, 0.34, 10),
    new THREE.MeshStandardMaterial({ color: 0x241a12, roughness: 0.9 })
  )
  mecha.position.y = 0.76
  producto.add(mecha)

  // Llama: solido de revolucion (gota), no un cono generico — un cono da
  // una llama con base recta y punta filosa pareja; la lathe con un perfil
  // que se ensancha antes de afilarse lee como llama real.
  const perfilLlama = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.05, 0.03),
    new THREE.Vector2(0.09, 0.11),
    new THREE.Vector2(0.1, 0.2),
    new THREE.Vector2(0.065, 0.32),
    new THREE.Vector2(0.026, 0.4),
    new THREE.Vector2(0, 0.47)
  ]
  const llama = new THREE.Mesh(
    new THREE.LatheGeometry(perfilLlama, 20),
    new THREE.MeshStandardMaterial({
      color: 0xffb35c,
      emissive: 0xff8c2e,
      emissiveIntensity: 2.2,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    })
  )
  llama.position.y = 0.95
  producto.add(llama)

  // Halo de resplandor: un plano con textura radial generada en canvas
  // (sin archivo externo) + blending aditivo — sustituye a un pase de
  // bloom completo (postprocesado fuera de alcance aqui) para dar el
  // brillo suave alrededor de la llama.
  function texturaHalo() {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,190,110,0.85)')
    g.addColorStop(0.4, 'rgba(255,150,60,0.35)')
    g.addColorStop(1, 'rgba(255,150,60,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 1.1),
    new THREE.MeshBasicMaterial({
      map: texturaHalo(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  )
  halo.position.y = 1.0
  producto.add(halo)

  // ── Luz de la propia llama ─────────────────────────────────────────────
  const luzLlama = new THREE.PointLight(0xffa84f, 3.2, 4.5, 2)
  luzLlama.position.set(0, 1.0, 0)
  luzLlama.castShadow = false // fuente pequeña y muy cerca: la sombra tiembla mas de lo que aporta
  producto.add(luzLlama)

  // Resplandor calido de la cera bajo la mecha (una luz muy corta, solo
  // para que la cera cercana a la mecha se vea encendida por dentro).
  const luzCera = new THREE.PointLight(0xffb066, 0.9, 1.4, 2)
  luzCera.position.set(0, 0.55, 0)
  producto.add(luzCera)

  // ── Iluminacion de estudio (tres puntos, calida) ───────────────────────
  const clave = new THREE.DirectionalLight(0xffe4c4, 1.3)
  clave.position.set(3, 3.5, 2.5)
  clave.castShadow = true
  clave.shadow.mapSize.set(1024, 1024)
  clave.shadow.bias = -0.0005
  escena.add(clave)

  const relleno = new THREE.DirectionalLight(0xbcd6ff, 0.35)
  relleno.position.set(-3, 1.5, 2)
  escena.add(relleno)

  const contraluz = new THREE.DirectionalLight(0xff9d5c, 0.5)
  contraluz.position.set(-1, 2.5, -3)
  escena.add(contraluz)

  const ambiente = new THREE.AmbientLight(0x2a2018, 0.6)
  escena.add(ambiente)

  // Piso solo para recibir sombra (invisible salvo la sombra que cae).
  const piso = new THREE.Mesh(
    new THREE.CircleGeometry(4, 32),
    new THREE.ShadowMaterial({ opacity: 0.35 })
  )
  piso.rotation.x = -Math.PI / 2
  piso.position.y = -0.78
  piso.receiveShadow = true
  escena.add(piso)

  // ── Interaccion: arrastrar para girar, auto-giro cuando esta quieto ────
  let arrastrando = false
  let anguloObjetivo = 0.4
  let anguloActual = 0.4
  let xPrevio = 0
  let quieto = 0
  producto.rotation.y = anguloActual

  function alBajar(e: PointerEvent) {
    arrastrando = true
    xPrevio = e.clientX
    quieto = 0
    el!.setPointerCapture(e.pointerId)
  }
  function alMover(e: PointerEvent) {
    if (!arrastrando) return
    const dx = e.clientX - xPrevio
    xPrevio = e.clientX
    anguloObjetivo += dx * 0.01
    quieto = 0
  }
  function alSoltar() {
    arrastrando = false
  }
  el.addEventListener('pointerdown', alBajar)
  el.addEventListener('pointermove', alMover)
  window.addEventListener('pointerup', alSoltar)

  function medir() {
    if (!el) return
    camara.aspect = el.clientWidth / el.clientHeight
    camara.updateProjectionMatrix()
    renderizador.setSize(el.clientWidth, el.clientHeight)
  }
  const observador = new ResizeObserver(medir)
  observador.observe(el)

  const reloj = new THREE.Clock()

  function animar() {
    const t = reloj.getElapsedTime()
    const dt = reloj.getDelta()

    if (!arrastrando) {
      quieto += dt
      // Auto-giro solo despues de un respiro sin interaccion, y no si el
      // usuario pidio menos movimiento.
      if (quieto > 1.2 && !reducido) anguloObjetivo += dt * 0.15
    }
    anguloActual += (anguloObjetivo - anguloActual) * 0.08
    producto.rotation.y = anguloActual

    if (!reducido) {
      // Parpadeo organico: suma de dos senos de frecuencia no relacionada
      // + un empujon aleatorio pequeno, en vez de un sin() puro y
      // perfectamente periodico que se lee mecanico.
      const parpadeo =
        Math.sin(t * 9.1) * 0.18 + Math.sin(t * 5.3 + 1.7) * 0.12 + (Math.random() - 0.5) * 0.06
      luzLlama.intensity = 3.2 + parpadeo * 3.2
      const s = 1 + parpadeo * 0.06
      llama.scale.set(s, 1 + parpadeo * 0.1, s)
      halo.material.opacity = 0.75 + parpadeo * 0.25
      halo.scale.setScalar(1 + parpadeo * 0.08)
    }

    renderizador.render(escena, camara)
    raf = requestAnimationFrame(animar)
  }
  animar()

  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    observador.disconnect()
    el.removeEventListener('pointerdown', alBajar)
    el.removeEventListener('pointermove', alMover)
    window.removeEventListener('pointerup', alSoltar)
    escena.environment?.dispose()
    pmrem.dispose()
    producto.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose()
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        mats.forEach((m) => {
          const mapa = (m as THREE.MeshBasicMaterial).map
          mapa?.dispose()
          m.dispose()
        })
      }
    })
    renderizador.dispose()
    el.removeChild(renderizador.domElement)
  })
})
</script>

<template>
  <div ref="contenedor" class="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" :aria-label="`Vista 3D de ${nombre}, arrastra para girar`" role="img" />
</template>
