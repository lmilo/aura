# Aura

Tienda de velas y fragancias artesanales de Colombia, pensada como una **cata**: una vela no se huele por pantalla, así que cada producto se presenta con notas olfativas, un párrafo que evoca el lugar y un quiz corto que, con IA, recomienda tu familia olfativa.

![Quiz de perfil olfativo](docs/quiz.gif)

<details>
<summary>English summary</summary>

Aura is an e-commerce demo for artisanal Colombian candles, framed as a scent "tasting". It has a catalog, a 3D product viewer (three.js), a cart with Stripe checkout (test mode, webhook-confirmed payments), an admin panel, and a four-question olfactory quiz that asks Claude (Haiku 4.5, forced tool use) for a recommendation, with per-IP rate limiting, a daily global cap, a 300-token output cap, output validation against the real catalog, and a deterministic fallback when the API fails. Stack: Nuxt 4, Drizzle ORM, PostgreSQL, Stripe, Anthropic SDK, Tailwind 4, Vitest. Code is MIT; brand and photos are not (see `public/CREDITOS.md`). Honest status at the bottom of this file (in Spanish).

</details>

## Qué incluye

- Catálogo por familia olfativa, ficha de producto con foto y visor 3D.
- Quiz de 4 preguntas con recomendación por IA y respaldo sin IA.
- Carrito, checkout con **Stripe en modo test** y confirmación de pago por webhook.
- Panel de administración (pedidos y productos) con sesión.
- SEO: JSON-LD, sitemap, robots y metadatos Open Graph.

## Demo

Pendiente de desplegar (ver [DESPLIEGUE.md](DESPLIEGUE.md)). Cuando esté:

- Tarjeta de prueba: `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC. Stripe corre siempre en modo test: no se cobra nada.
- Render en plan gratuito se duerme tras 15 min sin tráfico: la primera carga tarda unos 50 s.

## Stack

Nuxt 4 · Vue 3 · Tailwind 4 · Drizzle ORM · PostgreSQL 17 · Stripe · Anthropic SDK · three.js · GSAP · Vitest · Docker.

## Arquitectura de la IA (quiz)

`POST /api/publico/quiz` → `server/utils/quiz.ts`.

1. **Entrada cerrada.** El servidor solo acepta las opciones exactas del quiz (`shared/quiz.ts`, validadas con `z.enum`). No hay texto libre: no hay inyección de prompt ni tokens de entrada inflados.
2. **Prompt con catálogo real.** Se arma con las familias y los productos activos de la base (ids, nombres y notas), y se le pide una familia y 2-3 productos de esa familia.
3. **Salida estructurada.** `claude-haiku-4-5-20251001` con *tool use* forzado (`tool_choice`) y `strict: true`: la respuesta llega como JSON validado contra el esquema, sin parsear texto libre.
4. **Validación posterior.** Se descartan ids que no existan en el catálogo activo, familias inexistentes y duplicados. Si no queda nada usable, se descarta la respuesta.
5. **Respaldo determinista.** Si la API falla, hay timeout (15 s), falta la llave, se agotó un tope o la salida es inválida, `recomendarRespaldo` elige familia y productos por reglas (ánimo → familia, y excluye la nota a evitar). El cliente siempre recibe una respuesta; el campo `origen` dice si vino de `ia` o de `respaldo`.

### Protección de costos

| Control | Valor | Dónde |
|---|---|---|
| Límite por IP | 5 peticiones cada 10 min (429 + `Retry-After`) | `server/utils/limite.ts` |
| Tope global | 300 recomendaciones al día en toda la demo | `server/utils/limite.ts` |
| Tope de salida | `max_tokens: 300` | `server/utils/quiz.ts` |
| Tiempo y reintentos | 15 s, 1 reintento | `server/utils/quiz.ts` |
| Modelo | Haiku 4.5, el más barato | `server/utils/quiz.ts` |
| Stripe | solo llaves `sk_test_`; nunca `live` | `.env.example`, `DESPLIEGUE.md` |

Con esos topes, el peor día cuesta 300 llamadas de unos pocos cientos de tokens. Además, configura un límite mensual de gasto en la consola de Anthropic. El límite por IP vive en memoria: vale para una sola instancia (Render free); con varias habría que moverlo a Redis.

## Correrlo

```bash
docker compose up -d db          # Postgres en el puerto 5452
cp .env.example .env             # completa ANTHROPIC_API_KEY y las llaves de Stripe test
pnpm install
pnpm db:migrar && pnpm db:sembrar
pnpm dev                         # http://localhost:3040
```

Webhook en local: `stripe listen --forward-to localhost:3040/api/webhooks/stripe` y pon el `whsec_…` en `STRIPE_WEBHOOK_SECRET`.

Calidad: `pnpm typecheck`, `pnpm test`, `pnpm build`. El CI (GitHub Actions) corre los tres y gitleaks.

Panel: `/panel` con el correo y la clave de `SEMILLA_EMAIL` y `SEMILLA_CLAVE`.

## Estado honesto

- Hecho y verificado: build, typecheck, 25 tests (quiz, respaldo, límite de ritmo, cálculo del pedido, webhook de Stripe con firma real), imagen Docker, catálogo, ficha, quiz con respaldo, carrito, creación de pedido, panel y vista móvil, sin errores de consola.
- **Sin verificar de punta a punta:** el pago con tarjeta 4242 y la llegada real del webhook, y una llamada real a la API de Claude. Hacen falta llaves de test que no estaban disponibles al preparar este repo. La lógica está cubierta por tests con mocks; sin llaves, el checkout guarda el pedido y avisa que el pago no se pudo iniciar.
- Demo en Render + Neon: pendiente de desplegar.
- El visor 3D es una representación genérica de vela, no un modelo de cada producto.
- Pocas pruebas de interfaz: los flujos se recorrieron con Playwright a mano, no hay suite e2e.

## Licencia

Código bajo [MIT](LICENSE). La marca Aura y las fotos de producto (generadas con IA) no están cubiertas: ver [public/CREDITOS.md](public/CREDITOS.md).
