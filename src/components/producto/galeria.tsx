'use client';
// Galería del producto: imagen principal con zoom al pasar el mouse (lupa que
// sigue el cursor), miniaturas y deslizamiento con el dedo en celulares.
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { ZoomIn } from 'lucide-react';
import Image from 'next/image';
import { clsx } from 'clsx';
import { useRef, useState } from 'react';

interface Foto {
  url: string;
  alt: string | null;
  credito: string | null;
}

const ZOOM = 2.2;

export function Galeria({ imagenes, nombre }: { imagenes: Foto[]; nombre: string }) {
  const fotos = imagenes.length ? imagenes : [{ url: '/img/producto-sin-foto.webp', alt: nombre, credito: null }];
  const [actual, setActual] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const marco = useRef<HTMLDivElement>(null);
  const foto = fotos[actual]!;

  const mover = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return; // en pantallas táctiles no hay "hover"
    const r = marco.current!.getBoundingClientRect();
    setZoom({
      x: Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)),
      y: Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)),
    });
  };

  const deslizar = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50) setActual((a) => Math.min(fotos.length - 1, a + 1));
    if (info.offset.x > 50) setActual((a) => Math.max(0, a - 1));
  };

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {fotos.length > 1 && (
        <ul className="sin-scrollbar flex gap-2 overflow-x-auto md:flex-col" aria-label="Fotos del producto">
          {fotos.map((f, i) => (
            <li key={f.url}>
              <button
                type="button"
                onClick={() => setActual(i)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setActual(i)}
                aria-label={`Ver foto ${i + 1} de ${fotos.length}`}
                aria-current={i === actual}
                className={clsx(
                  'relative size-16 overflow-hidden rounded-xl border-2 bg-white transition sm:size-20',
                  i === actual ? 'border-marca' : 'border-borde opacity-70 hover:opacity-100',
                )}
              >
                <Image src={f.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <figure className="flex-1">
        <div
          ref={marco}
          onPointerMove={mover}
          onPointerLeave={() => setZoom(null)}
          className={clsx(
            'relative aspect-square overflow-hidden rounded-3xl border border-borde bg-white',
            zoom ? 'cursor-zoom-out' : 'cursor-zoom-in',
          )}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={foto.url}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              drag={fotos.length > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={deslizar}
            >
              <Image
                src={foto.url}
                alt={foto.alt ?? nombre}
                fill
                priority={actual === 0}
                quality={85}
                sizes="(min-width: 1024px) 560px, 100vw"
                draggable={false}
                className="object-cover transition-transform duration-150 ease-out"
                style={
                  zoom
                    ? { transform: `scale(${ZOOM})`, transformOrigin: `${zoom.x}% ${zoom.y}%` }
                    : { transform: 'scale(1)', transformOrigin: '50% 50%' }
                }
              />
            </motion.div>
          </AnimatePresence>
          {!zoom && (
            <span className="pointer-events-none absolute bottom-3 right-3 hidden items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur md:flex">
              <ZoomIn className="size-3.5" aria-hidden /> Pasa el mouse para ampliar
            </span>
          )}
          {fotos.length > 1 && (
            <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white md:hidden">
              {actual + 1}/{fotos.length}
            </span>
          )}
        </div>
        {foto.credito && (
          <figcaption className="mt-2 line-clamp-2 text-[11px] text-suave">Foto de muestra: {foto.credito}</figcaption>
        )}
      </figure>
    </div>
  );
}
