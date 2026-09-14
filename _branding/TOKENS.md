# Tokens — Aura

Implementación de referencia en `app/assets/css/main.css` (Tailwind v4
`@theme` + variables planas).

## Color

```css
:root {
  /* Papel (claro) */
  --bg: #f5ecdd;
  --bg-elevado: #fbf5ea;
  --borde: rgba(43, 32, 22, 0.12);
  --tinta: #2b2016;
  --tinta-media: #5c4e3f;
  --tinta-tenue: #8c7c68;

  --acento: #c1502e; /* terracota quemada — arcilla y fuego de vela */
  --acento-fuerte: #a03f22;
  --acento-tinta: #fbf0e6;

  --exito: #4f7a4a;
  --peligro: #b23b3b;

  /* Etiquetas de familia olfativa — decorativas, nunca de acción */
  --familia-cafe: #8a5a34;
  --familia-paramo: #5e7a52;
  --familia-madera: #4a4038;
  --familia-citricos: #d98a3d;
  --familia-especias: #a63b2e;

  /* Vidrio: SOLO existe en el checkout, ver BRAND.md */
  --vidrio: rgba(251, 245, 234, 0.6);
  --vidrio-borde: rgba(43, 32, 22, 0.14);

  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
}

:root.dark {
  --bg: #221a14;
  --bg-elevado: #2c2118;
  --borde: rgba(243, 232, 216, 0.12);
  --tinta: #f3e8d8;
  --tinta-media: #c2b29c;
  --tinta-tenue: #8a7a66;

  --acento: #e08858;
  --acento-fuerte: #efa379;
  --acento-tinta: #241109;

  --exito: #6fa86a;
  --peligro: #d9635f;

  --familia-cafe: #c99a6d;
  --familia-paramo: #8bb17d;
  --familia-madera: #a89a89;
  --familia-citricos: #f0ac5f;
  --familia-especias: #d97a6a;

  --vidrio: rgba(44, 33, 24, 0.55);
  --vidrio-borde: rgba(243, 232, 216, 0.1);
}
```

**Por qué terracota y no un verde "orgánico":** el verde ya está tomado por
las etiquetas de familia (páramo). Un solo acento de acción tiene que ser
inconfundible frente a CUALQUIER etiqueta decorativa del sistema — terracota
no se parece a ninguno de los cinco tonos de familia.

## Tipografía

- **Display** (`Cormorant`, pesos 500/600) — nombres de producto, títulos.
- **Cuerpo** (`Work Sans`, 400/500/600) — descripciones, UI.
- **Mono** (`Space Mono`, 400/700) — precios y código de pedido.

Cargadas vía `@nuxt/fonts`.

## El vidrio, con límite explícito

```css
.panel-vidrio {
  background: var(--vidrio);
  backdrop-filter: blur(16px) saturate(1.05);
  border: 1px solid var(--vidrio-borde);
}
```

Regla dura: `.panel-vidrio` se usa **solo dentro de `/checkout`**. En
cualquier otra pantalla (catálogo, producto, quiz, panel) las superficies
son sólidas (`--bg-elevado` + `--borde`), sin blur — ver `BRAND.md` para el
porqué.

## Espaciado y forma

- Radio de tarjeta de producto: `18px`.
- Radio de botón/input: `10px`.
- Radio de pastilla (etiqueta de familia): `999px`.
- Escala de espacio: la de Tailwind v4 por defecto.

## Movimiento

| Elemento | Duración | Easing |
|---|---|---|
| Botón, `:active` | 140ms | `--ease-out` |
| Agregar al carrito (bounce del ícono) | 320ms | `--ease-out` |
| Reveal de scroll (catálogo/landing) | hasta 500ms | `--ease-out`, stagger 60-80ms |
| Transición de página | 260ms | `--ease-in-out` |

Todo sobre `transform`/`opacity`/`backdrop-filter`, nunca `width`/`height`.
`prefers-reduced-motion` apaga el scroll-reveal y el parallax del hero.
