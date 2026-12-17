import type { Metadata } from 'next';
import { ListaPedidos } from '@/components/cuenta/lista-pedidos';
import { RequiereSesion } from '@/components/cuenta/requiere-sesion';

export const metadata: Metadata = { title: 'Mis pedidos', robots: { index: false } };

export default function PaginaPedidos() {
  return (
    <div className="contenedor py-6">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Mis pedidos</h1>
      <RequiereSesion>
        <ListaPedidos />
      </RequiereSesion>
    </div>
  );
}
