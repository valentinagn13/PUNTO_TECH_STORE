'use client';
// Carrito de compras.
// - Visitante: los productos se guardan en localStorage (`locales`) y los
//   precios/totales reales se piden a POST /carrito/cotizar.
// - Con sesión: el carrito vive en la API; al iniciar sesión se fusiona lo
//   que el visitante tenía y `locales` se vacía.
// Las operaciones se encolan para que los clics rápidos no se pisen.
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api, ErrorDeApi, mensajeDeError, tieneToken } from '@/lib/api-cliente';
import type { ResumenCarrito } from '@/lib/tipos';

export interface ItemLocal {
  productoId: number;
  cantidad: number;
}

type Resultado = { ok: true; mensaje?: string } | { ok: false; mensaje: string };

interface EstadoCarrito {
  locales: ItemLocal[];
  resumen: ResumenCarrito | null;
  cargando: boolean;
  /** Fija la cantidad (0 = quitar). Acepta una función que recibe la cantidad actual. */
  fijarCantidad: (productoId: number, cantidad: number | ((actual: number) => number)) => Promise<Resultado>;
  agregar: (productoId: number, cantidad?: number) => Promise<Resultado>;
  quitar: (productoId: number) => Promise<Resultado>;
  vaciar: () => Promise<void>;
  refrescar: () => Promise<void>;
  alIniciarSesion: () => Promise<void>;
  alCerrarSesion: () => void;
}

const MAX = 99;
let cola: Promise<unknown> = Promise.resolve();
/** Ejecuta las operaciones del carrito de una en una. */
const enCola = <T,>(fn: () => Promise<T>): Promise<T> => {
  const r = cola.then(fn, fn);
  cola = r.catch(() => undefined);
  return r;
};

const cotizarLocales = (items: ItemLocal[]) =>
  api<ResumenCarrito>('/carrito/cotizar', { metodo: 'POST', cuerpo: { items } });

export const useCarrito = create<EstadoCarrito>()(
  persist(
    (set, get) => ({
      locales: [],
      resumen: null,
      cargando: false,

      refrescar: () =>
        enCola(async () => {
          set({ cargando: true });
          try {
            const resumen = tieneToken()
              ? await api<ResumenCarrito>('/carrito')
              : await cotizarLocales(get().locales);
            set({ resumen });
          } catch {
            /* se conserva el último resumen */
          } finally {
            set({ cargando: false });
          }
        }),

      fijarCantidad: (productoId, nueva) =>
        enCola(async (): Promise<Resultado> => {
          if (tieneToken() && get().resumen === null) {
            set({ resumen: await api<ResumenCarrito>('/carrito').catch(() => null) });
          }
          const fuente = tieneToken() ? (get().resumen?.items ?? []) : get().locales;
          const actual = fuente.find((i) => i.productoId === productoId)?.cantidad ?? 0;
          const cantidad = Math.min(Math.max(0, Math.floor(typeof nueva === 'function' ? nueva(actual) : nueva)), MAX);
          try {
            if (tieneToken()) {
              const resumen =
                cantidad === 0
                  ? await api<ResumenCarrito>(`/carrito/items/${productoId}`, { metodo: 'DELETE' })
                  : await api<ResumenCarrito>(`/carrito/items/${productoId}`, { metodo: 'PUT', cuerpo: { cantidad } });
              set({ resumen });
              return { ok: true };
            }
            // Visitante: se actualiza localStorage y se cotiza para validar stock.
            const otros = get().locales.filter((i) => i.productoId !== productoId);
            const existe = get().locales.some((i) => i.productoId === productoId);
            let locales =
              cantidad === 0
                ? otros
                : existe
                  ? get().locales.map((i) => (i.productoId === productoId ? { ...i, cantidad } : i))
                  : [...otros, { productoId, cantidad }];
            let resumen = await cotizarLocales(locales);
            const linea = resumen.items.find((i) => i.productoId === productoId);
            let mensaje: string | undefined;
            if (linea && cantidad > 0 && linea.problema) {
              if (linea.stock > 0 && linea.cantidad > linea.stock) {
                mensaje = `Solo quedan ${linea.stock} unidades; ajustamos la cantidad.`;
                locales = locales.map((i) => (i.productoId === productoId ? { ...i, cantidad: linea.stock } : i));
              } else {
                locales = locales.filter((i) => i.productoId !== productoId);
                set({ locales, resumen: await cotizarLocales(locales) });
                return { ok: false, mensaje: linea.problema };
              }
              resumen = await cotizarLocales(locales);
            }
            set({ locales, resumen });
            return { ok: true, mensaje };
          } catch (err) {
            if (err instanceof ErrorDeApi && err.codigo === 'STOCK_INSUFICIENTE') {
              const disponibles = (err.detalles as { disponibles?: number } | undefined)?.disponibles;
              if (disponibles && tieneToken()) {
                const resumen = await api<ResumenCarrito>(`/carrito/items/${productoId}`, {
                  metodo: 'PUT',
                  cuerpo: { cantidad: disponibles },
                }).catch(() => null);
                if (resumen) set({ resumen });
              }
            }
            return { ok: false, mensaje: mensajeDeError(err) };
          }
        }),

      // La cantidad actual se lee DENTRO de la cola: dos clics rápidos suman 2.
      agregar: (productoId, cantidad = 1) => get().fijarCantidad(productoId, (actual) => actual + cantidad),

      quitar: (productoId) => get().fijarCantidad(productoId, 0),

      vaciar: () =>
        enCola(async () => {
          if (tieneToken()) await api('/carrito', { metodo: 'DELETE' }).catch(() => undefined);
          set({ locales: [], resumen: null });
          await get().refrescar();
        }),

      alIniciarSesion: () =>
        enCola(async () => {
          const locales = get().locales;
          try {
            const resumen = await api<ResumenCarrito>('/carrito/fusionar', {
              metodo: 'POST',
              cuerpo: { items: locales },
            });
            set({ resumen, locales: [] });
          } catch {
            /* si falla, se conserva el carrito local para el próximo intento */
          }
        }),

      alCerrarSesion: () => set({ locales: [], resumen: null }),
    }),
    {
      name: 'pt-carrito',
      partialize: (s) => ({ locales: s.locales }),
    },
  ),
);

/** Unidades para el contador del header. */
export const useUnidadesCarrito = () =>
  useCarrito((s) =>
    s.resumen
      ? s.resumen.items.reduce((n, i) => n + i.cantidad, 0)
      : s.locales.reduce((n, i) => n + i.cantidad, 0),
  );
