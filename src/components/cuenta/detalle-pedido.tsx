'use client';
// Detalle de un pedido: estado con línea de tiempo, productos, envío, totales
// pago en línea (Bold), envío del pedido por WhatsApp y cancelación (solo
// mientras está pendiente o sin pagar).
import { motion } from 'motion/react';
import { CircleCheck, CreditCard, HandCoins, Send, LoaderCircle, MapPin, PartyPopper, PenLine } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { use, useEffect, useState } from 'react';
import { IconoWhatsApp } from '@/components/ui/iconos';
import { api, mensajeDeError } from '@/lib/api-cliente';
import { formatoFecha, formatoFechaHora, pesos } from '@/lib/formato';
import type { EstadoPedido, PedidoDetalle } from '@/lib/tipos';
import { enlaceWhatsApp, mensajePedidoRegistrado } from '@/lib/whatsapp';
import { avisar } from '@/stores/avisos';
import { EtiquetaEstado } from './estado-pedido';
import { PagoEnLinea } from './pago-en-linea';

const PASOS: { estado: EstadoPedido; texto: string }[] = [
  { estado: 'pendiente', texto: 'Recibido por la tienda' },
  { estado: 'confirmado', texto: 'Confirmado' },
  { estado: 'en_camino', texto: 'En camino' },
  { estado: 'recibido', texto: 'Entregado' },
];

export function DetallePedido({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = use(params);
  const busqueda = useSearchParams();
  const esNuevo = busqueda.get('nuevo') === '1';
  const recienCreadoWhatsApp = busqueda.get('whatsapp') === '1';
  const [pedido, setPedido] = useState<PedidoDetalle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cancelando, setCancelando] = useState(false);

  useEffect(() => {
    api<PedidoDetalle>(`/pedidos/${encodeURIComponent(codigo)}`)
      .then(setPedido)
      .catch((err) => setError(mensajeDeError(err)));
  }, [codigo]);

  const cancelar = async () => {
    if (!pedido || !confirm(`¿Seguro que quieres cancelar el pedido ${pedido.codigo}?`)) return;
    setCancelando(true);
    try {
      setPedido(await api<PedidoDetalle>(`/pedidos/${pedido.codigo}/cancelar`, { metodo: 'POST', cuerpo: {} }));
      avisar({ tipo: 'info', texto: 'Tu pedido fue cancelado.' });
    } catch (err) {
      avisar({ tipo: 'error', texto: mensajeDeError(err) });
    } finally {
      setCancelando(false);
    }
  };

  if (error) {
    return (
      <div className="mt-6 rounded-3xl border border-dashed border-borde p-12 text-center">
        <p className="font-semibold">{error}</p>
        <Link href="/pedidos" className="mt-4 inline-block font-semibold text-marca hover:underline">
          Ver mis pedidos
        </Link>
      </div>
    );
  }
  if (!pedido) {
    return (
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]" role="status" aria-label="Cargando pedido">
        <div className="h-96 skeleton rounded-3xl" />
        <div className="h-72 skeleton rounded-3xl" />
      </div>
    );
  }

  const indice = PASOS.findIndex((p) => p.estado === pedido.estado);
  const fechaDe = (e: EstadoPedido) => pedido.historial.findLast((h) => h.estado === e)?.fecha;
  const tarjeta = 'rounded-3xl border border-borde bg-tarjeta p-5 sm:p-6';

  const enLinea = pedido.metodoPago === 'bold';
  const porWhatsApp = pedido.metodoPago === 'whatsapp';
  const textoPago = porWhatsApp
    ? pedido.pago?.estado === 'aprobado'
      ? 'Pagado (acordado por WhatsApp)'
      : 'Pago a acordar por WhatsApp'
    : enLinea
    ? pedido.pago?.estado === 'aprobado'
      ? 'Pagado en línea con Bold'
      : pedido.estado === 'esperando_pago'
        ? 'Pago en línea pendiente'
        : 'Pago en línea no completado'
    : pedido.pago?.estado === 'aprobado'
      ? 'Pagado contra entrega'
      : 'Pago contra entrega al recibir';

  return (
    <div className="mt-4">
      {enLinea && <PagoEnLinea pedido={pedido} alActualizar={setPedido} />}

      {porWhatsApp && pedido.estado === 'pendiente' && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="mb-6 flex flex-col gap-4 rounded-3xl bg-black p-6 text-white sm:flex-row sm:items-center"
        >
          <IconoWhatsApp className="size-10 shrink-0 text-[#25D366]" />
          <div className="flex-1">
            <p className="font-display text-xl font-bold">
              {recienCreadoWhatsApp ? `¡Pedido ${pedido.codigo} apartado! Falta un paso` : 'Envíanos tu pedido por WhatsApp'}
            </p>
            <p className="mt-1 text-sm text-white/75">
              Tus productos quedaron reservados. Envíanos el pedido por WhatsApp (el mensaje ya va escrito) y te respondemos con las
              opciones para pagar {pesos(pedido.total)}: Nequi, transferencia o efectivo al recibir.
            </p>
          </div>
          <a
            href={enlaceWhatsApp(mensajePedidoRegistrado(pedido))}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 font-semibold text-white transition hover:brightness-95 active:scale-[0.98]"
          >
            <Send className="size-4" aria-hidden /> Enviar por WhatsApp
          </a>
        </motion.div>
      )}

      {esNuevo && pedido.estado === 'pendiente' && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="mb-6 flex items-start gap-4 rounded-3xl bg-black p-6 text-white"
        >
          <motion.span initial={{ rotate: -20, scale: 0.5 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 10, delay: 0.2 }}>
            <PartyPopper className="size-10 text-marca" aria-hidden />
          </motion.span>
          <div>
            <p className="font-display text-xl font-bold">¡Gracias por tu compra!</p>
            <p className="mt-1 text-sm text-white/75">
              Recibimos tu pedido <strong className="text-white">{pedido.codigo}</strong>. Te contactaremos al {pedido.envio.telefono} para
              confirmarlo. Pagas {pesos(pedido.total)} cuando lo recibas.
            </p>
          </div>
        </motion.div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Pedido {pedido.codigo}</h1>
        <EtiquetaEstado estado={pedido.estado} texto={pedido.estadoEtiqueta} />
      </div>
      <p className="mt-1 text-sm text-suave">Hecho el {formatoFecha(pedido.fecha)}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* Línea de tiempo */}
          <section className={tarjeta} aria-labelledby="seguimiento">
            <h2 id="seguimiento" className="mb-5 font-display text-lg font-bold">
              Seguimiento
            </h2>
            {pedido.estado === 'cancelado' ? (
              <p className="rounded-2xl bg-superficie p-4 text-sm">
                Este pedido fue cancelado
                {fechaDe('cancelado') ? ` el ${formatoFechaHora(fechaDe('cancelado')!)}` : ''}.
                {pedido.historial.findLast((h) => h.estado === 'cancelado')?.nota && (
                  <span className="mt-1 block text-suave">{pedido.historial.findLast((h) => h.estado === 'cancelado')!.nota}</span>
                )}
              </p>
            ) : (
              <ol className="relative grid gap-6 sm:grid-cols-4 sm:gap-2">
                {PASOS.map((p, i) => {
                  const hecho = i <= indice;
                  const fecha = fechaDe(p.estado);
                  return (
                    <li key={p.estado} className="relative flex gap-3 sm:flex-col sm:items-center sm:text-center">
                      {i < PASOS.length - 1 && (
                        <span className="absolute left-[15px] top-8 h-[calc(100%-8px)] w-0.5 bg-borde sm:left-[calc(50%+18px)] sm:top-[15px] sm:h-0.5 sm:w-[calc(100%-36px)]" aria-hidden>
                          <motion.span
                            className="block size-full origin-top bg-marca sm:origin-left"
                            initial={{ scale: 0 }}
                            animate={{ scale: i < indice ? 1 : 0 }}
                            transition={{ delay: 0.2 + i * 0.25, duration: 0.4 }}
                          />
                        </span>
                      )}
                      <motion.span
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: i * 0.2 }}
                        className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ${
                          hecho ? 'bg-marca text-white' : 'border-2 border-borde bg-tarjeta text-suave'
                        }`}
                      >
                        {hecho ? <CircleCheck className="size-5" aria-hidden /> : <span className="text-xs font-bold">{i + 1}</span>}
                      </motion.span>
                      <span>
                        <span className={`block text-sm font-semibold ${hecho ? '' : 'text-suave'}`}>{p.texto}</span>
                        {fecha && <span className="block text-xs text-suave">{formatoFechaHora(fecha)}</span>}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* Productos */}
          <section className={tarjeta} aria-labelledby="productos-pedido">
            <h2 id="productos-pedido" className="mb-4 font-display text-lg font-bold">
              Productos
            </h2>
            <ul className="divide-y divide-borde">
              {pedido.items.map((i) => (
                <li key={i.productoId} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-2xl border border-borde bg-white">
                    <Image src={i.imagen ?? '/img/producto-sin-foto.webp'} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                  <div className="min-w-0 flex-1 text-sm">
                    {i.slug ? (
                      <Link href={`/producto/${i.slug}`} className="line-clamp-2 font-medium hover:text-marca">
                        {i.nombre}
                      </Link>
                    ) : (
                      <p className="line-clamp-2 font-medium">{i.nombre}</p>
                    )}
                    <p className="text-suave">
                      {i.cantidad} × {pesos(i.precioUnitario)}
                    </p>
                    {i.puedeResenar && (
                      <Link href={`/producto/${i.slug}#resenas`} className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-marca hover:underline">
                        <PenLine className="size-3.5" aria-hidden /> Opinar sobre este producto
                      </Link>
                    )}
                  </div>
                  <span className="text-sm font-semibold">{pesos(i.subtotal)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          <section className={tarjeta} aria-labelledby="totales">
            <h2 id="totales" className="mb-4 font-display text-lg font-bold">
              Resumen
            </h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-suave">Subtotal</dt>
                <dd>{pesos(pedido.subtotal)}</dd>
              </div>
              {pedido.descuento > 0 && (
                <div className="flex justify-between text-exito">
                  <dt>Descuento</dt>
                  <dd>-{pesos(pedido.descuento)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-suave">Envío</dt>
                <dd>{pesos(pedido.costoEnvio)}</dd>
              </div>
              <div className="flex justify-between border-t border-borde pt-3 text-base font-bold">
                <dt>Total</dt>
                <dd className="font-display text-xl">{pesos(pedido.total)}</dd>
              </div>
            </dl>
            <p className="mt-4 flex items-center gap-2 rounded-2xl bg-superficie p-3 text-sm">
              {porWhatsApp ? (
                <IconoWhatsApp className="size-5 shrink-0 text-[#1a9e4b] dark:text-[#25D366]" />
              ) : enLinea ? (
                <CreditCard className="size-5 shrink-0 text-marca" aria-hidden />
              ) : (
                <HandCoins className="size-5 shrink-0 text-marca" aria-hidden />
              )}
              {textoPago}
            </p>
          </section>

          <section className={tarjeta} aria-labelledby="envio">
            <h2 id="envio" className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
              <MapPin className="size-5 text-marca" aria-hidden /> Envío
            </h2>
            <address className="space-y-0.5 text-sm not-italic text-suave">
              <span className="block font-semibold text-texto">{pedido.envio.destinatario}</span>
              <span className="block">
                {pedido.envio.direccion}
                {pedido.envio.barrio ? `, ${pedido.envio.barrio}` : ''}
              </span>
              <span className="block">
                {pedido.envio.ciudad}, {pedido.envio.departamento}
              </span>
              <span className="block">Cel. {pedido.envio.telefono}</span>
              {pedido.envio.indicaciones && <span className="block">“{pedido.envio.indicaciones}”</span>}
            </address>
            {pedido.notas && <p className="mt-3 border-t border-borde pt-3 text-sm text-suave">Notas: {pedido.notas}</p>}
          </section>

          <div className="space-y-2">
            <a
              href={enlaceWhatsApp(`¡Hola, Punto Tech! 👋 Tengo una pregunta sobre mi pedido ${pedido.codigo}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#25D366] text-sm font-semibold text-[#1a9e4b] transition hover:bg-[#25D366]/10 dark:text-[#25D366]"
            >
              <IconoWhatsApp className="size-5" /> Ayuda con este pedido
            </a>
            {pedido.puedeCancelar && (
              <button
                type="button"
                onClick={cancelar}
                disabled={cancelando}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-marca transition hover:bg-marca-suave disabled:opacity-50"
              >
                {cancelando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
                Cancelar pedido
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
