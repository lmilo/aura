# Despliegue

Sigue el patrón de `gestion-glosas/DESPLIEGUE.md`: app en Render (Docker, plan
gratuito) y base de datos en Neon. No hace falta almacenamiento de archivos ni
correo: Aura no los usa.

| Pieza | Servicio | Plan | Por qué |
|---|---|---|---|
| Aplicación | **Render** | Free | Corre el `Dockerfile` tal cual |
| Base de datos | **Neon** | Free | El Postgres gratuito de Render expira a los 30 días |
| Pagos | **Stripe** | Modo **test** | Nunca llaves `sk_live_` |
| IA | **Anthropic API** | Pago por uso | Con tope de gasto, ver README |

> **Render free se duerme tras 15 minutos sin tráfico** y la primera petición
> tarda unos 50 s. Avisa a quien reciba el enlace.

## 1. Base de datos (Neon)

1. Proyecto nuevo en Neon, región `AWS us-west-2` (cerca de Render Oregon).
2. Copia la cadena *pooled*; debe terminar en `?sslmode=require`.
3. No hace falta migrar a mano: en producción la app aplica las migraciones al
   arrancar (`server/plugins/migrar.ts`).
4. Opcional, para tener catálogo de demo: `pnpm db:sembrar` y
   `pnpm tsx --env-file=.env server/db/actualizar-imagenes.ts` apuntando a Neon.
   El seed crea 3 pedidos de ejemplo; usa `SEMILLA_EMAIL` y `SEMILLA_CLAVE`
   propios, no los de `.env.example`.

## 2. Stripe (modo test)

1. En el dashboard de Stripe activa **Modo de prueba** y copia `sk_test_…` y
   `pk_test_…`.
2. Después de desplegar: **Desarrolladores → Webhooks → Añadir endpoint**
   `https://<servicio>.onrender.com/api/webhooks/stripe`, evento
   `payment_intent.succeeded`. Copia el `whsec_…` que te da.

## 3. Render

1. **New → Blueprint**, conecta el repo; Render lee `render.yaml`.
2. Variables marcadas `sync: false`:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | Cadena de Neon con `?sslmode=require` |
| `ANTHROPIC_API_KEY` | Llave con **límite de gasto mensual** configurado en la consola de Anthropic |
| `STRIPE_SECRET_KEY` | `sk_test_…` |
| `NUXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_test_…` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` del paso 2 |

`NUXT_SESSION_PASSWORD` lo genera Render.

3. Comprueba: `curl https://<servicio>.onrender.com/api/salud` → `{"ok":true}`.
4. Pago de prueba: tarjeta `4242 4242 4242 4242`, cualquier fecha futura y CVC.

## 4. Local

```bash
docker compose up -d db          # Postgres en el puerto 5452
cp .env.example .env             # y completa las llaves de test
pnpm install
pnpm db:migrar && pnpm db:sembrar
pnpm dev                         # http://localhost:3040
stripe listen --forward-to localhost:3040/api/webhooks/stripe   # opcional, para el webhook
```
