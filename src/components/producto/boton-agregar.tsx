'use client';
// Botón "Agregar al carrito" con microinteracción: cargando → ✓ agregado.
import { AnimatePresence, motion } from 'motion/react';
import { Check, LoaderCircle, ShoppingCart } from 'lucide-react';
import { clsx } from 'clsx';
import { useState } from 'react';
import { avisar } from '@/stores/avisos';
import { useCarrito } from '@/stores/carrito';

interface Props {
  productoId: number;
  nombre: string;
  agotado?: boolean;
  cantidad?: number;
  compacto?: boolean;
  className?: string;
}

export function BotonAgregar({ productoId, nombre, agotado = false, cantidad = 1, compacto = false, className }: Props) {
  const agregar = useCarrito((s) => s.agregar);
  const [fase, setFase] = useState<'normal' | 'cargando' | 'listo'>('normal');

  const alClic = async () => {
    if (fase !== 'normal') return;
    setFase('cargando');
    const r = await agregar(productoId, cantidad);
    if (!r.ok) {
      setFase('normal');
      avisar({ tipo: 'error', texto: r.mensaje });
      return;
    }
    setFase('listo');
    avisar({
      tipo: 'exito',
      texto: r.mensaje ?? `${nombre} se agregó al carrito`,
      accion: { texto: 'Ver carrito', href: '/carrito' },
    });
    setTimeout(() => setFase('normal'), 1600);
  };

  return (
    <motion.button
      type="button"
      onClick={alClic}
      disabled={agotado}
      whileTap={agotado ? undefined : { scale: 0.96 }}
      aria-label={agotado ? `${nombre} está agotado` : `Agregar ${nombre} al carrito`}
      className={clsx(
        'relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl font-semibold transition-colors',
        compacto ? 'h-9 text-sm' : 'h-12 text-base',
        agotado
          ? 'cursor-not-allowed bg-superficie-2 text-suave'
          : fase === 'listo'
            ? 'bg-exito text-white'
            : 'bg-marca text-white hover:bg-marca-fuerte',
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={agotado ? 'agotado' : fase}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="flex items-center gap-2"
        >
          {agotado ? (
            'Agotado'
          ) : fase === 'cargando' ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
          ) : fase === 'listo' ? (
            <>
              <Check className="size-4" aria-hidden /> Agregado
            </>
          ) : (
            <>
              <ShoppingCart className="size-4" aria-hidden /> {compacto ? 'Agregar' : 'Agregar al carrito'}
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
