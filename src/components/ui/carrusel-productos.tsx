'use client';
// Fila horizontal de tarjetas con desplazamiento suave (scroll-snap). En
// celular se desliza con el dedo; en escritorio aparecen flechas.
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Children, useEffect, useRef, useState, type ReactNode } from 'react';

export function CarruselProductos({ children, etiqueta }: { children: ReactNode; etiqueta: string }) {
  const pista = useRef<HTMLUListElement>(null);
  const [bordes, setBordes] = useState({ inicio: true, fin: false });

  const actualizar = () => {
    const el = pista.current;
    if (!el) return;
    setBordes({ inicio: el.scrollLeft < 8, fin: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };

  useEffect(() => {
    actualizar();
    window.addEventListener('resize', actualizar);
    return () => window.removeEventListener('resize', actualizar);
  }, []);

  const mover = (dir: 1 | -1) => {
    const el = pista.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  const flecha =
    'absolute top-[35%] z-10 hidden size-11 items-center justify-center rounded-full border border-borde bg-tarjeta shadow-tarjeta transition hover:scale-105 hover:text-marca disabled:pointer-events-none disabled:opacity-0 md:flex';

  return (
    <div className="relative">
      <button type="button" onClick={() => mover(-1)} disabled={bordes.inicio} className={`${flecha} -left-4`} aria-label={`Anterior: ${etiqueta}`}>
        <ChevronLeft className="size-5" />
      </button>
      <ul
        ref={pista}
        onScroll={actualizar}
        aria-label={etiqueta}
        className="sin-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 pt-1 sm:gap-4 lg:mx-0 lg:scroll-px-0 lg:px-0"
      >
        {Children.map(children, (hijo) => (
          <li className="w-[46%] shrink-0 snap-start sm:w-[31%] md:w-[23.5%] xl:w-[18.8%]">{hijo}</li>
        ))}
      </ul>
      <button type="button" onClick={() => mover(1)} disabled={bordes.fin} className={`${flecha} -right-4`} aria-label={`Siguiente: ${etiqueta}`}>
        <ChevronRight className="size-5" />
      </button>
    </div>
  );
}
