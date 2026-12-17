'use client';
// Página de error: se muestra si algo falla al cargar (ej. la API no responde).
import { RotateCcw, ServerCrash } from 'lucide-react';
import Link from 'next/link';

export default function PaginaError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="contenedor flex flex-col items-center py-24 text-center">
      <ServerCrash className="size-14 text-marca" aria-hidden />
      <h1 className="mt-4 font-display text-2xl font-bold">Algo salió mal</h1>
      <p className="mt-1 max-w-md text-suave">No pudimos cargar esta página. Revisa tu conexión e intenta de nuevo.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={reset} className="flex items-center gap-2 rounded-full bg-marca px-6 py-3 text-sm font-semibold text-white transition hover:bg-marca-fuerte">
          <RotateCcw className="size-4" aria-hidden /> Reintentar
        </button>
        <Link href="/" className="rounded-full border border-borde px-6 py-3 text-sm font-semibold transition hover:border-texto">
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
