'use client';
// Favoritos del usuario con sesión (ids para pintar los corazones al instante).
import { create } from 'zustand';
import { api, mensajeDeError } from '@/lib/api-cliente';
import type { TarjetaProducto } from '@/lib/tipos';
import { avisar } from './avisos';

interface EstadoFavoritos {
  ids: Set<number>;
  lista: TarjetaProducto[] | null;
  cargar: () => Promise<void>;
  alternar: (productoId: number) => Promise<void>;
  limpiar: () => void;
}

export const useFavoritos = create<EstadoFavoritos>()((set, get) => ({
  ids: new Set(),
  lista: null,

  cargar: async () => {
    try {
      const lista = await api<TarjetaProducto[]>('/favoritos');
      set({ lista, ids: new Set(lista.map((p) => p.id)) });
    } catch {
      /* no bloquea la navegación */
    }
  },

  // Actualización optimista: el corazón cambia al instante y se revierte si falla.
  alternar: async (productoId) => {
    const estaba = get().ids.has(productoId);
    const ids = new Set(get().ids);
    if (estaba) ids.delete(productoId);
    else ids.add(productoId);
    set({ ids, lista: estaba ? (get().lista?.filter((p) => p.id !== productoId) ?? null) : get().lista });
    try {
      await api(`/favoritos/${productoId}`, { metodo: estaba ? 'DELETE' : 'PUT' });
      if (!estaba) {
        avisar({ tipo: 'exito', texto: 'Guardado en favoritos', accion: { texto: 'Ver', href: '/favoritos' } });
        void get().cargar();
      }
    } catch (err) {
      const revertir = new Set(get().ids);
      if (estaba) revertir.add(productoId);
      else revertir.delete(productoId);
      set({ ids: revertir });
      avisar({ tipo: 'error', texto: mensajeDeError(err) });
    }
  },

  limpiar: () => set({ ids: new Set(), lista: null }),
}));
