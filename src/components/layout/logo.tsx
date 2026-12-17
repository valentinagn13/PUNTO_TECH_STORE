// Logo de Punto Tech: isotipo + texto. Cada pieza tiene variante para modo
// oscuro (generadas por scripts/procesar-logo.mjs).
import Image from 'next/image';
import Link from 'next/link';
import { clsx } from 'clsx';

export function Logo({ className, compacto = false }: { className?: string; compacto?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Punto Tech, ir al inicio"
      className={clsx('group flex shrink-0 items-center gap-2 rounded-lg', className)}
    >
      <span className="relative h-9 w-[45px] transition-transform duration-300 group-hover:-rotate-6">
        <Image src="/marca/isotipo.png" alt="" fill sizes="45px" priority className="object-contain dark:hidden" />
        <Image src="/marca/isotipo-oscuro.png" alt="" fill sizes="45px" priority className="hidden object-contain dark:block" />
      </span>
      {!compacto && (
        <span className="relative hidden h-7 w-[113px] min-[380px]:block">
          <Image src="/marca/wordmark.png" alt="" fill sizes="113px" priority className="object-contain dark:hidden" />
          <Image src="/marca/wordmark-oscuro.png" alt="" fill sizes="113px" priority className="hidden object-contain dark:block" />
        </span>
      )}
    </Link>
  );
}
