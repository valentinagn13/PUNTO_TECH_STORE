// Ficha de producto. Se prerenderiza para todo el catálogo (ISR) con los datos
// públicos en caché; lo que depende del usuario (si puede reseñar, carrito,
// favoritos) se resuelve en el navegador.
import type { Metadata } from 'next';
import { HandCoins, PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BotonFavorito } from '@/components/producto/boton-favorito';
import { CajaCompra } from '@/components/producto/caja-compra';
import { Galeria } from '@/components/producto/galeria';
import { Resenas } from '@/components/producto/resenas';
import { TarjetaProducto } from '@/components/producto/tarjeta-producto';
import { CarruselProductos } from '@/components/ui/carrusel-productos';
import { CuentaRegresiva } from '@/components/ui/cuenta-regresiva';
import { Estrellas } from '@/components/ui/estrellas';
import { Migas } from '@/components/ui/migas';
import { Precio } from '@/components/ui/precio';
import { Seccion } from '@/components/ui/seccion';
import { obtenerConfigTienda, obtenerProducto, obtenerResenas, obtenerSitemap } from '@/lib/api-servidor';
import { pesos, SITIO } from '@/lib/formato';

export async function generateStaticParams() {
  const { productos } = await obtenerSitemap();
  return productos.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<'/producto/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const p = await obtenerProducto(slug);
  if (!p) return { title: 'Producto no encontrado' };
  const descripcion = p.seo.descripcion ?? p.descripcionCorta;
  return {
    title: p.seo.titulo ?? p.nombre,
    description: descripcion,
    alternates: { canonical: `/producto/${p.slug}` },
    openGraph: {
      title: p.nombre,
      description: descripcion,
      images: p.seo.imagen ? [{ url: p.seo.imagen, width: 800, height: 800, alt: p.nombre }] : undefined,
    },
  };
}

export default async function PaginaProducto({ params }: PageProps<'/producto/[slug]'>) {
  const { slug } = await params;
  const [p, resenas, tienda] = await Promise.all([obtenerProducto(slug), obtenerResenas(slug), obtenerConfigTienda()]);
  if (!p) notFound();

  const especificaciones = Object.entries(p.especificaciones ?? {});

  // Datos estructurados de producto (precio, stock y calificación) para buscadores.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.nombre,
    sku: p.sku,
    description: p.descripcionCorta,
    image: p.imagenes.map((i) => `${SITIO}${i.url}`),
    brand: { '@type': 'Brand', name: p.marca.nombre },
    category: p.categoria.nombre,
    offers: {
      '@type': 'Offer',
      url: `${SITIO}/producto/${p.slug}`,
      priceCurrency: 'COP',
      price: p.precio,
      availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: { '@type': 'MonetaryAmount', value: tienda.costoEnvio, currency: 'COP' },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'CO' },
      },
    },
    ...(p.calificacion.total > 0
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.calificacion.promedio, reviewCount: p.calificacion.total } }
      : {}),
  };

  return (
    <div className="contenedor py-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Migas items={[{ nombre: p.categoria.nombre, href: `/categoria/${p.categoria.slug}` }, { nombre: p.nombre }]} />

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
        <Galeria imagenes={p.imagenes} nombre={p.nombre} />

        <div className="flex flex-col gap-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <Link href={`/buscar?marca=${p.marca.slug}`} className="text-sm font-semibold uppercase tracking-wider text-marca hover:underline">
                {p.marca.nombre}
              </Link>
              <BotonFavorito productoId={p.id} nombre={p.nombre} className="border border-borde" />
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold leading-tight sm:text-3xl">{p.nombre}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              {p.calificacion.total > 0 ? (
                <a href="#resenas" className="flex items-center gap-2 hover:underline">
                  <Estrellas valor={p.calificacion.promedio} tamano="md" />
                  <span className="text-suave">
                    {p.calificacion.promedio.toFixed(1)} ({p.calificacion.total} {p.calificacion.total === 1 ? 'opinión' : 'opiniones'})
                  </span>
                </a>
              ) : (
                <span className="text-suave">Sin opiniones todavía</span>
              )}
              <span className="text-suave">SKU: {p.sku}</span>
            </div>
          </div>

          {/* Precio y oferta */}
          <div className="rounded-3xl border border-borde bg-superficie p-5">
            {p.oferta && (
              <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="rounded-md bg-marca px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white">
                  {p.oferta.delDia ? 'Oferta del día' : (p.oferta.etiqueta ?? 'Oferta')}
                </span>
                {p.oferta.terminaEn && <CuentaRegresiva hasta={p.oferta.terminaEn} />}
              </div>
            )}
            <Precio precio={p.precio} precioOriginal={p.precioOriginal} porcentaje={p.porcentajeDescuento} tamano="lg" />
            {p.enOferta && (
              <p className="mt-1 text-sm font-medium text-exito">Ahorras {pesos(p.precioOriginal - p.precio)}</p>
            )}
            <p className="mt-3 flex items-center gap-2 text-sm font-medium">
              <span
                className={`size-2.5 rounded-full ${p.estadoStock === 'agotado' ? 'bg-zinc-400' : p.estadoStock === 'poco_stock' ? 'bg-aviso' : 'bg-exito'}`}
                aria-hidden
              />
              {p.estadoStock === 'agotado'
                ? 'Agotado por ahora'
                : p.estadoStock === 'poco_stock'
                  ? `¡Solo quedan ${p.stock} unidades!`
                  : 'Disponible'}
            </p>
          </div>

          <p className="text-suave">{p.descripcionCorta}</p>

          <CajaCompra productoId={p.id} slug={p.slug} nombre={p.nombre} precio={p.precio} stock={p.stock} />

          <ul className="grid gap-3 rounded-3xl border border-borde p-5 text-sm sm:grid-cols-2">
            <li className="flex items-start gap-3">
              <Truck className="mt-0.5 size-5 shrink-0 text-marca" aria-hidden />
              <span>
                <strong className="block">Envío a toda Colombia</strong>
                <span className="text-suave">Tarifa fija de {pesos(tienda.costoEnvio)}</span>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <HandCoins className="mt-0.5 size-5 shrink-0 text-marca" aria-hidden />
              <span>
                <strong className="block">Pago contra entrega</strong>
                <span className="text-suave">Pagas cuando lo recibes</span>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-marca" aria-hidden />
              <span>
                <strong className="block">Garantía de {p.garantiaMeses} {p.garantiaMeses === 1 ? 'mes' : 'meses'}</strong>
                <span className="text-suave">Directa con Punto Tech</span>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <PackageCheck className="mt-0.5 size-5 shrink-0 text-marca" aria-hidden />
              <span>
                <strong className="block">Producto original</strong>
                <span className="text-suave">Nuevo y sellado</span>
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Descripción y especificaciones */}
      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="descripcion-titulo">
          <h2 id="descripcion-titulo" className="font-display text-2xl font-bold">
            Descripción
          </h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed text-suave">{p.descripcion}</p>
        </section>
        {especificaciones.length > 0 && (
          <section aria-labelledby="specs-titulo">
            <h2 id="specs-titulo" className="font-display text-2xl font-bold">
              Especificaciones
            </h2>
            <table className="mt-4 w-full overflow-hidden rounded-2xl text-sm">
              <tbody>
                {especificaciones.map(([clave, valor], i) => (
                  <tr key={clave} className={i % 2 === 0 ? 'bg-superficie' : ''}>
                    <th scope="row" className="w-2/5 px-4 py-3 text-left font-medium text-suave">
                      {clave}
                    </th>
                    <td className="px-4 py-3 font-medium">{String(valor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>

      <div className="mt-14">
        <Resenas slug={p.slug} calificacion={p.calificacion} inicial={resenas} />
      </div>

      {p.relacionados.length > 0 && (
        <div className="-mx-4 lg:-mx-6">
          <Seccion titulo="También te puede interesar" href={`/categoria/${p.categoria.slug}`}>
            <CarruselProductos etiqueta="Productos relacionados">
              {p.relacionados.map((r) => (
                <TarjetaProducto key={r.id} p={r} />
              ))}
            </CarruselProductos>
          </Seccion>
        </div>
      )}
    </div>
  );
}
