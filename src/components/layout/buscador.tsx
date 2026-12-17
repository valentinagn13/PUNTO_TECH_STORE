'use client';
// Buscador con sugerencias en vivo (tolera errores de tipeo: lo resuelve la API).
// Accesible como "combobox": flechas para moverse, Enter para abrir, Esc para cerrar.
import { AnimatePresence, motion } from 'motion/react';
import { LoaderCircle, Search, X } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { api } from '@/lib/api-cliente';
import { pesos } from '@/lib/formato';
import type { ListadoProductos, TarjetaProducto } from '@/lib/tipos';

export function Buscador() {
  const router = useRouter();
  const id = useId();
  const [texto, setTexto] = useState('');
  const [sugerencias, setSugerencias] = useState<TarjetaProducto[]>([]);
  const [total, setTotal] = useState(0);
  const [abierto, setAbierto] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [activo, setActivo] = useState(-1);
  const contenedor = useRef<HTMLFormElement>(null);

  // Sugerencias con espera de 250 ms después de dejar de escribir.
  useEffect(() => {
    const q = texto.trim();
    if (q.length < 2) return;
    const control = new AbortController();
    const t = setTimeout(async () => {
      setCargando(true);
      try {
        const r = await api<ListadoProductos>(`/productos?q=${encodeURIComponent(q)}&porPagina=6`, { senal: control.signal });
        setSugerencias(r.datos);
        setTotal(r.paginacion.total);
        setActivo(-1);
      } catch {
        /* abortada o sin red */
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      control.abort();
    };
  }, [texto]);

  // Cerrar al hacer clic por fuera.
  useEffect(() => {
    const cerrar = (e: PointerEvent) => {
      if (!contenedor.current?.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener('pointerdown', cerrar);
    return () => document.removeEventListener('pointerdown', cerrar);
  }, []);

  // Con menos de 2 letras no se muestran sugerencias viejas.
  const visibles = texto.trim().length >= 2 ? sugerencias : [];

  const ir = (href: string) => {
    setAbierto(false);
    (document.activeElement as HTMLElement | null)?.blur();
    router.push(href);
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (activo >= 0 && visibles[activo]) return ir(`/producto/${visibles[activo].slug}`);
    const q = texto.trim();
    if (q) ir(`/buscar?q=${encodeURIComponent(q)}`);
  };

  const teclas = (e: React.KeyboardEvent) => {
    if (!abierto || visibles.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActivo((a) => (a + 1) % visibles.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActivo((a) => (a <= 0 ? visibles.length - 1 : a - 1));
    } else if (e.key === 'Escape') {
      setAbierto(false);
    }
  };

  const mostrar = abierto && texto.trim().length >= 2;

  return (
    <form ref={contenedor} role="search" onSubmit={enviar} className="relative w-full">
      <label htmlFor={`${id}-q`} className="sr-only">
        Buscar productos
      </label>
      <div className="group flex h-11 items-center rounded-full border border-borde bg-superficie pl-4 transition focus-within:border-marca focus-within:bg-fondo focus-within:shadow-[0_0_0_4px_var(--marca-suave)]">
        <Search className="size-4 shrink-0 text-suave" aria-hidden />
        <input
          id={`${id}-q`}
          type="search"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            setAbierto(true);
          }}
          onFocus={() => setAbierto(true)}
          onKeyDown={teclas}
          placeholder="Busca celulares, audífonos, portátiles…"
          autoComplete="off"
          enterKeyHint="search"
          role="combobox"
          aria-expanded={mostrar}
          aria-controls={`${id}-lista`}
          aria-activedescendant={activo >= 0 ? `${id}-op-${activo}` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-suave [&::-webkit-search-cancel-button]:hidden"
        />
        {cargando && <LoaderCircle className="mr-2 size-4 animate-spin text-suave" aria-hidden />}
        {texto && !cargando && (
          <button
            type="button"
            onClick={() => setTexto('')}
            className="mr-1 rounded-full p-1.5 text-suave transition hover:bg-superficie-2 hover:text-texto"
            aria-label="Borrar búsqueda"
          >
            <X className="size-4" />
          </button>
        )}
        <button
          type="submit"
          className="m-1 flex h-9 items-center rounded-full bg-marca px-4 text-sm font-semibold text-white transition hover:bg-marca-fuerte active:scale-95"
        >
          <span className="hidden sm:inline">Buscar</span>
          <Search className="size-4 sm:hidden" aria-label="Buscar" />
        </button>
      </div>

      <AnimatePresence>
        {mostrar && (visibles.length > 0 || !cargando) && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-borde bg-tarjeta shadow-tarjeta"
          >
            {visibles.length === 0 ? (
              <p className="px-4 py-5 text-center text-sm text-suave">No encontramos productos para “{texto.trim()}”.</p>
            ) : (
              <>
                <ul id={`${id}-lista`} role="listbox" aria-label="Sugerencias">
                  {visibles.map((p, i) => (
                    <li
                      key={p.id}
                      id={`${id}-op-${i}`}
                      role="option"
                      aria-selected={i === activo}
                      onPointerEnter={() => setActivo(i)}
                      onClick={() => ir(`/producto/${p.slug}`)}
                      className={`flex cursor-pointer items-center gap-3 px-3 py-2 transition ${i === activo ? 'bg-superficie' : ''}`}
                    >
                      <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-white">
                        <Image src={p.imagen ?? '/img/producto-sin-foto.webp'} alt="" fill sizes="44px" className="object-contain" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{p.nombre}</span>
                        <span className="text-xs text-suave">{p.marca}</span>
                      </span>
                      <span className="text-right text-sm font-semibold">
                        {pesos(p.precio)}
                        {p.enOferta && <span className="block text-xs font-medium text-marca">-{p.porcentajeDescuento}%</span>}
                      </span>
                    </li>
                  ))}
                </ul>
                <button
                  type="submit"
                  className="w-full border-t border-borde px-4 py-2.5 text-sm font-semibold text-marca transition hover:bg-superficie"
                >
                  Ver los {total} resultados para “{texto.trim()}”
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}
