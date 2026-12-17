import type { Metadata } from 'next';
import Link from 'next/link';
import { VistaCheckout } from '@/components/carrito/vista-checkout';
import { RequiereSesion } from '@/components/cuenta/requiere-sesion';

export const metadata: Metadata = { title: 'Confirmar pedido', robots: { index: false } };

export default function PaginaCheckout() {
  return (
    <div className="contenedor py-6">
      <Link href="/carrito" className="text-sm font-medium text-suave transition hover:text-marca">
        ← Volver al carrito
      </Link>
      <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Confirmar pedido</h1>
      <RequiereSesion>
        <VistaCheckout />
      </RequiereSesion>
    </div>
  );
}
