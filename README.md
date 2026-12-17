# Punto Tech · Tienda (frontend para compradores)

Next.js 16 (App Router, Cache Components) + React 19 + TypeScript + Tailwind CSS 4 + Motion + Zustand.

## Ejecutar

Requiere la API corriendo (`cd ../api && npm run dev`).

```bash
cd web
cp .env.example .env.local   # API_URL, INTERNAL_API_KEY (la misma del .env raíz), sitio y WhatsApp
npm install
npm run dev                  # desarrollo → http://localhost:3000
npm run build && npm start   # producción (el build prerenderiza el catálogo: la API debe estar arriba)
npm run lint
```

## Páginas

| Ruta | Qué hace | Render |
|---|---|---|
| `/` | Carrusel de promociones, categorías destacadas, ofertas del día con cuenta regresiva, más vendidos, recién llegados | Estático (se renueva cada minuto) |
| `/buscar?q=…` | Búsqueda (tolera errores de tipeo) con filtros de marca, precio, stock y ofertas; orden y paginación | Shell estático + resultados en streaming |
| `/categoria/[slug]` | Categoría con subcategorías, filtros de sus marcas y rango de precios | Prerenderizada (ISR) + listado en streaming |
| `/ofertas` | Ofertas del día y todas las ofertas vigentes | Igual |
| `/producto/[slug]` | Galería con zoom, precio y descuento, stock, especificaciones, reseñas con promedio y distribución, relacionados | Prerenderizada (ISR) |
| `/carrito` | Cambiar cantidades, quitar, total; **Hacer pedido** o **Pedir por WhatsApp** | Cliente |
| `/checkout` | Dirección (o agregar una), pago contra entrega, cupón, notas y confirmación | Cliente, requiere sesión |
| `/pedidos`, `/pedidos/[codigo]` | Mis pedidos con filtro por estado; detalle con línea de tiempo, cancelación y enlace para opinar | Cliente, requiere sesión |
| `/favoritos` | Productos guardados | Cliente, requiere sesión |
| `/ingresar`, `/registro` | Ingreso y registro (vuelven a la página de origen) | Cliente |

También: `sitemap.xml`, `robots.txt`, página 404, página de error y favicon con el isotipo.

## Cómo funciona

- **Datos públicos en caché.** `src/lib/api-servidor.ts` pide el catálogo a la API desde el servidor con `'use cache'`, así las páginas salen prerenderizadas y la API se consulta solo cuando vence la caché (minutos para precios y stock, horas para categorías).
- **Mismo origen.** El navegador llama a `/api/*` y Next.js lo reenvía a la API (`rewrites` en `next.config.ts`). Así la cookie de sesión es de primera parte y no hace falta CORS.
- **Sesión.** El token de acceso (15 min) vive solo en memoria, nunca en `localStorage`. Al recargar se renueva con la cookie httpOnly `pt_refresh`. Las renovaciones se serializan entre pestañas (Web Locks), porque la API rota la cookie en cada uso y tomaría un uso doble como robo de sesión.
- **Carrito.** Sin sesión se guarda en `localStorage` y los precios reales se piden a `POST /carrito/cotizar`. Al iniciar sesión se fusiona con el carrito guardado en la API. Las operaciones van en cola para que los clics rápidos no se pisen. Los precios siempre los calcula la base de datos.
- **Reseñas.** El formulario aparece solo si la API confirma `puedeResenar` (el usuario recibió el producto y aún no lo reseñó). Visitantes y quienes no lo han recibido ven un aviso.
- **WhatsApp (+57 311 363 0754).** El botón flotante abre un saludo. En `/carrito` lleva el detalle del pedido: productos, cantidades, subtotales, envío y total. Cada producto tiene además "Pregunta por WhatsApp".

## Diseño y accesibilidad

- Mobile first, con colores de marca (negro, rojo `#E60012` y blanco) definidos como variables en `src/app/globals.css`.
- **Modo oscuro** opcional: respeta el del sistema y se recuerda la elección. Un script en `<head>` lo aplica antes del primer pintado, así no hay parpadeo.
- Animaciones con Motion: carrusel deslizable, contador del carrito, botón "Agregar" con estados, corazón de favoritos, paneles y avisos. Las transiciones entre páginas usan View Transitions. Todo se reduce si el usuario prefiere menos movimiento.
- Skeletons mientras carga, imágenes con lazy loading y AVIF/WebP (`next/image`), y hover en tarjetas.
- SEO: metadatos por página, canonical, Open Graph y datos estructurados JSON-LD (tienda, producto con precio, stock y calificación, migas de pan).
- Accesibilidad: enlace "Saltar al contenido", foco visible, etiquetas ARIA (buscador tipo combobox, carrusel, interruptores), textos para lectores de pantalla en precios y estrellas, y avisos anunciados con `aria-live`.

## Estructura

```
src/
├── app/                 páginas (App Router), layout, sitemap, robots, íconos
├── components/
│   ├── layout/          header, buscador, menús, footer, WhatsApp, avisos
│   ├── inicio/          carrusel de promociones
│   ├── catalogo/        listado, filtros, orden, paginación
│   ├── producto/        tarjeta, galería, caja de compra, reseñas, favoritos
│   ├── carrito/         carrito, checkout, formulario de dirección
│   ├── cuenta/          ingreso, registro, pedidos, favoritos
│   └── ui/              precio, estrellas, cuenta regresiva, carrusel, migas
├── lib/                 clientes de la API, tipos, formatos COP, WhatsApp, filtros
└── stores/              Zustand: sesión, carrito, favoritos, avisos
scripts/
├── procesar-logo.mjs        genera las variantes del logo (claro/oscuro) y el favicon
└── descargar-imagenes.mjs   descarga las fotos de muestra y genera database/sql/03b_imagenes.sql
```

## Fotos de muestra

`scripts/descargar-imagenes.mjs` busca fotos con licencia libre en categorías de Wikimedia Commons, las recorta a 800×800 en WebP y guarda el crédito (autor y licencia), que se muestra en la ficha del producto. Las fotos que no muestran bien el producto se anotan en `scripts/imagenes-descartadas.txt`.

```bash
node scripts/descargar-imagenes.mjs                # solo productos sin fotos
node scripts/descargar-imagenes.mjs --solo SKU1,SKU2
node scripts/descargar-imagenes.mjs --forzar       # todas de nuevo
```

Son **solo de muestra**: antes de lanzar, reemplázalas por fotos propias.

## Despliegue en Vercel

1. **Add New → Project** → importa este repositorio (Next.js se detecta solo).
2. Variables de entorno:

   | Variable | Valor |
   |---|---|
   | `API_URL` | `https://<tu-api>.vercel.app/api` (la API del repositorio [PUNTO_TECH](https://github.com/valentinagn13/PUNTO_TECH)) |
   | `INTERNAL_API_KEY` | la misma que tiene la API |
   | `NEXT_PUBLIC_SITE_URL` | URL pública de la tienda |
   | `NEXT_PUBLIC_WHATSAPP` | `573113630754` |

El navegador solo habla con este dominio: `/api/*` se reenvía a la API (ver `next.config.ts`), así la cookie de sesión es del mismo sitio. La guía completa, con la API, está en el README de PUNTO_TECH.
