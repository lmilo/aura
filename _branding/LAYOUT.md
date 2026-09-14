# Layout — Aura

## Landing (`/`)
Hero de una sola columna, centrado, generoso en espacio negativo — como la
portada de un catálogo impreso, no un hero de SaaS con captura de producto.
Título display grande + un párrafo sensorial corto. Debajo, 3 tarjetas de
familias destacadas (foto + nombre + una frase de la descripción), luego una
franja de CTA doble: "Hacer el quiz" (primario) / "Ver el catálogo"
(secundario, texto). Cierre con las 5 familias en franja horizontal.

## Catálogo (`/catalogo`, `/catalogo/[familia]`)
Grid de tarjetas de producto (2 columnas en móvil, 3-4 en desktop). Cada
tarjeta: foto 1:1, nombre en Cormorant, precio en Space Mono, pastilla de
familia con su color propio. Filtro de familia como fila de pastillas
clicables arriba del grid, no un `<select>` — el catálogo se hojea, no se
consulta.

## Producto (`/producto/[id]`)
Dos columnas en desktop (foto grande a la izquierda, detalle a la derecha),
una columna apilada en móvil. El detalle lee como ficha de cata: nombre,
familia, párrafo de descripción, lista de notas olfativas como pastillas
pequeñas (no bullets), precio, botón agregar al carrito ancho.

## Quiz (`/quiz`)
Una pregunta a la vez, pantalla casi vacía con la pregunta centrada y
opciones grandes tocables (no un formulario denso) — se siente una
conversación breve, no un formulario de registro. Barra de progreso fina
arriba. Resultado final: la familia recomendada a pantalla completa con los
1-3 productos sugeridos debajo y la razón que dio la IA como una frase
destacada, no una lista técnica.

## Carrito
Panel lateral (drawer) que se abre sobre cualquier página, no una ruta
aparte — así no se pierde el lugar del catálogo al revisar el carrito. Lista
compacta de líneas (foto pequeña + nombre + cantidad + subtotal), total al
fondo, botón "Ir a pagar" que navega a `/checkout`.

## Checkout (`/checkout`)
Única pantalla del sitio con `.panel-vidrio` (ver TOKENS.md) — formulario de
datos de envío arriba, panel del Payment Element de Stripe debajo dentro del
panel de vidrio, con la `appearance` de Stripe ajustada a los tokens de
marca. Resumen del pedido a un lado en desktop, apilado en móvil.

## Panel admin (`/panel`)
Denso a propósito (es una herramienta de trabajo, no una vitrina): tabla de
pedidos con estado como pastilla de color, filtro por estado, acción
"marcar enviado". Aparte, tabla simple de productos con activo/precio
editable inline.

## Responsive
Un solo breakpoint real (`md`, ~768px) para pasar de 1 a 2-4 columnas según
la vista. Nada de layouts intermedios innecesarios.
