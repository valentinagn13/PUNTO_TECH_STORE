'use client';
// Corazón de favoritos. Sin sesión, lleva a ingresar y vuelve a la página actual.
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { clsx } from 'clsx';
import { useRouter } from 'next/navigation';
import { useFavoritos } from '@/stores/favoritos';
import { useSesion } from '@/stores/sesion';
import { avisar } from '@/stores/avisos';

export function BotonFavorito({ productoId, nombre, className }: { productoId: number; nombre: string; className?: string }) {
  const router = useRouter();
  const estado = useSesion((s) => s.estado);
  const marcado = useFavoritos((s) => s.ids.has(productoId));
  const alternar = useFavoritos((s) => s.alternar);

  const alClic = () => {
    if (estado !== 'autenticado') {
      avisar({ tipo: 'info', texto: 'Ingresa para guardar tus favoritos' });
      router.push(`/ingresar?volver=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    void alternar(productoId);
  };

  return (
    <motion.button
      type="button"
      onClick={alClic}
      whileTap={{ scale: 0.8 }}
      aria-pressed={marcado}
      aria-label={marcado ? `Quitar ${nombre} de favoritos` : `Guardar ${nombre} en favoritos`}
      className={clsx(
        'z-10 flex size-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110',
        marcado ? 'text-marca' : 'text-zinc-500 hover:text-marca',
        className,
      )}
    >
      <motion.span key={String(marcado)} initial={{ scale: marcado ? 0.4 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 12 }}>
        <Heart className="size-[18px]" fill={marcado ? 'currentColor' : 'none'} aria-hidden />
      </motion.span>
    </motion.button>
  );
}
