// Tarjeta de producto para listados y carruseles (servidor; los botones son cliente).
import Image from 'next/image';
import Link from 'next/link';
import { clsx } from 'clsx';
import { Estrellas } from '@/components/ui/estrellas';
import { Precio } from '@/components/ui/precio';
import type { TarjetaProducto as Producto } from '@/lib/tipos';
import { BotonAgregar } from './boton-agregar';
import { BotonFavorito } from './boton-favorito';

export function TarjetaProducto({ p, prioridad = false, className }: { p: Producto; prioridad?: boolean; className?: string }) {
  const agotado = p.estadoStock === 'agotado';
  return (
    <article
      className={clsx(
        'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-borde bg-tarjeta transition duration-300',
        'hover:-translate-y-1 hover:border-transparent hover:shadow-tarjeta',
        className,
      )}
    >
      {/* Imagen: fondo blanco también en modo oscuro (las fotos de producto lo tienen). */}
      <div className="relative aspect-square overflow-hidden bg-white">
        <Image
          src={p.imagen ?? '/img/producto-sin-foto.webp'}
          alt={p.nombre}
          fill
          sizes="(min-width: 1280px) 240px, (min-width: 768px) 30vw, 50vw"
          priority={prioridad}
          className={clsx(
            'object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-105',
            agotado && 'opacity-50 grayscale',
          )}
        />
        <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
          {p.ofertaDelDia && (
            <span className="rounded-md bg-black px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
              Oferta del día
            </span>
          )}
          {p.enOferta && p.porcentajeDescuento > 0 && (
            <span className="rounded-md bg-marca px-2 py-0.5 text-xs font-bold text-white">-{p.porcentajeDescuento}%</span>
          )}
          {agotado && <span className="rounded-md bg-zinc-700 px-2 py-0.5 text-xs font-semibold text-white">Agotado</span>}
        </div>
        <BotonFavorito productoId={p.id} nombre={p.nombre} className="absolute right-2 top-2" />
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-suave">{p.marca}</p>
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-medium leading-5">
          {/* El enlace cubre toda la tarjeta (los botones quedan por encima). */}
          <Link href={`/producto/${p.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-marca">
            {p.nombre}
          </Link>
        </h3>
        {p.totalResenas > 0 && <Estrellas valor={p.calificacion} total={p.totalResenas} className="mt-1.5" />}
        <Precio
          precio={p.precio}
          precioOriginal={p.precioOriginal}
          porcentaje={p.porcentajeDescuento}
          tamano="sm"
          className="mt-2"
        />
        {p.estadoStock === 'poco_stock' && (
          <p className="mt-1 text-xs font-medium text-aviso">¡Últimas {p.stock} unidades!</p>
        )}
        <div className="relative z-10 mt-auto pt-3">
          <BotonAgregar productoId={p.id} nombre={p.nombre} agotado={agotado} compacto />
        </div>
      </div>
    </article>
  );
}

export function TarjetaProductoSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-borde bg-tarjeta" aria-hidden>
      <div className="aspect-square skeleton rounded-none" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-16 skeleton" />
        <div className="h-4 w-full skeleton" />
        <div className="h-4 w-2/3 skeleton" />
        <div className="h-6 w-24 skeleton" />
        <div className="h-9 w-full skeleton" />
      </div>
    </div>
  );
}
