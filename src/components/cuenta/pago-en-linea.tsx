'use client';
// Pago en línea con Bold desde la página del pedido.
//  - Mientras el pedido espera el pago: tiempo restante de la reserva y botón
//    que abre la pasarela de Bold en una ventana sobre la tienda (embebida).
//  - Mientras la pasarela está abierta, vigila el pago en segundo plano (en
//    local Bold no acepta URL de regreso, así que esta es la única señal).
//  - Al volver de Bold (?bold-order-id=…&bold-tx-status=…): pregunta a la API
//    hasta que el pago se confirme. El estado de la URL NO se toma como
//    definitivo (lo dice Bold): manda lo que confirme el servidor.
import { motion } from 'motion/react';
import { CircleAlert, CreditCard, LoaderCircle, PartyPopper, ShieldCheck, Timer } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ErrorDeApi } from '@/lib/api-cliente';
import { pesos } from '@/lib/formato';
import type { EstadoPagoPedido, IntentoPagoBold, PedidoDetalle } from '@/lib/tipos';
import { avisar } from '@/stores/avisos';

interface InstanciaBold {
  open(): void;
}
declare global {
  interface Window {
    BoldCheckout?: new (config: Record<string, string>) => InstanciaBold;
  }
}

// ---------------------------------------------------- script de Bold (una vez)
let cargaScript: Promise<void> | null = null;

function cargarBold(src: string): Promise<void> {
  if (window.BoldCheckout) return Promise.resolve();
  cargaScript ??= new Promise<void>((resolver, rechazar) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => {
      // La librería registra BoldCheckout al cargar; se espera un instante por si tarda.
      const inicio = Date.now();
      const revisar = () => {
        if (window.BoldCheckout) return resolver();
        if (Date.now() - inicio > 5000) return rechazar(new Error('Bold no cargó'));
        setTimeout(revisar, 100);
      };
      revisar();
    };
    script.onerror = () => rechazar(new Error('Bold no cargó'));
    document.head.appendChild(script);
  }).catch((err) => {
    cargaScript = null; // permitir reintentar
    throw err;
  });
  return cargaScript;
}

// ------------------------------------------------------------- tiempo restante
function useRestante(hasta: string | null | undefined) {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    if (!hasta) return;
    const fin = new Date(hasta).getTime();
    const tic = () => setMs(Math.max(0, fin - Date.now()));
    tic();
    const t = setInterval(tic, 1000);
    return () => clearInterval(t);
  }, [hasta]);
  return ms;
}

const mmss = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

type Fase = 'esperando' | 'abriendo' | 'verificando' | 'rechazado' | 'aprobado';
const RECHAZOS = new Set(['REJECTED', 'FAILED', 'VOIDED']);
// Al volver de Bold se verifica a la vista (≈ 3 min). Con la pasarela abierta
// se vigila en silencio mientras dure la reserva (≈ 40 min).
const VIGILANCIA = {
  visible: { cada: 4000, intentos: 45 },
  silenciosa: { cada: 5000, intentos: 480 },
} as const;

export function PagoEnLinea({ pedido, alActualizar }: { pedido: PedidoDetalle; alActualizar: (p: PedidoDetalle) => void }) {
  const router = useRouter();
  const ruta = usePathname();
  const params = useSearchParams();
  const volvioDeBold = params.has('bold-order-id');
  const estadoUrl = params.get('bold-tx-status');
  const pedirAbrir = params.get('pagar') === '1';

  const esperandoPago = pedido.estado === 'esperando_pago';
  const [fase, setFase] = useState<Fase>(() =>
    !volvioDeBold ? 'esperando' : estadoUrl === 'rejected' || estadoUrl === 'failed' ? 'rechazado' : 'verificando',
  );
  const [error, setError] = useState<string | null>(null);
  const [vigilancia, setVigilancia] = useState<keyof typeof VIGILANCIA | null>(volvioDeBold ? 'visible' : null);
  const restante = useRestante(esperandoPago ? pedido.pago?.expiraEn : null);
  const abiertoAuto = useRef(false);

  const recargarPedido = useCallback(async () => {
    alActualizar(await api<PedidoDetalle>(`/pedidos/${pedido.codigo}`));
  }, [alActualizar, pedido.codigo]);

  // Quita los parámetros de Bold de la URL (para que recargar no repita nada).
  const limpiarUrl = useCallback(() => router.replace(ruta, { scroll: false }), [router, ruta]);

  const abrirPasarela = useCallback(async () => {
    setFase('abriendo');
    setError(null);
    try {
      const d = await api<IntentoPagoBold>(`/pedidos/${pedido.codigo}/pago-bold`, { metodo: 'POST' });
      await cargarBold(d.script);
      const checkout = new window.BoldCheckout!({
        orderId: d.orderId,
        currency: d.currency,
        amount: String(d.amount),
        apiKey: d.apiKey,
        integritySignature: d.integritySignature,
        description: d.description,
        renderMode: 'embedded',
        customerData: JSON.stringify(d.customerData),
        ...(d.redirectionUrl ? { redirectionUrl: d.redirectionUrl } : {}),
      });
      checkout.open();
      setFase('esperando');
      setVigilancia((v) => v ?? 'silenciosa');
    } catch (err) {
      setFase('esperando');
      if (err instanceof ErrorDeApi && ['YA_PAGADO', 'PEDIDO_CANCELADO', 'PAGO_VENCIDO'].includes(err.codigo)) {
        await recargarPedido().catch(() => {});
      }
      setError(err instanceof ErrorDeApi ? err.message : 'No pudimos abrir la pasarela de pagos. Revisa tu conexión e intenta de nuevo.');
    }
  }, [pedido.codigo, recargarPedido]);

  // Recién creado desde el checkout (?pagar=1): abrir la pasarela de una vez.
  useEffect(() => {
    if (!pedirAbrir || abiertoAuto.current || !esperandoPago) return;
    abiertoAuto.current = true;
    limpiarUrl();
    void abrirPasarela();
  }, [pedirAbrir, esperandoPago, abrirPasarela, limpiarUrl]);

  // Verificar con el servidor hasta tener una respuesta (al volver de Bold o
  // mientras la pasarela está abierta).
  useEffect(() => {
    if (!vigilancia) return;
    const { cada, intentos: maximo } = VIGILANCIA[vigilancia];
    let vigente = true;
    let intentos = 0;
    let temporizador: ReturnType<typeof setTimeout>;

    const verificar = async () => {
      intentos++;
      try {
        const r = await api<EstadoPagoPedido>(`/pedidos/${pedido.codigo}/pago`);
        if (!vigente) return;
        if (r.estadoPedido !== 'esperando_pago') {
          await recargarPedido();
          if (!vigente) return;
          setFase(r.pago?.estado === 'aprobado' ? 'aprobado' : 'esperando');
          if (r.pago?.estado === 'aprobado') avisar({ tipo: 'exito', texto: '¡Pago aprobado!' });
          limpiarUrl();
          return;
        }
        // Rechazado: se avisa, pero se sigue vigilando (en la misma pasarela
        // el cliente puede reintentar con otro medio de pago).
        if (r.pago?.ultimoEstadoPasarela && RECHAZOS.has(r.pago.ultimoEstadoPasarela)) {
          setFase((f) => (f === 'abriendo' ? f : 'rechazado'));
        } else if (vigilancia === 'visible') {
          setFase((f) => (f === 'rechazado' ? f : 'verificando'));
        }
      } catch {
        // Un error de red puntual no detiene la verificación.
      }
      if (intentos < maximo) temporizador = setTimeout(verificar, cada);
      else if (vigente) {
        setFase((f) => (f === 'verificando' ? 'esperando' : f));
        setVigilancia(null);
      }
    };
    void verificar();
    return () => {
      vigente = false;
      clearTimeout(temporizador);
    };
  }, [vigilancia, pedido.codigo, recargarPedido, limpiarUrl]);

  // Se acabó el tiempo: el servidor cancelará el pedido en menos de un minuto.
  useEffect(() => {
    if (restante !== 0) return;
    const t = setTimeout(() => void recargarPedido().catch(() => {}), 70_000);
    return () => clearTimeout(t);
  }, [restante, recargarPedido]);

  // ------------------------------------------------------------------ vistas
  if (fase === 'aprobado') {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="mb-6 flex items-start gap-4 rounded-3xl bg-black p-6 text-white"
      >
        <motion.span initial={{ rotate: -20, scale: 0.5 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 10, delay: 0.2 }}>
          <PartyPopper className="size-10 text-marca" aria-hidden />
        </motion.span>
        <div>
          <p className="font-display text-xl font-bold">¡Pago aprobado!</p>
          <p className="mt-1 text-sm text-white/75">
            Recibimos el pago de tu pedido <strong className="text-white">{pedido.codigo}</strong> por {pesos(pedido.total)}. Ya lo estamos
            preparando: te avisaremos al {pedido.envio.telefono} cuando salga.
          </p>
        </div>
      </motion.div>
    );
  }

  if (!esperandoPago) return null;

  if (fase === 'verificando') {
    return (
      <div className="mb-6 flex items-center gap-4 rounded-3xl border border-borde bg-tarjeta p-6" role="status" aria-live="polite">
        <LoaderCircle className="size-8 shrink-0 animate-spin text-marca" aria-hidden />
        <div>
          <p className="font-display text-lg font-bold">Verificando tu pago…</p>
          <p className="text-sm text-suave">Esto puede tardar unos segundos. No cierres esta página.</p>
        </div>
      </div>
    );
  }

  const vencido = restante === 0;
  return (
    <motion.section
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      aria-labelledby="pago-en-linea"
      className="mb-6 rounded-3xl border-2 border-marca bg-marca-suave/30 p-5 sm:p-6"
    >
      {fase === 'rechazado' && (
        <p role="alert" className="mb-4 flex items-start gap-2 rounded-2xl bg-marca-suave p-3 text-sm font-medium text-marca">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          Tu pago no fue aprobado. Puedes intentarlo de nuevo con otro medio de pago.
        </p>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="pago-en-linea" className="font-display text-xl font-bold">
            {vencido ? 'Se acabó el tiempo para pagar' : 'Completa tu pago'}
          </h2>
          <p className="mt-1 max-w-md text-sm text-suave">
            {vencido
              ? 'Liberamos los productos que tenías reservados. Puedes hacer el pedido de nuevo desde la tienda.'
              : 'Tus productos están reservados. Paga con tarjeta, PSE, Nequi o Botón Bancolombia sin salir de la tienda.'}
          </p>
        </div>
        {!vencido && restante !== null && (
          <p className="flex items-center gap-2 rounded-full bg-tarjeta px-4 py-2 text-sm font-semibold" role="timer" aria-label={`Quedan ${mmss(restante)} minutos para pagar`}>
            <Timer className="size-4 text-marca" aria-hidden />
            <span className="tabular-nums">{mmss(restante)}</span>
          </p>
        )}
      </div>

      {!vencido && (
        <>
          <button
            type="button"
            onClick={abrirPasarela}
            disabled={fase === 'abriendo'}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-marca font-semibold text-white transition hover:bg-marca-fuerte active:scale-[0.98] disabled:opacity-60 sm:w-auto sm:px-8"
          >
            {fase === 'abriendo' ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <CreditCard className="size-5" aria-hidden />}
            {fase === 'rechazado' ? 'Intentar de nuevo' : `Pagar ${pesos(pedido.total)}`}
          </button>
          {error && (
            <p role="alert" className="mt-3 text-sm font-medium text-marca">
              {error}
            </p>
          )}
          <p className="mt-3 flex items-center gap-1.5 text-xs text-suave">
            <ShieldCheck className="size-4 text-exito" aria-hidden /> Pago seguro procesado por Bold. Punto Tech no ve ni guarda los datos de tu tarjeta.
          </p>
        </>
      )}
    </motion.section>
  );
}
