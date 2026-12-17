'use client';
// Menú desplegable de categorías (escritorio): lista a la izquierda y
// subcategorías de la categoría señalada a la derecha.
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronRight, LayoutGrid } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { IconoCategoria } from '@/components/ui/iconos';
import type { CategoriaArbol } from '@/lib/tipos';

export function MenuCategorias({ categorias }: { categorias: CategoriaArbol[] }) {
  const [abierto, setAbierto] = useState(false);
  const [activa, setActiva] = useState(0);
  const caja = useRef<HTMLDivElement>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Abrir/cerrar con una pequeña espera para no parpadear al pasar el mouse.
  const abrir = () => {
    clearTimeout(temporizador.current);
    setAbierto(true);
  };
  const cerrarLuego = () => {
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAbierto(false), 160);
  };

  useEffect(() => {
    if (!abierto) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    const fuera = (e: PointerEvent) => !caja.current?.contains(e.target as Node) && setAbierto(false);
    document.addEventListener('keydown', esc);
    document.addEventListener('pointerdown', fuera);
    return () => {
      document.removeEventListener('keydown', esc);
      document.removeEventListener('pointerdown', fuera);
    };
  }, [abierto]);

  const cat = categorias[activa];

  return (
    <div ref={caja} className="relative" onPointerEnter={abrir} onPointerLeave={cerrarLuego}>
      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        aria-expanded={abierto}
        className="flex items-center gap-2 rounded-lg px-3 py-2 font-semibold transition hover:bg-superficie"
      >
        <LayoutGrid className="size-4" aria-hidden /> Categorías
        <ChevronDown className={`size-4 transition-transform ${abierto ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <AnimatePresence>
        {abierto && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="absolute left-0 top-full z-50 mt-1 flex w-[640px] overflow-hidden rounded-2xl border border-borde bg-tarjeta shadow-tarjeta"
          >
            <ul className="w-64 border-r border-borde p-2">
              {categorias.map((c, i) => (
                <li key={c.id}>
                  <Link
                    href={`/categoria/${c.slug}`}
                    onPointerEnter={() => setActiva(i)}
                    onFocus={() => setActiva(i)}
                    onClick={() => setAbierto(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 transition ${
                      i === activa ? 'bg-marca-suave text-marca' : 'hover:bg-superficie'
                    }`}
                  >
                    <IconoCategoria nombre={c.icono} className="size-4.5" />
                    <span className="flex-1">{c.nombre}</span>
                    <ChevronRight className="size-4 opacity-50" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            {cat && (
              <div className="flex-1 p-5">
                <Link
                  href={`/categoria/${cat.slug}`}
                  onClick={() => setAbierto(false)}
                  className="font-display text-lg font-bold hover:text-marca"
                >
                  {cat.nombre}
                </Link>
                {cat.descripcion && <p className="mt-1 text-sm text-suave">{cat.descripcion}</p>}
                <ul className="mt-4 grid grid-cols-2 gap-1">
                  {cat.subcategorias.map((s) => (
                    <li key={s.id}>
                      <Link
                        href={`/categoria/${s.slug}`}
                        onClick={() => setAbierto(false)}
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-suave transition hover:bg-superficie hover:text-texto"
                      >
                        <IconoCategoria nombre={s.icono} className="size-4" />
                        {s.nombre}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/categoria/${cat.slug}`}
                  onClick={() => setAbierto(false)}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-marca hover:underline"
                >
                  Ver los {cat.totalProductos} productos <ChevronRight className="size-4" aria-hidden />
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
