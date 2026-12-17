import type { Metadata } from 'next';
import { ListaFavoritos } from '@/components/cuenta/lista-favoritos';
import { RequiereSesion } from '@/components/cuenta/requiere-sesion';

export const metadata: Metadata = { title: 'Mis favoritos', robots: { index: false } };

export default function PaginaFavoritos() {
  return (
    <div className="contenedor py-6">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Mis favoritos</h1>
      <RequiereSesion>
        <ListaFavoritos />
      </RequiereSesion>
    </div>
  );
}
