'use client';
// Confirmar pedido: dirección de envío, forma de pago (en línea con Bold,
// contra entrega o pedido por WhatsApp), cupón, notas y resumen. El pedido se crea desde el carrito
// guardado en la API; la BD valida stock, precios y cupón en una transacción.
// Con pago en línea se va a la página del pedido, que abre la pasarela; con
// WhatsApp, a la página del pedido, que tiene el botón para enviarlo al chat.
import { AnimatePresence, motion } from 'motion/react';
import { Check, CreditCard, HandCoins, LoaderCircle, MapPin, Plus, TicketPercent, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ComponentType } from 'react';
import { IconoWhatsApp } from '@/components/ui/iconos';
import { api, ErrorDeApi, mensajeDeError } from '@/lib/api-cliente';
import { pesos } from '@/lib/formato';
import type { ConfigTienda, CuponAplicado, Direccion, MetodoPago, PedidoDetalle } from '@/lib/tipos';
import { avisar } from '@/stores/avisos';
import { useCarrito } from '@/stores/carrito';
import { FormularioDireccion } from './formulario-direccion';

export function VistaCheckout() {
  const router = useRouter();
  const { resumen, refrescar } = useCarrito();
  const [direcciones, setDirecciones] = useState<Direccion[] | null>(null);
  const [direccionId, setDireccionId] = useState<number | null>(null);
  const [agregando, setAgregando] = useState(false);
  const [codigoCupon, setCodigoCupon] = useState('');
  const [cuponAplicado, setCupon] = useState<CuponAplicado | null>(null);
  const [errorCupon, setErrorCupon] = useState<string | null>(null);
  const [validandoCupon, setValidandoCupon] = useState(false);
  const [notas, setNotas] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Formas de pago que ofrece la tienda (el pago en línea solo si Bold está configurado).
  const [tienda, setTienda] = useState<Pick<ConfigTienda, 'metodosPago' | 'minutosParaPagar'> | null>(null);
  const [metodo, setMetodo] = useState<MetodoPago | null>(null);
  const enLineaDisponible = tienda?.metodosPago.some((m) => m.id === 'bold') ?? false;
  const metodoElegido: MetodoPago = metodo ?? (enLineaDisponible ? 'bold' : 'contra_entrega');

  useEffect(() => {
    void refrescar();
    api<Direccion[]>('/direcciones')
      .then((lista) => {
        setDirecciones(lista);
        setDireccionId(lista.find((d) => d.esPrincipal)?.id ?? lista[0]?.id ?? null);
        if (lista.length === 0) setAgregando(true);
      })
      .catch((err) => setError(mensajeDeError(err)));
    api<ConfigTienda>('/tienda')
      .then(setTienda)
      .catch(() =>
        setTienda({
          metodosPago: [
            { id: 'contra_entrega', nombre: 'Pago contra entrega' },
            { id: 'whatsapp', nombre: 'Pedido por WhatsApp' },
          ],
          minutosParaPagar: 30,
        }),
      );
  }, [refrescar]);

  // El descuento se calculó para un subtotal: si el carrito cambia, el cupón se descarta.
  const cupon = cuponAplicado && cuponAplicado.subtotal === resumen?.subtotal ? cuponAplicado : null;

  const aplicarCupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (codigoCupon.trim().length < 3) return;
    setValidandoCupon(true);
    setErrorCupon(null);
    try {
      setCupon(await api<CuponAplicado>('/carrito/cupon', { metodo: 'POST', cuerpo: { codigo: codigoCupon.trim() } }));
    } catch (err) {
      setErrorCupon(mensajeDeError(err));
    } finally {
      setValidandoCupon(false);
    }
  };

  const confirmar = async () => {
    if (!direccionId) return setError('Elige o agrega una dirección de envío.');
    setEnviando(true);
    setError(null);
    try {
      const pedido = await api<PedidoDetalle>('/pedidos', {
        metodo: 'POST',
        cuerpo: { direccionId, cupon: cupon?.codigo, notas: notas.trim() || undefined, metodoPago: metodoElegido },
      });
      await refrescar(); // el carrito quedó vacío
      if (metodoElegido === 'bold') {
        // La página del pedido abre la pasarela de Bold (?pagar=1).
        router.replace(`/pedidos/${pedido.codigo}?pagar=1`);
      } else if (metodoElegido === 'whatsapp') {
        // Abrir WhatsApp tras una espera lo bloquean algunos navegadores: el
        // envío lo hace el cliente con el botón de la página del pedido.
        router.replace(`/pedidos/${pedido.codigo}?whatsapp=1`);
      } else {
        avisar({ tipo: 'exito', texto: `¡Pedido ${pedido.codigo} creado!` });
        router.replace(`/pedidos/${pedido.codigo}?nuevo=1`);
      }
    } catch (err) {
      setEnviando(false);
      setError(mensajeDeError(err));
      if (err instanceof ErrorDeApi && ['STOCK_INSUFICIENTE', 'CONFLICTO'].includes(err.codigo)) void refrescar();
    }
  };

  if (!resumen || direcciones === null || tienda === null) {
    return (
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]" role="status" aria-label="Cargando">
        <div className="space-y-4">
          <div className="h-48 skeleton rounded-3xl" />
          <div className="h-32 skeleton rounded-3xl" />
        </div>
        <div className="h-96 skeleton rounded-3xl" />
      </div>
    );
  }

  if (resumen.items.length === 0) {
    return (
      <div className="mt-6 rounded-3xl border border-dashed border-borde p-12 text-center">
        <p className="font-semibold">Tu carrito está vacío.</p>
        <Link href="/" className="mt-4 inline-block font-semibold text-marca hover:underline">
          Ir a la tienda
        </Link>
      </div>
    );
  }

  const descuento = cupon?.descuento ?? 0;
  const total = resumen.subtotal - descuento + resumen.costoEnvio;
  const tarjeta = 'rounded-3xl border border-borde bg-tarjeta p-5 sm:p-6';
  const paso = 'flex size-7 items-center justify-center rounded-full bg-marca text-sm font-bold text-white';

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        {/* 1. Dirección */}
        <section className={tarjeta} aria-labelledby="paso-direccion">
          <h2 id="paso-direccion" className="mb-4 flex items-center gap-3 font-display text-lg font-bold">
            <span className={paso}>1</span> ¿Dónde lo recibes?
          </h2>
          {direcciones.length > 0 && (
            <fieldset>
              <legend className="sr-only">Dirección de envío</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {direcciones.map((d) => (
                  <label
                    key={d.id}
                    className={`relative flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition ${
                      direccionId === d.id ? 'border-marca bg-marca-suave/40' : 'border-borde hover:border-suave'
                    }`}
                  >
                    <input type="radio" name="direccion" className="sr-only" checked={direccionId === d.id} onChange={() => setDireccionId(d.id)} />
                    <MapPin className={`mt-0.5 size-5 shrink-0 ${direccionId === d.id ? 'text-marca' : 'text-suave'}`} aria-hidden />
                    <span className="min-w-0 text-sm">
                      <span className="block font-semibold">
                        {d.alias} {d.esPrincipal && <span className="ml-1 text-xs font-medium text-suave">(principal)</span>}
                      </span>
                      <span className="block text-suave">{d.direccion}{d.barrio ? `, ${d.barrio}` : ''}</span>
                      <span className="block text-suave">
                        {d.ciudad}, {d.departamento}
                      </span>
                      <span className="block text-suave">
                        {d.destinatario} · {d.telefono}
                      </span>
                    </span>
                    {direccionId === d.id && (
                      <span className="absolute right-3 top-3 flex size-5 items-center justify-center rounded-full bg-marca text-white">
                        <Check className="size-3.5" aria-hidden />
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <AnimatePresence initial={false}>
            {agregando ? (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className={direcciones.length ? 'mt-5 border-t border-borde pt-5' : ''}>
                  <FormularioDireccion
                    alGuardar={(nueva) => {
                      setDirecciones((l) => [...(l ?? []), nueva]);
                      setDireccionId(nueva.id);
                      setAgregando(false);
                      avisar({ tipo: 'exito', texto: 'Dirección guardada' });
                    }}
                    alCancelar={direcciones.length ? () => setAgregando(false) : undefined}
                  />
                </div>
              </motion.div>
            ) : (
              <button type="button" onClick={() => setAgregando(true)} className="mt-4 flex items-center gap-2 text-sm font-semibold text-marca hover:underline">
                <Plus className="size-4" aria-hidden /> Agregar otra dirección
              </button>
            )}
          </AnimatePresence>
        </section>

        {/* 2. Pago */}
        <section className={tarjeta} aria-labelledby="paso-pago">
          <h2 id="paso-pago" className="mb-4 flex items-center gap-3 font-display text-lg font-bold">
            <span className={paso}>2</span> Forma de pago
          </h2>
          <fieldset>
            <legend className="sr-only">Forma de pago</legend>
            <div className="grid gap-3">
              {(
                [
                  enLineaDisponible && {
                    id: 'bold' as const,
                    icono: CreditCard,
                    titulo: 'Paga en línea',
                    texto: `Tarjeta débito o crédito, PSE, Nequi o Botón Bancolombia. Pago seguro con Bold; reservamos tus productos ${tienda.minutosParaPagar} minutos mientras pagas.`,
                  },
                  {
                    id: 'contra_entrega' as const,
                    icono: HandCoins,
                    titulo: 'Pago contra entrega',
                    texto: 'Pagas en efectivo al recibir tu pedido. Ten el valor exacto si es posible.',
                  },
                  {
                    id: 'whatsapp' as const,
                    icono: IconoWhatsApp,
                    titulo: 'Pedido por WhatsApp',
                    texto: 'Apartamos tus productos y nos envías el pedido por WhatsApp; ahí acordamos el pago (Nequi, transferencia o efectivo) y la entrega.',
                  },
                ].filter((m) => m && tienda.metodosPago.some((t) => t.id === m.id)) as {
                  id: MetodoPago;
                  icono: ComponentType<{ className?: string }>;
                  titulo: string;
                  texto: string;
                }[]
              ).map((m) => {
                const activo = metodoElegido === m.id;
                return (
                  <label
                    key={m.id}
                    className={`relative flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition ${
                      activo ? 'border-marca bg-marca-suave/40' : 'border-borde hover:border-suave'
                    }`}
                  >
                    <input type="radio" name="metodo-pago" className="sr-only" checked={activo} onChange={() => setMetodo(m.id)} />
                    <m.icono className={`size-8 shrink-0 ${activo ? 'text-marca' : 'text-suave'}`} aria-hidden />
                    <span className="pr-6 text-sm">
                      <span className="block font-semibold">{m.titulo}</span>
                      <span className="block text-suave">{m.texto}</span>
                    </span>
                    {activo && (
                      <span className="absolute right-3 top-3 flex size-5 items-center justify-center rounded-full bg-marca text-white">
                        <Check className="size-3.5" aria-hidden />
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </section>

        {/* 3. Notas */}
        <section className={tarjeta} aria-labelledby="paso-notas">
          <h2 id="paso-notas" className="mb-4 flex items-center gap-3 font-display text-lg font-bold">
            <span className={paso}>3</span> Notas para el pedido <span className="text-sm font-normal text-suave">(opcional)</span>
          </h2>
          <label htmlFor="notas" className="sr-only">
            Notas
          </label>
          <textarea
            id="notas"
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Ej.: entregar después de las 2 p. m."
            className="w-full rounded-xl border border-borde bg-fondo px-4 py-3 text-sm outline-none transition focus:border-marca"
          />
        </section>
      </div>

      {/* Resumen */}
      <aside aria-label="Resumen del pedido" className="lg:sticky lg:top-40 lg:self-start">
        <div className="rounded-3xl border border-borde bg-tarjeta p-5 shadow-tarjeta">
          <h2 className="font-display text-lg font-bold">Tu pedido</h2>
          <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {resumen.items.map((l) => (
              <li key={l.productoId} className="flex items-center gap-3 text-sm">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-borde bg-white">
                  <Image src={l.imagen ?? '/img/producto-sin-foto.webp'} alt="" fill sizes="48px" className="object-cover" />
                  <span className="absolute -right-0 -top-0 flex size-5 items-center justify-center rounded-bl-lg bg-texto text-[10px] font-bold text-fondo">{l.cantidad}</span>
                </span>
                <span className="line-clamp-2 flex-1">{l.nombre}</span>
                <span className="font-medium">{pesos(l.subtotal)}</span>
              </li>
            ))}
          </ul>

          {/* Cupón */}
          <div className="mt-5 border-t border-borde pt-4">
            {cupon ? (
              <div className="flex items-center justify-between rounded-xl bg-exito-suave px-3 py-2.5 text-sm text-exito">
                <span className="flex items-center gap-2 font-semibold">
                  <TicketPercent className="size-4" aria-hidden /> {cupon.codigo}
                </span>
                <button type="button" onClick={() => setCupon(null)} className="rounded p-1 hover:bg-black/5" aria-label="Quitar cupón">
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={aplicarCupon} className="flex gap-2">
                <label htmlFor="cupon" className="sr-only">
                  Código de cupón
                </label>
                <input
                  id="cupon"
                  value={codigoCupon}
                  onChange={(e) => setCodigoCupon(e.target.value.toUpperCase())}
                  placeholder="Código de cupón"
                  maxLength={30}
                  className="h-11 min-w-0 flex-1 rounded-xl border border-borde bg-fondo px-3 text-sm uppercase outline-none transition placeholder:normal-case focus:border-marca"
                />
                <button
                  type="submit"
                  disabled={validandoCupon || codigoCupon.trim().length < 3}
                  className="flex h-11 items-center gap-2 rounded-xl border border-texto px-4 text-sm font-semibold transition hover:bg-texto hover:text-fondo disabled:opacity-40"
                >
                  {validandoCupon && <LoaderCircle className="size-4 animate-spin" aria-hidden />} Aplicar
                </button>
              </form>
            )}
            {errorCupon && <p className="mt-2 text-sm text-marca">{errorCupon}</p>}
          </div>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-suave">Subtotal</dt>
              <dd>{pesos(resumen.subtotal)}</dd>
            </div>
            {descuento > 0 && (
              <div className="flex justify-between text-exito">
                <dt>Cupón</dt>
                <dd>-{pesos(descuento)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-suave">Envío</dt>
              <dd>{pesos(resumen.costoEnvio)}</dd>
            </div>
            <div className="flex justify-between border-t border-borde pt-3 text-base font-bold">
              <dt>Total a pagar</dt>
              <dd className="font-display text-xl">{pesos(total)}</dd>
            </div>
          </dl>

          {!resumen.puedeComprar && (
            <p className="mt-3 rounded-xl bg-aviso-suave p-3 text-sm text-aviso">
              Hay productos sin stock suficiente.{' '}
              <Link href="/carrito" className="font-semibold underline">
                Revisa tu carrito
              </Link>
            </p>
          )}
          {error && (
            <p role="alert" className="mt-3 rounded-xl bg-marca-suave p-3 text-sm font-medium text-marca">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={confirmar}
            disabled={enviando || !direccionId || !resumen.puedeComprar}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-marca font-semibold text-white transition hover:bg-marca-fuerte active:scale-[0.98] disabled:opacity-50"
          >
            {enviando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
            {metodoElegido === 'bold' ? `Pagar ${pesos(total)}` : metodoElegido === 'whatsapp' ? 'Crear pedido y enviarlo' : 'Confirmar pedido'}
          </button>
          <p className="mt-2 text-center text-xs text-suave">
            {metodoElegido === 'bold'
              ? 'Te llevaremos al pago seguro con Bold.'
              : metodoElegido === 'whatsapp'
                ? 'Después lo envías por WhatsApp con un clic.'
                : `Pagas ${pesos(total)} en efectivo al recibir.`}
          </p>
        </div>
      </aside>
    </div>
  );
}
