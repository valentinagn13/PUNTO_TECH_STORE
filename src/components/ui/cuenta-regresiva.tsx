'use client';
// Cuenta regresiva hasta el fin de una oferta (hh:mm:ss). La hora se lee solo
// en el navegador (en efectos), así la página puede prerenderizarse.
import { Clock } from 'lucide-react';
import { clsx } from 'clsx';
import { useEffect, useState } from 'react';

const dos = (n: number) => String(n).padStart(2, '0');

export function CuentaRegresiva({ hasta, className, compacta = false }: { hasta: string; className?: string; compacta?: boolean }) {
  const [restante, setRestante] = useState<number | null>(null);

  useEffect(() => {
    const fin = new Date(hasta).getTime();
    const tic = () => setRestante(Math.max(0, fin - Date.now()));
    tic();
    const t = setInterval(tic, 1000);
    return () => clearInterval(t);
  }, [hasta]);

  if (restante === 0) {
    return <span className={clsx('text-sm font-semibold text-suave', className)}>Oferta finalizada</span>;
  }

  const s = Math.floor((restante ?? 0) / 1000);
  const partes = [
    { v: Math.floor(s / 3600), n: 'h' },
    { v: Math.floor((s % 3600) / 60), n: 'min' },
    { v: s % 60, n: 's' },
  ];

  return (
    <span
      className={clsx('inline-flex items-center gap-2', className)}
      role="timer"
      aria-label={restante === null ? 'Calculando tiempo restante' : `Termina en ${partes.map((p) => `${p.v} ${p.n}`).join(' ')}`}
    >
      {!compacta && <Clock className="size-4 text-marca" aria-hidden />}
      {!compacta && <span className="text-sm text-suave">Termina en</span>}
      <span className="flex items-center gap-1 font-display font-bold tabular-nums" aria-hidden>
        {partes.map((p, i) => (
          <span key={p.n} className="flex items-center gap-1">
            <span className="min-w-9 rounded-lg bg-black px-1.5 py-1 text-center text-sm text-white dark:bg-marca">
              {restante === null ? '--' : dos(p.v)}
            </span>
            {i < 2 && <span className="text-marca">:</span>}
          </span>
        ))}
      </span>
    </span>
  );
}
