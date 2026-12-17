'use client';
// Caja de compra de la ficha: cantidad, agregar al carrito, comprar ya y
// preguntar por WhatsApp.
import { Minus, Plus, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { IconoWhatsApp } from '@/components/ui/iconos';
import { SITIO } from '@/lib/formato';
import { enlaceWhatsApp, mensajeProducto } from '@/lib/whatsapp';
import { avisar } from '@/stores/avisos';
import { useCarrito } from '@/stores/carrito';
import { BotonAgregar } from './boton-agregar';

interface Props {
  productoId: number;
  slug: string;
  nombre: string;
  precio: number;
  stock: number;
}

export function CajaCompra({ productoId, slug, nombre, precio, stock }: Props) {
  const router = useRouter();
  const agregar = useCarrito((s) => s.agregar);
  const [cantidad, setCantidad] = useState(1);
  const [comprando, setComprando] = useState(false);
  const agotado = stock === 0;
  const maximo = Math.min(stock, 10);

  const comprarYa = async () => {
    setComprando(true);
    const r = await agregar(productoId, cantidad);
    if (r.ok) router.push('/carrito');
    else {
      setComprando(false);
      avisar({ tipo: 'error', texto: r.mensaje });
    }
  };

  const botonCantidad =
    'flex size-11 items-center justify-center rounded-xl transition hover:bg-superficie active:scale-90 disabled:opacity-30 disabled:active:scale-100';

  return (
    <div className="space-y-3">
      {!agotado && (
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium" id="etiqueta-cantidad">
            Cantidad
          </span>
          <div className="flex items-center rounded-2xl border border-borde" role="group" aria-labelledby="etiqueta-cantidad">
            <button type="button" className={botonCantidad} onClick={() => setCantidad((c) => c - 1)} disabled={cantidad <= 1} aria-label="Quitar una unidad">
              <Minus className="size-4" />
            </button>
            <output className="w-8 text-center font-semibold tabular-nums" aria-live="polite">
              {cantidad}
            </output>
            <button type="button" className={botonCantidad} onClick={() => setCantidad((c) => c + 1)} disabled={cantidad >= maximo} aria-label="Agregar una unidad">
              <Plus className="size-4" />
            </button>
          </div>
          <span className="text-xs text-suave">{stock > 10 ? '+10 disponibles' : `${stock} disponibles`}</span>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={comprarYa}
          disabled={agotado || comprando}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-texto font-semibold text-fondo transition hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Zap className="size-4" aria-hidden /> {comprando ? 'Un momento…' : 'Comprar ahora'}
        </button>
        <BotonAgregar productoId={productoId} nombre={nombre} agotado={agotado} cantidad={cantidad} />
      </div>

      <a
        href={enlaceWhatsApp(mensajeProducto(nombre, precio, `${SITIO}/producto/${slug}`))}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#25D366] font-semibold text-[#1a9e4b] transition hover:bg-[#25D366]/10 dark:text-[#25D366]"
      >
        <IconoWhatsApp className="size-5" /> {agotado ? 'Avísame cuando llegue' : 'Pregunta por WhatsApp'}
      </a>
    </div>
  );
}
