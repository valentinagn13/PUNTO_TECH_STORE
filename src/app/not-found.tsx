import Link from 'next/link';
import { SearchX } from 'lucide-react';

export default function NoEncontrado() {
  return (
    <div className="contenedor flex flex-col items-center py-24 text-center">
      <span className="font-display text-8xl font-extrabold text-marca">404</span>
      <SearchX className="mt-4 size-10 text-suave" aria-hidden />
      <h1 className="mt-4 font-display text-2xl font-bold">No encontramos esta página</h1>
      <p className="mt-1 max-w-md text-suave">Puede que el producto ya no esté disponible o que el enlace tenga un error.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <Link href="/" className="rounded-full bg-marca px-6 py-3 text-sm font-semibold text-white transition hover:bg-marca-fuerte">
          Ir al inicio
        </Link>
        <Link href="/ofertas" className="rounded-full border border-borde px-6 py-3 text-sm font-semibold transition hover:border-texto">
          Ver ofertas
        </Link>
      </div>
    </div>
  );
}
