'use client';
// Carrito: cambiar cantidades, quitar productos y ver el total. Dos formas de
// comprar: "Hacer pedido" (requiere sesión; pago contra entrega) o "Pedir por
// WhatsApp" con el detalle del pedido ya escrito.
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, ArrowRight, HandCoins, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { IconoWhatsApp } from '@/components/ui/iconos';
import { pesos, SITIO } from '@/lib/formato';
import type { LineaCarrito } from '@/lib/tipos';
import { enlaceWhatsApp, mensajePedido } from '@/lib/whatsapp';
import { avisar } from '@/stores/avisos';
import { useCarrito } from '@/stores/carrito';
import { useSesion } from '@/stores/sesion';

export function VistaCarrito() {
  const router = useRouter();
  const { resumen, cargando, refrescar, vaciar, locales } = useCarrito();
  const sesion = useSesion((s) => s.estado);
  const [listo, setListo] = useState(false);

  // Con sesión el carrito vive en la API: se espera a saber si hay sesión.
  useEffect(() => {
    if (sesion === 'cargando') return;
    void refrescar().then(() => setListo(true));
  }, [sesion, refrescar]);

  if (!listo && (!resumen || cargando)) return <CarritoSkeleton />;

  const items = resumen?.items ?? [];
  if (items.length === 0 && locales.length === 0) return <CarritoVacio />;

  const hacerPedido = () => {
    if (!resumen?.puedeComprar) {
      avisar({ tipo: 'error', texto: 'Revisa los productos marcados antes de continuar.' });
      return;
    }
    router.push(sesion === 'autenticado' ? '/checkout' : '/ingresar?volver=/checkout');
  };

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
      <section aria-label="Productos en el carrito">
        <div className="mb-3 flex items-center justify-between text-sm">
          <p className="text-suave">
            {resumen?.unidades ?? 0} {resumen?.unidades === 1 ? 'producto' : 'productos'}
          </p>
          <button
            type="button"
            onClick={async () => {
              if (confirm('¿Quieres vaciar el carrito?')) await vaciar();
            }}
            className="font-medium text-suave transition hover:text-marca"
          >
            Vaciar carrito
          </button>
        </div>
        <ul className="divide-y divide-borde rounded-3xl border border-borde bg-tarjeta">
          <AnimatePresence initial={false}>
            {items.map((l) => (
              <motion.li
                key={l.productoId}
                layout
                exit={{ opacity: 0, height: 0, transition: { duration: 0.25 } }}
                className="overflow-hidden"
              >
                <Linea l={l} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <Link href="/" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-marca hover:underline">
          ← Seguir comprando
        </Link>
      </section>

      {resumen && (
        <aside aria-label="Resumen de compra" className="lg:sticky lg:top-40 lg:self-start">
          <div className="rounded-3xl border border-borde bg-tarjeta p-5 shadow-tarjeta">
            <h2 className="font-display text-lg font-bold">Resumen</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-suave">Productos ({resumen.unidades})</dt>
                <dd>{pesos(resumen.subtotal + resumen.ahorro)}</dd>
              </div>
              {resumen.ahorro > 0 && (
                <div className="flex justify-between text-exito">
                  <dt>Descuentos</dt>
                  <dd>-{pesos(resumen.ahorro)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-suave">Envío</dt>
                <dd>{resumen.subtotal > 0 ? pesos(resumen.costoEnvio) : '—'}</dd>
              </div>
              <div className="flex justify-between border-t border-borde pt-3 text-base font-bold">
                <dt>Total</dt>
                <dd>
                  <motion.span key={resumen.total} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="font-display text-xl">
                    {pesos(resumen.total)}
                  </motion.span>
                </dd>
              </div>
            </dl>
            <p className="mt-1 text-xs text-suave">¿Tienes un cupón? Lo aplicas al confirmar el pedido.</p>

            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={hacerPedido}
                disabled={resumen.subtotal === 0}
                className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-marca font-semibold text-white transition hover:bg-marca-fuerte active:scale-[0.98] disabled:opacity-50"
              >
                Hacer pedido
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </button>
              <a
                href={enlaceWhatsApp(mensajePedido(resumen, SITIO))}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={resumen.subtotal === 0}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] font-semibold text-white transition hover:brightness-95 active:scale-[0.98] aria-disabled:pointer-events-none aria-disabled:opacity-50"
              >
                <IconoWhatsApp className="size-5" /> Pedir por WhatsApp
              </a>
            </div>
            <p className="mt-3 text-center text-xs text-suave">
              {sesion !== 'autenticado' ? 'Para “Hacer pedido” te pediremos iniciar sesión. ' : ''}
              “Pedir por WhatsApp” no necesita cuenta: nos escribes el pedido y lo coordinamos en el chat.
            </p>

            <ul className="mt-5 space-y-2 border-t border-borde pt-4 text-xs text-suave">
              <li className="flex items-center gap-2">
                <HandCoins className="size-4 text-marca" aria-hidden /> Pagas en efectivo cuando recibes
              </li>
              <li className="flex items-center gap-2">
                <Truck className="size-4 text-marca" aria-hidden /> Envío a toda Colombia por {pesos(resumen.costoEnvio)}
              </li>
            </ul>
          </div>
        </aside>
      )}
    </div>
  );
}

function Linea({ l }: { l: LineaCarrito }) {
  const { fijarCantidad, quitar } = useCarrito();
  const [ocupado, setOcupado] = useState(false);

  const cambiar = async (cantidad: number) => {
    setOcupado(true);
    const r = cantidad === 0 ? await quitar(l.productoId) : await fijarCantidad(l.productoId, cantidad);
    setOcupado(false);
    if (!r.ok) avisar({ tipo: 'error', texto: r.mensaje });
    else if (r.mensaje) avisar({ tipo: 'info', texto: r.mensaje });
  };

  const disponible = l.problema === null || (l.stock > 0 && l.cantidad > l.stock);
  const boton = 'flex size-9 items-center justify-center rounded-lg transition hover:bg-superficie active:scale-90 disabled:opacity-30';

  return (
    <div className={`flex gap-4 p-4 transition-opacity sm:p-5 ${ocupado ? 'opacity-60' : ''}`}>
      <Link href={l.slug ? `/producto/${l.slug}` : '#'} className="relative size-20 shrink-0 overflow-hidden rounded-2xl border border-borde bg-white sm:size-24">
        <Image src={l.imagen ?? '/img/producto-sin-foto.webp'} alt={l.nombre ?? 'Producto'} fill sizes="96px" className="object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-suave">{l.marca}</p>
          {l.slug ? (
            <Link href={`/producto/${l.slug}`} className="line-clamp-2 font-medium hover:text-marca">
              {l.nombre}
            </Link>
          ) : (
            <p className="line-clamp-2 font-medium">{l.nombre ?? 'Producto no disponible'}</p>
          )}
          {l.precioUnitario !== null && (
            <p className="mt-1 text-sm">
              {pesos(l.precioUnitario)}
              {l.precioOriginal !== null && l.precioOriginal > l.precioUnitario && (
                <span className="ml-2 text-xs text-suave line-through">{pesos(l.precioOriginal)}</span>
              )}
            </p>
          )}
          {l.problema && (
            <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-aviso">
              <AlertTriangle className="size-4 shrink-0" aria-hidden /> {l.problema}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
          {disponible ? (
            <div className="flex items-center rounded-xl border border-borde" role="group" aria-label={`Cantidad de ${l.nombre}`}>
              <button type="button" className={boton} onClick={() => cambiar(l.cantidad - 1)} disabled={ocupado || l.cantidad <= 1} aria-label="Quitar una unidad">
                <Minus className="size-4" />
              </button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                {l.cantidad}
              </span>
              <button
                type="button"
                className={boton}
                onClick={() => cambiar(l.cantidad + 1)}
                disabled={ocupado || l.cantidad >= Math.min(l.stock, 99)}
                aria-label="Agregar una unidad"
              >
                <Plus className="size-4" />
              </button>
            </div>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-3">
            <span className="font-display font-bold">{pesos(l.subtotal)}</span>
            <button
              type="button"
              onClick={() => cambiar(0)}
              disabled={ocupado}
              className="rounded-lg p-2 text-suave transition hover:bg-marca-suave hover:text-marca"
              aria-label={`Quitar ${l.nombre ?? 'producto'} del carrito`}
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CarritoVacio() {
  return (
    <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-borde px-6 py-20 text-center">
      <motion.span
        initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 16 }}
        className="flex size-20 items-center justify-center rounded-full bg-marca-suave text-marca"
      >
        <ShoppingBag className="size-10" aria-hidden />
      </motion.span>
      <h2 className="mt-5 font-display text-xl font-bold">Tu carrito está vacío</h2>
      <p className="mt-1 text-sm text-suave">Descubre nuestras ofertas y encuentra tu próximo equipo.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/ofertas" className="rounded-full bg-marca px-6 py-3 text-sm font-semibold text-white transition hover:bg-marca-fuerte">
          Ver ofertas
        </Link>
        <Link href="/buscar?orden=popularidad" className="rounded-full border border-borde px-6 py-3 text-sm font-semibold transition hover:border-texto">
          Más vendidos
        </Link>
      </div>
    </div>
  );
}

function CarritoSkeleton() {
  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]" role="status" aria-label="Cargando carrito">
      <div className="space-y-px overflow-hidden rounded-3xl border border-borde">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex gap-4 p-5">
            <div className="size-24 skeleton rounded-2xl" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-20 skeleton" />
              <div className="h-4 w-3/4 skeleton" />
              <div className="h-4 w-24 skeleton" />
            </div>
          </div>
        ))}
      </div>
      <div className="h-80 skeleton rounded-3xl" />
    </div>
  );
}
