'use client';
// "Mis pedidos": lista con filtro por estado y carga de más resultados.
import { ChevronRight, LoaderCircle, Package } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, mensajeDeError } from '@/lib/api-cliente';
import { formatoFecha, pesos } from '@/lib/formato';
import type { EstadoPedido, Paginado, PedidoResumen } from '@/lib/tipos';
import { EtiquetaEstado } from './estado-pedido';

const FILTROS: { valor: EstadoPedido | ''; texto: string }[] = [
  { valor: '', texto: 'Todos' },
  { valor: 'esperando_pago', texto: 'Por pagar' },
  { valor: 'pendiente', texto: 'Pendientes' },
  { valor: 'confirmado', texto: 'Confirmados' },
  { valor: 'en_camino', texto: 'En camino' },
  { valor: 'recibido', texto: 'Recibidos' },
  { valor: 'cancelado', texto: 'Cancelados' },
];

export function ListaPedidos() {
  const [filtro, setFiltro] = useState<EstadoPedido | ''>('');
  const [pedidos, setPedidos] = useState<PedidoResumen[] | null>(null);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async (estado: EstadoPedido | '', n: number) => {
    setCargando(true);
    setError(null);
    try {
      const r = await api<Paginado<PedidoResumen>>(`/pedidos?pagina=${n}&porPagina=10${estado ? `&estado=${estado}` : ''}`);
      setPedidos((l) => (n === 1 ? r.datos : [...(l ?? []), ...r.datos]));
      setPagina(n);
      setTotalPaginas(r.paginacion.totalPaginas);
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  }, []);

  // Carga inicial (los cambios de filtro se cargan desde el clic).
  useEffect(() => {
    let vigente = true;
    api<Paginado<PedidoResumen>>('/pedidos?pagina=1&porPagina=10')
      .then((r) => {
        if (!vigente) return;
        setPedidos(r.datos);
        setTotalPaginas(r.paginacion.totalPaginas);
      })
      .catch((err) => vigente && setError(mensajeDeError(err)));
    return () => {
      vigente = false;
    };
  }, []);

  return (
    <div className="mt-6">
      <div className="sin-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Filtrar por estado">
        {FILTROS.map((f) => (
          <button
            key={f.valor}
            type="button"
            role="tab"
            aria-selected={filtro === f.valor}
            onClick={() => {
              setFiltro(f.valor);
              void cargar(f.valor, 1);
            }}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
              filtro === f.valor ? 'bg-texto text-fondo' : 'border border-borde hover:border-texto'
            }`}
          >
            {f.texto}
          </button>
        ))}
      </div>

      {error && <p className="mt-6 rounded-xl bg-marca-suave p-4 text-sm text-marca">{error}</p>}

      {pedidos === null ? (
        <div className="mt-6 space-y-3" role="status" aria-label="Cargando pedidos">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 skeleton rounded-3xl" />
          ))}
        </div>
      ) : pedidos.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-borde px-6 py-16 text-center">
          <Package className="size-12 text-suave" aria-hidden />
          <p className="mt-4 font-semibold">{filtro ? 'No tienes pedidos en este estado.' : 'Aún no tienes pedidos.'}</p>
          <Link href="/" className="mt-4 rounded-full bg-marca px-6 py-3 text-sm font-semibold text-white transition hover:bg-marca-fuerte">
            Empezar a comprar
          </Link>
        </div>
      ) : (
        <ul className={`mt-6 space-y-3 transition-opacity ${cargando && pagina === 1 ? 'opacity-60' : ''}`}>
          {pedidos.map((p) => (
            <li key={p.codigo}>
              <Link
                href={`/pedidos/${p.codigo}`}
                className="group flex flex-col gap-4 rounded-3xl border border-borde bg-tarjeta p-5 transition hover:-translate-y-0.5 hover:shadow-tarjeta sm:flex-row sm:items-center"
              >
                <div className="flex -space-x-3">
                  {p.productos.slice(0, 3).map((x, i) => (
                    <span key={i} className="relative size-14 overflow-hidden rounded-2xl border-2 border-tarjeta bg-white">
                      <Image src={x.imagen ?? '/img/producto-sin-foto.webp'} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                  ))}
                  {p.productos.length > 3 && (
                    <span className="flex size-14 items-center justify-center rounded-2xl border-2 border-tarjeta bg-superficie-2 text-sm font-semibold">
                      +{p.productos.length - 3}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display font-bold">{p.codigo}</span>
                    <EtiquetaEstado estado={p.estado} texto={p.estadoEtiqueta} />
                  </div>
                  <p className="mt-1 line-clamp-1 text-sm text-suave">{p.productos.map((x) => x.nombre).join(', ')}</p>
                  <p className="mt-0.5 text-xs text-suave">
                    {formatoFecha(p.fecha)} · {p.unidades} {p.unidades === 1 ? 'producto' : 'productos'} · {p.ciudad}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <span className="font-display text-lg font-bold">{pesos(p.total)}</span>
                  <span className="flex items-center gap-1 text-sm font-semibold text-marca">
                    Ver detalle <ChevronRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pedidos && pagina < totalPaginas && (
        <button
          type="button"
          onClick={() => cargar(filtro, pagina + 1)}
          disabled={cargando}
          className="mx-auto mt-6 flex items-center gap-2 rounded-full border border-borde px-6 py-2.5 text-sm font-semibold transition hover:border-texto"
        >
          {cargando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
          Ver más pedidos
        </button>
      )}
    </div>
  );
}
