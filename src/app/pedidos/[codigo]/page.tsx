import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { DetallePedido } from '@/components/cuenta/detalle-pedido';
import { RequiereSesion } from '@/components/cuenta/requiere-sesion';

export const metadata: Metadata = { title: 'Detalle del pedido', robots: { index: false } };

export default function PaginaPedido({ params }: PageProps<'/pedidos/[codigo]'>) {
  return (
    <div className="contenedor py-6">
      <Link href="/pedidos" className="text-sm font-medium text-suave transition hover:text-marca">
        ← Mis pedidos
      </Link>
      {/* El código llega en la URL (dato de la petición): va dentro de Suspense. */}
      <Suspense fallback={<div className="mt-6 h-96 skeleton rounded-3xl" />}>
        <RequiereSesion>
          <DetallePedido params={params} />
        </RequiereSesion>
      </Suspense>
    </div>
  );
}
