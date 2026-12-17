// Encabezado de sección: título, subtítulo opcional, extra (ej. cuenta regresiva) y "Ver todo".
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

export function Seccion({
  titulo,
  subtitulo,
  href,
  extra,
  children,
  id,
}: {
  titulo: string;
  subtitulo?: string;
  href?: string;
  extra?: ReactNode;
  children: ReactNode;
  id?: string;
}) {
  const idTitulo = `${id ?? titulo.toLowerCase().replace(/\W+/g, '-')}-titulo`;
  return (
    <section aria-labelledby={idTitulo} className="contenedor mt-12 sm:mt-16">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div>
            <h2 id={idTitulo} className="font-display text-2xl font-bold tracking-tight sm:text-[28px]">
              {titulo}
            </h2>
            {subtitulo && <p className="mt-0.5 text-sm text-suave">{subtitulo}</p>}
          </div>
          {extra}
        </div>
        {href && (
          <Link href={href} className="group flex items-center gap-1 text-sm font-semibold text-marca">
            Ver todo <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
