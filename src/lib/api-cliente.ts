// Cliente HTTP del NAVEGADOR. Llama a /api/* (mismo origen; Next.js lo
// reenvía a la API), agrega el token de acceso y, si vence (401), renueva la
// sesión con la cookie httpOnly una sola vez y reintenta.
import type { CuerpoError, Sesion } from './tipos';

export class ErrorDeApi extends Error {
  constructor(
    public readonly status: number,
    public readonly codigo: string,
    mensaje: string,
    public readonly detalles?: unknown,
  ) {
    super(mensaje);
  }

  /** Errores de validación por campo: { "body.email": "Correo no válido" } */
  get porCampo(): Record<string, string> {
    if (!Array.isArray(this.detalles)) return {};
    return Object.fromEntries(
      (this.detalles as { campo?: string; mensaje: string }[])
        .filter((d) => d.campo)
        .map((d) => [d.campo!.replace(/^body\./, ''), d.mensaje]),
    );
  }
}

// ------------------------------------------------------------ token en memoria
// El access token NUNCA se guarda en localStorage (lo protegería mal de XSS):
// vive en memoria y se recupera con la cookie de refresh al recargar.
let tokenActual: string | null = null;
let alCambiarSesion: ((s: Sesion | null) => void) | null = null;

export const fijarToken = (t: string | null) => {
  tokenActual = t;
};
export const tieneToken = () => tokenActual !== null;
/** El store de sesión se suscribe aquí para enterarse de renovaciones o cierres. */
export const escucharSesion = (fn: (s: Sesion | null) => void) => {
  alCambiarSesion = fn;
};

let renovacionEnCurso: Promise<Sesion | null> | null = null;

/**
 * Pide un token nuevo con la cookie de refresh. Las llamadas simultáneas
 * comparten la misma promesa y, entre pestañas, se serializan con Web Locks:
 * la API rota la cookie en cada uso y tomaría un uso doble como robo de sesión.
 */
export function renovarSesion(): Promise<Sesion | null> {
  renovacionEnCurso ??= (async () => {
    const pedir = async () => {
      const r = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'same-origin' });
      return r.ok ? ((await r.json()) as Sesion) : null;
    };
    try {
      const sesion =
        typeof navigator !== 'undefined' && 'locks' in navigator
          ? await navigator.locks.request('pt-renovar-sesion', pedir)
          : await pedir();
      fijarToken(sesion?.accessToken ?? null);
      alCambiarSesion?.(sesion);
      return sesion;
    } catch {
      return null; // sin red: se conserva el estado actual
    } finally {
      renovacionEnCurso = null;
    }
  })();
  return renovacionEnCurso;
}

interface Opciones {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  cuerpo?: unknown;
  senal?: AbortSignal;
}

export async function api<T = unknown>(ruta: string, { metodo = 'GET', cuerpo, senal }: Opciones = {}): Promise<T> {
  const enviar = () =>
    fetch(`/api${ruta}`, {
      method: metodo,
      credentials: 'same-origin',
      signal: senal,
      headers: {
        ...(cuerpo !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(tokenActual ? { Authorization: `Bearer ${tokenActual}` } : {}),
      },
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });

  let r: Response;
  try {
    r = await enviar();
    // Token vencido: se renueva una vez y se reintenta.
    if (r.status === 401 && tokenActual && !ruta.startsWith('/auth/')) {
      const sesion = await renovarSesion();
      if (sesion) r = await enviar();
    }
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new ErrorDeApi(0, 'SIN_CONEXION', 'No pudimos conectarnos. Revisa tu internet e intenta de nuevo.');
  }

  if (r.status === 204) return undefined as T;
  const datos = await r.json().catch(() => null);
  if (!r.ok) {
    const e = (datos as CuerpoError | null)?.error;
    if (r.status === 429) {
      throw new ErrorDeApi(429, 'DEMASIADAS_SOLICITUDES', 'Hiciste demasiados intentos. Espera un momento.');
    }
    throw new ErrorDeApi(r.status, e?.codigo ?? 'ERROR', e?.mensaje ?? 'Algo salió mal. Intenta de nuevo.', e?.detalles);
  }
  return datos as T;
}

export const mensajeDeError = (err: unknown) =>
  err instanceof ErrorDeApi ? err.message : 'Algo salió mal. Intenta de nuevo.';
