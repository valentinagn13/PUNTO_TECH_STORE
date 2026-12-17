// Inicio: carrusel de promociones, categorías destacadas, ofertas del día con
// cuenta regresiva, más vendidos, recién llegados y más ofertas.
// Todo sale de datos públicos en caché, así que la página se prerenderiza.
import Image from 'next/image';
import Link from 'next/link';
import { CarruselBanners, type Banner } from '@/components/inicio/carrusel-banners';
import { TarjetaProducto } from '@/components/producto/tarjeta-producto';
import { CarruselProductos } from '@/components/ui/carrusel-productos';
import { CuentaRegresiva } from '@/components/ui/cuenta-regresiva';
import { IconoCategoria } from '@/components/ui/iconos';
import { Seccion } from '@/components/ui/seccion';
import { obtenerConfigTienda, obtenerInicio } from '@/lib/api-servidor';
import { pesos, SITIO } from '@/lib/formato';
import type { TarjetaProducto as Producto } from '@/lib/tipos';

const fotos = (lista: Producto[]) =>
  lista.filter((p) => p.imagen).slice(0, 3).map((p) => ({ src: p.imagen!, alt: p.nombre }));

export default async function Inicio() {
  const [inicio, tienda] = await Promise.all([obtenerInicio(), obtenerConfigTienda()]);
  const { ofertasDelDia, masVendidos, recienLlegados, ofertas, categoriasDestacadas } = inicio;
  const maxDescuento = Math.max(0, ...ofertasDelDia.productos.map((p) => p.porcentajeDescuento), ...ofertas.map((p) => p.porcentajeDescuento));

  // Banners armados con fotos reales del catálogo.
  const banners: Banner[] = [
    {
      id: 'ofertas',
      etiqueta: 'Ofertas del día',
      titulo: 'Tecnología hasta',
      resaltado: `-${maxDescuento}%`,
      texto: 'Descuentos reales por tiempo limitado en celulares, audio, gaming y más.',
      cta: 'Ver ofertas',
      href: '/ofertas',
      imagenes: fotos(ofertasDelDia.productos.length ? ofertasDelDia.productos : ofertas),
      tema: 'negro',
    },
    {
      id: 'envio',
      etiqueta: 'Envío nacional',
      titulo: 'Envío a toda Colombia',
      resaltado: pesos(tienda.costoEnvio),
      texto: 'Tarifa fija a cualquier ciudad o municipio. Recibe en la puerta de tu casa.',
      cta: 'Comprar ahora',
      href: '/buscar?orden=popularidad',
      imagenes: fotos(masVendidos),
      tema: 'rojo',
    },
    {
      id: 'contra-entrega',
      etiqueta: 'Compra segura',
      titulo: 'Paga',
      resaltado: 'contra entrega',
      texto: 'Pagas en efectivo cuando recibes tu pedido. Sin tarjetas y sin riesgos.',
      cta: 'Ver más vendidos',
      href: '/buscar?orden=popularidad',
      imagenes: fotos(masVendidos.slice(3)),
      tema: 'grafito',
    },
    {
      id: 'nuevos',
      etiqueta: 'Recién llegados',
      titulo: 'Lo más nuevo en',
      resaltado: 'tecnología',
      texto: 'Los últimos lanzamientos de Apple, Samsung, Xiaomi, Sony y más marcas.',
      cta: 'Descubrir',
      href: '/buscar?orden=novedad',
      imagenes: fotos(recienLlegados),
      tema: 'negro',
    },
  ];

  // Datos estructurados para buscadores (SEO).
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'OnlineStore',
    name: 'Punto Tech',
    url: SITIO,
    logo: `${SITIO}/marca/logo.png`,
    areaServed: 'CO',
    currenciesAccepted: 'COP',
    paymentAccepted: 'Cash on delivery',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITIO}/buscar?q={q}`,
      'query-input': 'required name=q',
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <h1 className="sr-only">Punto Tech: tienda de tecnología en Colombia</h1>

      <div className="contenedor pt-4 sm:pt-6">
        <CarruselBanners banners={banners.filter((b) => b.imagenes.length > 0)} />
      </div>

      {/* Categorías destacadas */}
      <Seccion titulo="Categorías" subtitulo="Encuentra lo que buscas" id="categorias">
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:flex">
          {categoriasDestacadas.map((c) => (
            <li key={c.id} className="lg:flex-1">
              <Link
                href={`/categoria/${c.slug}`}
                className="group flex h-full flex-col items-center gap-2 rounded-2xl border border-borde bg-tarjeta p-3 text-center transition hover:-translate-y-1 hover:border-marca/40 hover:shadow-tarjeta"
              >
                <span className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-white">
                  {c.imagenUrl ? (
                    <Image
                      src={c.imagenUrl}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 140px, 30vw"
                      className="object-contain p-2 transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <IconoCategoria nombre={c.icono} className="size-10 text-marca" />
                  )}
                  <span className="absolute bottom-1.5 right-1.5 flex size-7 items-center justify-center rounded-full bg-marca text-white shadow">
                    <IconoCategoria nombre={c.icono} className="size-4" />
                  </span>
                </span>
                <span className="text-xs font-semibold sm:text-sm">{c.nombre}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Seccion>

      {/* Ofertas del día */}
      {ofertasDelDia.productos.length > 0 && (
        <Seccion
          titulo="Ofertas del día"
          subtitulo="Precios especiales solo por hoy"
          href="/ofertas"
          id="ofertas-dia"
          extra={ofertasDelDia.terminaEn && <CuentaRegresiva hasta={ofertasDelDia.terminaEn} />}
        >
          <div className="rounded-3xl bg-gradient-to-br from-marca-suave to-transparent p-3 sm:p-5">
            <CarruselProductos etiqueta="Ofertas del día">
              {ofertasDelDia.productos.map((p) => (
                <TarjetaProducto key={p.id} p={p} />
              ))}
            </CarruselProductos>
          </div>
        </Seccion>
      )}

      <Seccion titulo="Más vendidos" subtitulo="Los favoritos de nuestros clientes" href="/buscar?orden=popularidad">
        <CarruselProductos etiqueta="Más vendidos">
          {masVendidos.map((p) => (
            <TarjetaProducto key={p.id} p={p} />
          ))}
        </CarruselProductos>
      </Seccion>

      {/* Franja de confianza */}
      <section className="contenedor mt-12 sm:mt-16" aria-label="Por qué comprar en Punto Tech">
        <div className="relative overflow-hidden rounded-3xl bg-black px-6 py-10 text-white sm:px-12">
          <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-marca/40 blur-3xl" aria-hidden />
          <div className="relative grid gap-6 sm:grid-cols-3">
            {[
              ['100% original', 'Productos nuevos, sellados y con factura.'],
              [`Envío ${pesos(tienda.costoEnvio)}`, 'Tarifa fija a toda Colombia.'],
              ['Contra entrega', 'Pagas cuando lo tienes en tus manos.'],
            ].map(([t, d]) => (
              <div key={t}>
                <p className="font-display text-2xl font-bold">
                  <span className="text-marca">●</span> {t}
                </p>
                <p className="mt-1 text-sm text-white/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Seccion titulo="Recién llegados" subtitulo="Lo último en tecnología" href="/buscar?orden=novedad">
        <CarruselProductos etiqueta="Recién llegados">
          {recienLlegados.map((p) => (
            <TarjetaProducto key={p.id} p={p} />
          ))}
        </CarruselProductos>
      </Seccion>

      {ofertas.length > 0 && (
        <Seccion titulo="Más ofertas" subtitulo="Descuentos vigentes" href="/ofertas">
          <CarruselProductos etiqueta="Más ofertas">
            {ofertas.map((p) => (
              <TarjetaProducto key={p.id} p={p} />
            ))}
          </CarruselProductos>
        </Seccion>
      )}
    </>
  );
}
