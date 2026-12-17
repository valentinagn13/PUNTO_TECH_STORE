'use client';
// Avisos flotantes ("toasts") para confirmar acciones o mostrar errores.
import { create } from 'zustand';

export interface Aviso {
  id: number;
  tipo: 'exito' | 'error' | 'info';
  texto: string;
  accion?: { texto: string; href: string };
}

interface EstadoAvisos {
  avisos: Aviso[];
  avisar: (a: Omit<Aviso, 'id'>) => void;
  cerrar: (id: number) => void;
}

let siguienteId = 1;

export const useAvisos = create<EstadoAvisos>()((set, get) => ({
  avisos: [],
  avisar: (a) => {
    const id = siguienteId++;
    // Máximo 3 visibles: el más viejo sale primero.
    set({ avisos: [...get().avisos.slice(-2), { ...a, id }] });
    setTimeout(() => get().cerrar(id), a.tipo === 'error' ? 5000 : 3500);
  },
  cerrar: (id) => set({ avisos: get().avisos.filter((x) => x.id !== id) }),
}));

export const avisar = (a: Omit<Aviso, 'id'>) => useAvisos.getState().avisar(a);
