// Pie de página (servidor).
import { HandCoins, ShieldCheck, Truck } from 'lucide-react';
import Link from 'next/link';
import { cacheLife } from 'next/cache';
import { obtenerCategorias, obtenerConfigTienda } from '@/lib/api-servidor';
import { pesos } from '@/lib/formato';
import { enlaceWhatsApp, MENSAJE_INICIAL } from '@/lib/whatsapp';
import { IconoFacebook, IconoInstagram, IconoTikTok, IconoWhatsApp } from '@/components/ui/iconos';
import { Logo } from './logo';

/** Año actual, en caché (la fecha no puede leerse en cada render del prerender). */
async function anioActual() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}

export async function Footer() {
  const [categorias, tienda, anio] = await Promise.all([obtenerCategorias(), obtenerConfigTienda(), anioActual()]);
  const titulo = 'mb-3 font-display text-sm font-bold uppercase tracking-wider';
  const enlace = 'text-sm text-suave transition hover:text-marca';

  return (
    <footer className="mt-16 border-t border-borde bg-superficie">
      {/* Beneficios */}
      <div className="border-b border-borde">
        <ul className="contenedor grid gap-6 py-8 sm:grid-cols-3">
          {[
            { Icono: Truck, t: `Envío a toda Colombia`, d: `Tarifa fija de ${pesos(tienda.costoEnvio)}` },
            { Icono: HandCoins, t: 'Paga contra entrega', d: 'Pagas cuando recibes tu pedido' },
            { Icono: ShieldCheck, t: 'Garantía real', d: 'Todos los productos con garantía' },
          ].map(({ Icono, t, d }) => (
            <li key={t} className="flex items-center gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-marca-suave text-marca">
                <Icono className="size-6" aria-hidden />
              </span>
              <span>
                <span className="block font-semibold">{t}</span>
                <span className="text-sm text-suave">{d}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="contenedor grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-suave">
            Tecnología original con garantía, a precios justos y con envío a toda Colombia.
          </p>
          <div className="mt-5 flex gap-2">
            {[
              { Icono: IconoInstagram, n: 'Instagram', href: 'https://instagram.com' },
              { Icono: IconoFacebook, n: 'Facebook', href: 'https://facebook.com' },
              { Icono: IconoTikTok, n: 'TikTok', href: 'https://tiktok.com' },
            ].map(({ Icono, n, href }) => (
              <a
                key={n}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={n}
                className="flex size-10 items-center justify-center rounded-full border border-borde text-suave transition hover:-translate-y-0.5 hover:border-marca hover:text-marca"
              >
                <Icono className="size-5" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Categorías">
          <h2 className={titulo}>Categorías</h2>
          <ul className="space-y-2">
            {categorias.map((c) => (
              <li key={c.id}>
                <Link href={`/categoria/${c.slug}`} className={enlace}>
                  {c.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Tu cuenta">
          <h2 className={titulo}>Tu cuenta</h2>
          <ul className="space-y-2">
            <li><Link href="/ingresar" className={enlace}>Ingresar</Link></li>
            <li><Link href="/registro" className={enlace}>Crear cuenta</Link></li>
            <li><Link href="/pedidos" className={enlace}>Mis pedidos</Link></li>
            <li><Link href="/favoritos" className={enlace}>Favoritos</Link></li>
            <li><Link href="/carrito" className={enlace}>Carrito</Link></li>
            <li><Link href="/ofertas" className={enlace}>Ofertas</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className={titulo}>¿Necesitas ayuda?</h2>
          <p className="text-sm text-suave">Escríbenos y te asesoramos en tu compra.</p>
          <a
            href={enlaceWhatsApp(MENSAJE_INICIAL)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 active:scale-95"
          >
            <IconoWhatsApp className="size-5" /> +57 311 363 0754
          </a>
          <p className="mt-4 text-sm text-suave">Lunes a sábado, 8:00 a. m. a 7:00 p. m.</p>
        </div>
      </div>

      <div className="border-t border-borde">
        <div className="contenedor flex flex-col gap-2 py-5 text-xs text-suave sm:flex-row sm:items-center sm:justify-between">
          <p>© {anio} Punto Tech. Todos los precios en pesos colombianos (COP), IVA incluido.</p>
          <p>Fotos de muestra de Wikimedia Commons; el crédito de cada una aparece en la ficha del producto.</p>
        </div>
      </div>
    </footer>
  );
}
