// Calificación con estrellas (admite medias estrellas). Solo lectura.
import { Star } from 'lucide-react';
import { clsx } from 'clsx';

export function Estrellas({
  valor,
  total,
  tamano = 'sm',
  className,
}: {
  valor: number;
  total?: number;
  tamano?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const medida = tamano === 'lg' ? 'size-5' : tamano === 'md' ? 'size-4' : 'size-3.5';
  return (
    <span className={clsx('inline-flex items-center gap-1', className)}>
      <span className="flex" role="img" aria-label={`${valor.toFixed(1)} de 5 estrellas`}>
        {[1, 2, 3, 4, 5].map((i) => {
          const relleno = Math.max(0, Math.min(1, valor - (i - 1)));
          return (
            <span key={i} className={clsx('relative', medida)}>
              <Star className={clsx('absolute inset-0 text-borde', medida)} fill="currentColor" strokeWidth={0} />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${relleno * 100}%` }}>
                <Star className={clsx('text-amber-400', medida)} fill="currentColor" strokeWidth={0} />
              </span>
            </span>
          );
        })}
      </span>
      {total !== undefined && <span className="text-xs text-suave">({total})</span>}
    </span>
  );
}
