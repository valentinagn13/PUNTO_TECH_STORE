// Listado de productos con filtros, orden y paginación (servidor). Lo usan
// la búsqueda, las categorías y la página de ofertas.
import { ChevronLeft, ChevronRight, SearchX } from 'lucide-react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { TarjetaProducto, TarjetaProductoSkeleton } from '@/components/producto/tarjeta-producto';
import { obtenerProductos } from '@/lib/api-servidor';
import { consultaApi, consultaUrl, type FiltrosCatalogo } from '@/lib/catalogo';
import { plural } from '@/lib/formato';
import { Filtros, type OpcionesFiltro } from './filtros';
import { SelectorOrden } from './selector-orden';
import { TransicionCatalogo, ZonaResultados } from './transicion';

interface Props {
  /** Ruta de la página (para armar los enlaces), ej. "/categoria/celulares". */
  base: string;
  filtros: FiltrosCatalogo;
  categoria?: string;
  soloOfertas?: boolean;
  opciones: OpcionesFiltro;
}

export async function Listado({ base, filtros, categoria, soloOfertas = false, opciones }: Props) {
  const r = await obtenerProductos(consultaApi(filtros, categoria), soloOfertas);
  const { total, totalPaginas, pagina } = r.paginacion;

  return (
    <TransicionCatalogo>
      <div className="flex gap-8">
        <Filtros modo="columna" base={base} actuales={filtros} opciones={opciones} />
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-suave" aria-live="polite">
              {plural(total, 'producto')}
              {filtros.q && (
                <>
                  {' '}para <strong className="text-texto">“{filtros.q}”</strong>
                </>
              )}
            </p>
            <div className="flex items-center gap-2">
              <Filtros modo="boton" base={base} actuales={filtros} opciones={opciones} />
              <SelectorOrden base={base} actuales={filtros} ordenActual={r.orden} />
            </div>
          </div>

          <ZonaResultados>
            {r.datos.length === 0 ? (
              <SinResultados base={base} q={filtros.q} />
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {r.datos.map((p, i) => (
                  <li key={p.id} className="animate-aparecer" style={{ animationDelay: `${Math.min(i, 12) * 30}ms` }}>
                    <TarjetaProducto p={p} prioridad={i < 4} />
                  </li>
                ))}
              </ul>
            )}
            {totalPaginas > 1 && <Paginacion base={base} filtros={filtros} pagina={pagina} totalPaginas={totalPaginas} />}
          </ZonaResultados>
        </div>
      </div>
    </TransicionCatalogo>
  );
}

function SinResultados({ base, q }: { base: string; q?: string }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-borde px-6 py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-marca-suave text-marca">
        <SearchX className="size-8" aria-hidden />
      </span>
      <h2 className="mt-4 font-display text-xl font-bold">No encontramos productos</h2>
      <p className="mt-1 max-w-sm text-sm text-suave">
        {q ? 'Revisa la ortografía o usa palabras más generales.' : 'Prueba quitando algunos filtros.'}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href={base === '/buscar' ? '/buscar' : base} className="rounded-full border border-borde px-5 py-2.5 text-sm font-semibold transition hover:border-texto">
          Quitar filtros
        </Link>
        <Link href="/ofertas" className="rounded-full bg-marca px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-marca-fuerte">
          Ver ofertas
        </Link>
      </div>
    </div>
  );
}

function Paginacion({ base, filtros, pagina, totalPaginas }: { base: string; filtros: FiltrosCatalogo; pagina: number; totalPaginas: number }) {
  const href = (n: number) => base + consultaUrl({ ...filtros, pagina: n });
  // Páginas visibles: primera, última y dos alrededor de la actual.
  const paginas = [...new Set([1, pagina - 1, pagina, pagina + 1, totalPaginas])]
    .filter((n) => n >= 1 && n <= totalPaginas)
    .sort((a, b) => a - b);
  const boton = 'flex size-10 items-center justify-center rounded-full text-sm font-semibold transition';

  return (
    <nav aria-label="Paginación" className="mt-10 flex items-center justify-center gap-1">
      {pagina > 1 ? (
        <Link href={href(pagina - 1)} className={`${boton} hover:bg-superficie`} aria-label="Página anterior">
          <ChevronLeft className="size-5" />
        </Link>
      ) : (
        <span className={`${boton} opacity-30`} aria-hidden>
          <ChevronLeft className="size-5" />
        </span>
      )}
      {paginas.map((n, i) => (
        <span key={n} className="flex items-center gap-1">
          {i > 0 && n - paginas[i - 1]! > 1 && <span className="px-1 text-suave">…</span>}
          <Link
            href={href(n)}
            aria-current={n === pagina ? 'page' : undefined}
            className={clsx(boton, n === pagina ? 'bg-marca text-white' : 'hover:bg-superficie')}
          >
            {n}
          </Link>
        </span>
      ))}
      {pagina < totalPaginas ? (
        <Link href={href(pagina + 1)} className={`${boton} hover:bg-superficie`} aria-label="Página siguiente">
          <ChevronRight className="size-5" />
        </Link>
      ) : (
        <span className={`${boton} opacity-30`} aria-hidden>
          <ChevronRight className="size-5" />
        </span>
      )}
    </nav>
  );
}

export function ListadoSkeleton() {
  return (
    <div className="flex gap-8" aria-label="Cargando productos" role="status">
      <div className="hidden w-60 shrink-0 space-y-4 lg:block">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-8 skeleton" />
        ))}
      </div>
      <div className="flex-1">
        <div className="mb-4 flex justify-between">
          <div className="h-5 w-32 skeleton" />
          <div className="h-10 w-44 skeleton rounded-full" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <TarjetaProductoSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
