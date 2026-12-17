import type { Metadata } from 'next';
import { VistaCarrito } from '@/components/carrito/vista-carrito';

export const metadata: Metadata = {
  title: 'Carrito de compras',
  robots: { index: false },
};

export default function PaginaCarrito() {
  return (
    <div className="contenedor py-6">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Tu carrito</h1>
      <VistaCarrito />
    </div>
  );
}
