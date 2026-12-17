// Etiqueta de color para el estado de un pedido.
import { clsx } from 'clsx';
import type { EstadoPedido } from '@/lib/tipos';

const ESTILOS: Record<EstadoPedido, string> = {
  esperando_pago: 'bg-aviso-suave text-aviso',
  pendiente: 'bg-aviso-suave text-aviso',
  confirmado: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  en_camino: 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  recibido: 'bg-exito-suave text-exito',
  cancelado: 'bg-superficie-2 text-suave',
};

export function EtiquetaEstado({ estado, texto, className }: { estado: EstadoPedido; texto: string; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', ESTILOS[estado], className)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {texto}
    </span>
  );
}
