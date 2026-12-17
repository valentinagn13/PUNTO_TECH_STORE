// Precio con descuento: precio final grande, precio anterior tachado y % de ahorro.
import { clsx } from 'clsx';
import { pesos } from '@/lib/formato';

interface Props {
  precio: number;
  precioOriginal: number;
  porcentaje?: number;
  tamano?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Precio({ precio, precioOriginal, porcentaje = 0, tamano = 'md', className }: Props) {
  const conDescuento = precioOriginal > precio;
  return (
    <div className={clsx('flex flex-col', className)}>
      {conDescuento && (
        <span className={clsx('text-suave line-through', tamano === 'lg' ? 'text-base' : 'text-xs')}>
          <span className="sr-only">Antes: </span>
          {pesos(precioOriginal)}
        </span>
      )}
      <span className="flex flex-wrap items-baseline gap-x-2">
        <span
          className={clsx(
            'font-display font-bold tracking-tight',
            tamano === 'lg' ? 'text-3xl sm:text-4xl' : tamano === 'md' ? 'text-xl' : 'text-base',
          )}
        >
          {conDescuento && <span className="sr-only">Ahora: </span>}
          {pesos(precio)}
        </span>
        {conDescuento && porcentaje > 0 && (
          <span className={clsx('font-semibold text-exito', tamano === 'lg' ? 'text-lg' : 'text-sm')}>
            {porcentaje}% OFF
          </span>
        )}
      </span>
    </div>
  );
}
