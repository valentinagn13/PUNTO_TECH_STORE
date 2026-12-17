'use client';
// Contenedor de avisos flotantes (toasts). Anunciados a lectores de pantalla.
import { AnimatePresence, motion } from 'motion/react';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import Link from 'next/link';
import { useAvisos } from '@/stores/avisos';

const ICONOS = { exito: CircleCheck, error: CircleAlert, info: Info };
const COLORES = { exito: 'text-exito', error: 'text-marca', info: 'text-suave' };

export function Avisos() {
  const { avisos, cerrar } = useAvisos();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:left-auto sm:right-6 sm:items-end"
    >
      <AnimatePresence initial={false}>
        {avisos.map((a) => {
          const Icono = ICONOS[a.tipo];
          return (
            <motion.div
              key={a.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, transition: { duration: 0.18 } }}
              role={a.tipo === 'error' ? 'alert' : 'status'}
              className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border border-borde bg-tarjeta px-4 py-3 text-sm shadow-tarjeta"
            >
              <Icono className={`size-5 shrink-0 ${COLORES[a.tipo]}`} aria-hidden />
              <p className="flex-1">{a.texto}</p>
              {a.accion && (
                <Link href={a.accion.href} className="font-semibold text-marca hover:underline" onClick={() => cerrar(a.id)}>
                  {a.accion.texto}
                </Link>
              )}
              <button
                type="button"
                onClick={() => cerrar(a.id)}
                className="rounded p-1 text-suave transition hover:bg-superficie hover:text-texto"
                aria-label="Cerrar aviso"
              >
                <X className="size-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
