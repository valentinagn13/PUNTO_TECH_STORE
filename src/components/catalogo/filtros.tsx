'use client';
// Filtros del catálogo: marcas, rango de precio, disponibilidad y ofertas.
// En escritorio es una columna; en celular, un panel que sube desde abajo.
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { consultaUrl, type FiltrosCatalogo } from '@/lib/catalogo';
import { pesos } from '@/lib/formato';
import { useNavegacionCatalogo } from './transicion';

export interface OpcionesFiltro {
  marcas: { nombre: string; slug: string; total?: number }[];
  precio?: { min: number; max: number };
  /** Ocultar el filtro "Solo ofertas" (en la página de ofertas ya lo está). */
  sinFiltroOferta?: boolean;
}

interface Props {
  base: string;
  actuales: FiltrosCatalogo;
  opciones: OpcionesFiltro;
}

/** modo "columna": barra lateral (escritorio). modo "boton": botón + panel (celular). */
export function Filtros({ modo, ...props }: Props & { modo: 'columna' | 'boton' }) {
  const [abierto, setAbierto] = useState(false);
  const activos =
    (props.actuales.marca?.length ?? 0) +
    (props.actuales.precioMin !== undefined || props.actuales.precioMax !== undefined ? 1 : 0) +
    (props.actuales.disponible ? 1 : 0) +
    (props.actuales.enOferta ? 1 : 0);

  if (modo === 'columna') {
    return (
      <aside className="hidden w-60 shrink-0 lg:block" aria-label="Filtros">
        <div className="sticky top-40">
          <PanelFiltros key={`${props.actuales.precioMin}-${props.actuales.precioMax}`} {...props} />
        </div>
      </aside>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="flex h-10 items-center gap-2 rounded-full border border-borde px-4 text-sm font-medium transition hover:border-texto lg:hidden"
      >
        <SlidersHorizontal className="size-4" aria-hidden /> Filtros
        {activos > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-marca text-[11px] font-bold text-white">{activos}</span>
        )}
      </button>

      <AnimatePresence>
        {abierto && (
          <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Filtros">
            <motion.div className="absolute inset-0 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setAbierto(false)} />
            <motion.div
              className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-fondo p-5 pb-8"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Filtros</h2>
                <button type="button" onClick={() => setAbierto(false)} className="rounded-full p-2 hover:bg-superficie" aria-label="Cerrar filtros" autoFocus>
                  <X className="size-5" />
                </button>
              </div>
              <PanelFiltros key={`${props.actuales.precioMin}-${props.actuales.precioMax}`} {...props} alAplicar={() => setAbierto(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function PanelFiltros({ base, actuales, opciones, alAplicar }: Props & { alAplicar?: () => void }) {
  const { navegar } = useNavegacionCatalogo();
  // Los campos se reinician cuando cambia el rango de la URL (ver "key" en <Filtros>).
  const [min, setMin] = useState(actuales.precioMin?.toString() ?? '');
  const [max, setMax] = useState(actuales.precioMax?.toString() ?? '');

  // Cualquier cambio de filtro vuelve a la página 1.
  const aplicar = (cambios: Partial<FiltrosCatalogo>) => {
    navegar(base + consultaUrl({ ...actuales, ...cambios, pagina: 1 }));
    alAplicar?.();
  };

  const alternarMarca = (slug: string) => {
    const set = new Set(actuales.marca ?? []);
    if (set.has(slug)) set.delete(slug);
    else set.add(slug);
    aplicar({ marca: [...set].sort() });
  };

  const numero = (v: string) => (v.trim() === '' ? undefined : Math.max(0, Math.floor(Number(v.replace(/\D/g, '')))));
  const hayFiltros =
    actuales.marca?.length || actuales.precioMin !== undefined || actuales.precioMax !== undefined || actuales.disponible || actuales.enOferta;

  const titulo = 'mb-3 text-sm font-semibold';
  return (
    <div className="space-y-6">
      {hayFiltros && (
        <button
          type="button"
          onClick={() => aplicar({ marca: undefined, precioMin: undefined, precioMax: undefined, disponible: undefined, enOferta: undefined })}
          className="flex items-center gap-1.5 text-sm font-semibold text-marca hover:underline"
        >
          <RotateCcw className="size-4" aria-hidden /> Limpiar filtros
        </button>
      )}

      <fieldset>
        <legend className={titulo}>Disponibilidad</legend>
        <div className="space-y-2">
          <Interruptor etiqueta="Solo con stock" activo={!!actuales.disponible} alCambiar={(v) => aplicar({ disponible: v || undefined })} />
          {!opciones.sinFiltroOferta && (
            <Interruptor etiqueta="Solo ofertas" activo={!!actuales.enOferta} alCambiar={(v) => aplicar({ enOferta: v || undefined })} />
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend className={titulo}>Precio</legend>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            aplicar({ precioMin: numero(min), precioMax: numero(max) });
          }}
        >
          <label className="sr-only" htmlFor="precio-min">Precio mínimo</label>
          <input
            id="precio-min"
            inputMode="numeric"
            placeholder="Mínimo"
            value={min}
            onChange={(e) => setMin(e.target.value.replace(/\D/g, ''))}
            className="h-10 w-full min-w-0 rounded-xl border border-borde bg-fondo px-3 text-sm outline-none transition focus:border-marca"
          />
          <span className="text-suave">–</span>
          <label className="sr-only" htmlFor="precio-max">Precio máximo</label>
          <input
            id="precio-max"
            inputMode="numeric"
            placeholder="Máximo"
            value={max}
            onChange={(e) => setMax(e.target.value.replace(/\D/g, ''))}
            className="h-10 w-full min-w-0 rounded-xl border border-borde bg-fondo px-3 text-sm outline-none transition focus:border-marca"
          />
          <button type="submit" className="h-10 shrink-0 rounded-xl bg-texto px-3 text-sm font-semibold text-fondo transition hover:opacity-85" aria-label="Aplicar rango de precio">
            OK
          </button>
        </form>
        {opciones.precio && opciones.precio.max > 0 && (
          <p className="mt-1.5 text-xs text-suave">
            Desde {pesos(opciones.precio.min)} hasta {pesos(opciones.precio.max)}
          </p>
        )}
      </fieldset>

      {opciones.marcas.length > 0 && (
        <fieldset>
          <legend className={titulo}>Marca</legend>
          <ul className="max-h-72 space-y-1 overflow-y-auto pr-1">
            {opciones.marcas.map((m) => {
              const marcada = actuales.marca?.includes(m.slug) ?? false;
              return (
                <li key={m.slug}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition hover:bg-superficie">
                    <input
                      type="checkbox"
                      checked={marcada}
                      onChange={() => alternarMarca(m.slug)}
                      className="size-4 rounded accent-[var(--marca)]"
                    />
                    <span className="flex-1">{m.nombre}</span>
                    {m.total !== undefined && <span className="text-xs text-suave">{m.total}</span>}
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}
    </div>
  );
}

function Interruptor({ etiqueta, activo, alCambiar }: { etiqueta: string; activo: boolean; alCambiar: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-superficie">
      {etiqueta}
      <button
        type="button"
        role="switch"
        aria-checked={activo}
        onClick={() => alCambiar(!activo)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${activo ? 'bg-marca' : 'bg-superficie-2'}`}
      >
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${activo ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </label>
  );
}
