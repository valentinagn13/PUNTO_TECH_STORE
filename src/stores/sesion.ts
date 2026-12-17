'use client';
// Sesión del comprador. El access token vive en memoria (api-cliente) y el
// refresh token en una cookie httpOnly que el navegador envía solo a /api/auth.
import { create } from 'zustand';
import { api, escucharSesion, fijarToken, renovarSesion } from '@/lib/api-cliente';
import type { Sesion, Usuario } from '@/lib/tipos';
import { useCarrito } from './carrito';
import { useFavoritos } from './favoritos';

type Estado = 'cargando' | 'invitado' | 'autenticado';

export interface DatosRegistro {
  nombre: string;
  apellido: string;
  username: string;
  email: string;
  telefono?: string;
  password: string;
}

interface EstadoSesion {
  estado: Estado;
  usuario: Usuario | null;
  iniciar: () => Promise<void>;
  ingresar: (usuario: string, password: string) => Promise<void>;
  registrar: (datos: DatosRegistro) => Promise<void>;
  salir: () => Promise<void>;
}

// Marca (no secreta) para saber si vale la pena intentar renovar al cargar:
// evita una petición fallida en cada visita de quien nunca inició sesión.
const MARCA = 'pt-tuvo-sesion';

let iniciada = false;

export const useSesion = create<EstadoSesion>()((set, get) => {
  /** Aplica una sesión nueva (login, registro o renovación al cargar). */
  const abrir = async (s: Sesion, fusionarCarrito: boolean) => {
    const yaEstaba = get().estado === 'autenticado';
    fijarToken(s.accessToken);
    localStorage.setItem(MARCA, '1');
    set({ estado: 'autenticado', usuario: s.usuario });
    if (!yaEstaba) {
      if (fusionarCarrito) await useCarrito.getState().alIniciarSesion();
      void useFavoritos.getState().cargar();
    }
  };

  const cerrarLocal = () => {
    fijarToken(null);
    localStorage.removeItem(MARCA);
    const estaba = get().estado === 'autenticado';
    set({ estado: 'invitado', usuario: null });
    if (estaba) {
      useCarrito.getState().alCerrarSesion();
      useFavoritos.getState().limpiar();
    }
  };

  // Renovaciones automáticas (token vencido) o sesión cerrada por la API.
  escucharSesion((s) => {
    if (s) set({ usuario: s.usuario });
    else if (get().estado === 'autenticado') cerrarLocal();
  });

  return {
    estado: 'cargando',
    usuario: null,

    iniciar: async () => {
      if (iniciada) return;
      iniciada = true;
      if (!localStorage.getItem(MARCA)) {
        set({ estado: 'invitado' });
        return;
      }
      const s = await renovarSesion();
      if (s) await abrir(s, true);
      else cerrarLocal();
    },

    ingresar: async (usuario, password) => {
      const s = await api<Sesion>('/auth/login', { metodo: 'POST', cuerpo: { usuario, password } });
      await abrir(s, true);
    },

    registrar: async (datos) => {
      const s = await api<Sesion>('/auth/registro', {
        metodo: 'POST',
        cuerpo: { ...datos, telefono: datos.telefono || undefined },
      });
      await abrir(s, true);
    },

    salir: async () => {
      await api('/auth/logout', { metodo: 'POST' }).catch(() => undefined);
      cerrarLocal();
    },
  };
});
