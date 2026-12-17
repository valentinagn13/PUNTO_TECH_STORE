'use client';
// Productos guardados como favoritos.
import { Heart } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { TarjetaProducto, TarjetaProductoSkeleton } from '@/components/producto/tarjeta-producto';
import { useFavoritos } from '@/stores/favoritos';

export function ListaFavoritos() {
  const { lista, cargar } = useFavoritos();
  useEffect(() => {
    void cargar();
  }, [cargar]);

  if (lista === null) {
    return (
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <TarjetaProductoSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (lista.length === 0) {
    return (
      <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-borde px-6 py-16 text-center">
        <Heart className="size-12 text-marca" aria-hidden />
        <p className="mt-4 font-semibold">Aún no tienes favoritos</p>
        <p className="text-sm text-suave">Toca el corazón de un producto para guardarlo aquí.</p>
        <Link href="/" className="mt-5 rounded-full bg-marca px-6 py-3 text-sm font-semibold text-white transition hover:bg-marca-fuerte">
          Explorar productos
        </Link>
      </div>
    );
  }
  return (
    <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
      {lista.map((p) => (
        <li key={p.id} className="animate-aparecer">
          <TarjetaProducto p={p} />
        </li>
      ))}
    </ul>
  );
}
