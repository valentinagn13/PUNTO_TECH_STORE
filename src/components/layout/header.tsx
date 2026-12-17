// Encabezado de la tienda (componente de servidor: las categorías llegan de
// la caché, sin JavaScript extra). Las partes interactivas son componentes cliente.
import { Flame, Package, Truck } from 'lucide-react';
import Link from 'next/link';
import { obtenerCategorias, obtenerConfigTienda } from '@/lib/api-servidor';
import { pesos } from '@/lib/formato';
import { Buscador } from './buscador';
import { AccionesHeader } from './acciones-header';
import { Logo } from './logo';
import { MenuCategorias } from './menu-categorias';
import { MenuMovil } from './menu-movil';

export async function Header() {
  const [categorias, tienda] = await Promise.all([obtenerCategorias(), obtenerConfigTienda()]);

  return (
    <header className="sticky top-0 z-40 border-b border-borde bg-fondo/90 backdrop-blur-md supports-[backdrop-filter]:bg-fondo/80">
      {/* Franja de beneficios */}
      <div className="bg-black text-white">
        <p className="contenedor flex h-8 items-center justify-center gap-2 text-xs font-medium sm:text-[13px]">
          <Truck className="size-4 text-marca" aria-hidden />
          Envío a toda Colombia por {pesos(tienda.costoEnvio)}
          <span className="hidden sm:inline">· Paga contra entrega · Garantía en todos los productos</span>
        </p>
      </div>

      <div className="contenedor flex h-16 items-center gap-2 sm:gap-4">
        <MenuMovil categorias={categorias} />
        <Logo />
        <div className="hidden flex-1 md:block">
          <Buscador />
        </div>
        <AccionesHeader />
      </div>

      {/* Buscador a lo ancho en celulares */}
      <div className="contenedor pb-3 md:hidden">
        <Buscador />
      </div>

      <nav aria-label="Principal" className="hidden border-t border-borde md:block">
        <ul className="contenedor flex h-11 items-center gap-1 text-sm font-medium">
          <li>
            <MenuCategorias categorias={categorias} />
          </li>
          <li>
            <Link
              href="/ofertas"
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-marca transition hover:bg-marca-suave"
            >
              <Flame className="size-4" aria-hidden /> Ofertas
            </Link>
          </li>
          {categorias.slice(0, 5).map((c) => (
            <li key={c.id} className="hidden lg:block">
              <Link href={`/categoria/${c.slug}`} className="rounded-lg px-3 py-2 text-suave transition hover:bg-superficie hover:text-texto">
                {c.nombre}
              </Link>
            </li>
          ))}
          <li className="ml-auto">
            <Link
              href="/pedidos"
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-suave transition hover:bg-superficie hover:text-texto"
            >
              <Package className="size-4" aria-hidden /> Mis pedidos
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
