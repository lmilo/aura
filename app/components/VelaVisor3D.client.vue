<script setup lang="ts">
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

const props = withDefaults(
  defineProps<{
    colorFamilia?: string
    nombre?: string
  }>(),
  { colorFamilia: '#c99a6d', nombre: 'Vela' }
)

const contenedor = ref<HTMLDivElement | null>(null)
let raf = 0

/**
 * Etiqueta de la vela dibujada en canvas — no es un texto generado por IA
 * (esos garabatean letras), es texto real del propio navegador. El label
 * es lo que hace que esto se lea como "la vela" y no como una forma
 * generica: sin el, cualquier frasco de vidrio con cera adentro es
 * intercambiable.
 */
function texturaEtiqueta(nombre: string) {
  const c = document.createElement('canvas')
  c.width = 640
  c.height = 420
  const ctx = c.getContext('2d')!

  ctx.fillStyle = '#faf3e6'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.strokeStyle = 'rgba(43,32,22,0.35)'
  ctx.lineWidth = 6
  ctx.strokeRect(16, 16, c.width - 32, c.height - 32)

  ctx.textAlign = 'center'
  ctx.fillStyle = '#2b2016'
  ctx.font = '600 40px Georgia, "Times New Roman", serif'
  ctx.fillText('AURA', c.width / 2, 130)

  ctx.strokeStyle = 'rgba(43,32,22,0.5)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(c.width / 2 - 90, 160)
  ctx.lineTo(c.width / 2 + 90, 160)
  ctx.stroke()

  ctx.font = '400 32px Georgia, "Times New Roman", serif'
  const palabras = nombre.toUpperCase().split(' ')
  const lineas: string[] = []
  let linea = ''
  for (const p of palabras) {
    const prueba = linea ? `${linea} ${p}` : p
    if (ctx.measureText(prueba).width > c.width - 120 && linea) {
      lineas.push(linea)
      linea = p
    } else {
      linea = prueba
    }
  }
  if (linea) lineas.push(linea)
  lineas.forEach((l, i) => ctx.fillText(l, c.width / 2, 225 + i * 42))

  ctx.font = '400 20px Georgia, serif'
  ctx.fillStyle = '#8c7c68'
  ctx.fillText('HECHO A MANO EN COLOMBIA', c.width / 2, c.height - 55)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

onMounted(() => {
  const el = contenedor.value
  if (!el) return

  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const FONDO = 0x140f0b

  const escena = new THREE.Scene()
  escena.background = new THREE.Color(FONDO)
  escena.fog = new THREE.Fog(FONDO, 4, 9)

  const camara = new THREE.PerspectiveCamera(32, el.clientWidth / el.clientHeight, 0.1, 20)
  camara.position.set(0.15, 0.85, 4.1)
  camara.lookAt(0, 0.15, 0)

  const renderizador = new THREE.WebGLRenderer({ antialias: true })
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderizador.setSize(el.clientWidth, el.clientHeight)
  renderizador.shadowMap.enabled = true
  renderizador.shadowMap.type = THREE.PCFSoftShadowMap
  // Sin esto el material fisico (transmission) se ve plano y "de plastico":
  // el tone mapping es lo que le da rango dinamico real a las luces y al
  // vidrio. Es el ajuste que mas cambia el resultado de toda la escena.
  renderizador.toneMapping = THREE.ACESFilmicToneMapping
  renderizador.toneMappingExposure = 0.95
  renderizador.outputColorSpace = THREE.SRGBColorSpace
  el.appendChild(renderizador.domElement)

  const pmrem = new THREE.PMREMGenerator(renderizador)
  const entorno = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
  escena.environment = entorno

  // ── Grupo del producto ─────────────────────────────────────────────────
  const producto = new THREE.Group()
  escena.add(producto)

  const RADIO_VIDRIO = 0.85
  const ALTURA_VIDRIO = 1.5

  // Vidrio: transmision alta pero SIN tinte oscuro y con distancia de
  // atenuacion larga — un jar de vidrio real se ve casi transparente a
  // este grosor, no ambar opaco. El color/calidez de la escena la pone la
  // luz, no el material.
  const vidrio = new THREE.Mesh(
    new THREE.CylinderGeometry(RADIO_VIDRIO, RADIO_VIDRIO * 0.94, ALTURA_VIDRIO, 64, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.03,
      transmission: 1,
      thickness: 0.25,
      ior: 1.5,
      attenuationColor: new THREE.Color(0xfff2df),
      attenuationDistance: 2.5,
      envMapIntensity: 1.4,
      side: THREE.DoubleSide
    })
  )
  vidrio.position.y = 0.02
  producto.add(vidrio)

  const baseVidrio = new THREE.Mesh(
    new THREE.CircleGeometry(RADIO_VIDRIO * 0.94, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.06,
      transmission: 0.85,
      ior: 1.5,
      attenuationColor: new THREE.Color(0xfff2df),
      attenuationDistance: 2.5
    })
  )
  baseVidrio.rotation.x = -Math.PI / 2
  baseVidrio.position.y = -0.73
  producto.add(baseVidrio)

  // Cera: el color real del producto (tenido por familia), semi-solida.
  const colorCera = new THREE.Color('#f6e9d2').lerp(new THREE.Color(props.colorFamilia), 0.4)
  const cera = new THREE.Mesh(
    new THREE.CylinderGeometry(RADIO_VIDRIO * 0.9, RADIO_VIDRIO * 0.88, 1.05, 48),
    new THREE.MeshPhysicalMaterial({
      color: colorCera,
      roughness: 0.55,
      transmission: 0.12,
      thickness: 0.5,
      ior: 1.35,
      envMapIntensity: 0.6
    })
  )
  cera.position.y = -0.15
  cera.castShadow = true
  producto.add(cera)

  // Pequeno charco fundido alrededor de la mecha: sin esto la superficie de
  // cera se lee como un disco de plastico perfecto. Un candle real derrite
  // un poco alrededor de la llama.
  const charco = new THREE.Mesh(
    new THREE.CircleGeometry(RADIO_VIDRIO * 0.55, 32),
    new THREE.MeshPhysicalMaterial({
      color: colorCera.clone().lerp(new THREE.Color('#ffffff'), 0.15),
      roughness: 0.15,
      transmission: 0.25,
      ior: 1.35
    })
  )
  charco.rotation.x = -Math.PI / 2
  charco.position.y = 0.375
  producto.add(charco)

  // Mecha
  const mecha = new THREE.Mesh(
    new THREE.CylinderGeometry(0.017, 0.022, 0.3, 10),
    new THREE.MeshStandardMaterial({ color: 0x1c140d, roughness: 0.95 })
  )
  mecha.position.y = 0.53
  producto.add(mecha)

  // Etiqueta: cilindro parcial (arco de ~150 grados) apenas por fuera del
  // vidrio, mirando de frente a la camara — un candle de verdad tiene su
  // marca puesta encima, no flotando.
  const etiqueta = new THREE.Mesh(
    new THREE.CylinderGeometry(
      RADIO_VIDRIO + 0.004,
      RADIO_VIDRIO + 0.004,
      0.62,
      1,
      1,
      true,
      -Math.PI * 0.75,
      Math.PI * 1.5
    ),
    new THREE.MeshStandardMaterial({
      map: texturaEtiqueta(props.nombre),
      roughness: 0.85,
      side: THREE.DoubleSide
    })
  )
  etiqueta.position.y = -0.1
  producto.add(etiqueta)

  // Llama: solido de revolucion (gota), mas alta emisividad ahora que el
  // bloom real hace el trabajo de resplandor (antes lo hacia un sprite
  // pegado con blending aditivo, que se veia "de PowerPoint").
  const perfilLlama = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.045, 0.025),
    new THREE.Vector2(0.085, 0.1),
    new THREE.Vector2(0.095, 0.19),
    new THREE.Vector2(0.06, 0.3),
    new THREE.Vector2(0.024, 0.38),
    new THREE.Vector2(0, 0.44)
  ]
  const llama = new THREE.Mesh(
    new THREE.LatheGeometry(perfilLlama, 24),
    new THREE.MeshStandardMaterial({
      color: 0xffc373,
      emissive: 0xff7a1f,
      emissiveIntensity: 2.4,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      toneMapped: true
    })
  )
  llama.position.y = 0.7
  producto.add(llama)

  // Nucleo azul en la base de la llama (todo fuego real tiene esta base
  // fria antes del naranja) — un solo color de llama se lee sintetico.
  const nucleo = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x9fd0ff, emissive: 0x6fb8ff, emissiveIntensity: 3, toneMapped: true })
  )
  nucleo.position.y = 0.56
  producto.add(nucleo)

  const luzLlama = new THREE.PointLight(0xffa84f, 1.6, 3.5, 2)
  luzLlama.position.set(0, 0.72, 0)
  producto.add(luzLlama)

  const luzCera = new THREE.PointLight(0xffb066, 0.5, 1.1, 2)
  luzCera.position.set(0, 0.3, 0)
  producto.add(luzCera)

  // ── Iluminacion de estudio ──────────────────────────────────────────────
  const clave = new THREE.DirectionalLight(0xffe4c4, 1.2)
  clave.position.set(3, 3.8, 2.8)
  clave.castShadow = true
  clave.shadow.mapSize.set(1024, 1024)
  clave.shadow.bias = -0.0005
  escena.add(clave)

  const relleno = new THREE.DirectionalLight(0xbcd6ff, 0.3)
  relleno.position.set(-3, 1.5, 2.2)
  escena.add(relleno)

  const contraluz = new THREE.DirectionalLight(0xff9d5c, 0.4)
  contraluz.position.set(-1, 2.8, -3)
  escena.add(contraluz)

  const ambiente = new THREE.AmbientLight(0x3a2c1e, 0.5)
  escena.add(ambiente)

  const piso = new THREE.Mesh(new THREE.CircleGeometry(4, 32), new THREE.ShadowMaterial({ opacity: 0.4 }))
  piso.rotation.x = -Math.PI / 2
  piso.position.y = -0.79
  piso.receiveShadow = true
  escena.add(piso)

  // ── Post-procesado: bloom real, no un sprite pegado ─────────────────────
  const composer = new EffectComposer(renderizador)
  composer.addPass(new RenderPass(escena, camara))
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(el.clientWidth, el.clientHeight),
    0.4, // strength — sutil, esto es un producto, no un letrero de neon
    0.4, // radius
    0.88 // threshold — solo la llama y su nucleo pasan de este brillo
  )
  composer.addPass(bloom)
  // OutputPass reaplica el tone mapping/color space al final de la cadena:
  // sin el, todo lo que sale del composer queda en espacio lineal y la
  // imagen final se ve lavada/plana pese a que el renderer si tiene ACES.
  composer.addPass(new OutputPass())

  // ── Interaccion ──────────────────────────────────────────────────────────
  let arrastrando = false
  let anguloObjetivo = 0.35
  let anguloActual = 0.35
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
    composer.setSize(el.clientWidth, el.clientHeight)
    bloom.resolution.set(el.clientWidth, el.clientHeight)
  }
  const observador = new ResizeObserver(medir)
  observador.observe(el)

  const reloj = new THREE.Clock()

  function animar() {
    const t = reloj.getElapsedTime()
    const dt = reloj.getDelta()

    if (!arrastrando) {
      quieto += dt
      if (quieto > 1.2 && !reducido) anguloObjetivo += dt * 0.15
    }
    anguloActual += (anguloObjetivo - anguloActual) * 0.08
    producto.rotation.y = anguloActual

    if (!reducido) {
      const parpadeo = Math.sin(t * 9.1) * 0.16 + Math.sin(t * 5.3 + 1.7) * 0.1 + (Math.random() - 0.5) * 0.05
      luzLlama.intensity = 1.6 + parpadeo * 1.1
      const s = 1 + parpadeo * 0.05
      llama.scale.set(s, 1 + parpadeo * 0.09, s)
      llama.position.x = parpadeo * 0.012
    }

    composer.render()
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
    composer.dispose()
    producto.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose()
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        mats.forEach((m) => {
          ;(m as THREE.MeshStandardMaterial).map?.dispose()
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
  <div
    ref="contenedor"
    class="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
    :aria-label="`Vista 3D de ${nombre}, arrastra para girar`"
    role="img"
  />
</template>
