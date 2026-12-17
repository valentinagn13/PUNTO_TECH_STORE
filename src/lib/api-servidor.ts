// Datos públicos del catálogo, leídos en el SERVIDOR de Next.js y guardados
// en caché ('use cache'). Así las páginas se sirven al instante y la API solo
// se consulta cuando la caché vence.
import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import type {
  CategoriaArbol,
  CategoriaDetalle,
  ConfigTienda,
  Inicio,
  ListadoProductos,
  Paginado,
  ProductoDetalle,
  Resena,
  TarjetaProducto,
} from './tipos';

const API_URL = process.env.API_URL ?? 'http://localhost:4000/api';

async function obtener<T>(ruta: string): Promise<T | null> {
  const r = await fetch(`${API_URL}${ruta}`, {
    // La clave interna evita que el render del catálogo consuma el límite de peticiones.
    headers: process.env.INTERNAL_API_KEY ? { 'x-internal-key': process.env.INTERNAL_API_KEY } : {},
  });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`API ${ruta} respondió ${r.status}`);
  return r.json() as Promise<T>;
}

export async function obtenerInicio() {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalogo');
  return (await obtener<Inicio>('/inicio'))!;
}

export async function obtenerCategorias() {
  'use cache';
  cacheLife('hours');
  cacheTag('catalogo');
  return (await obtener<CategoriaArbol[]>('/categorias')) ?? [];
}

export async function obtenerCategoria(slug: string) {
  'use cache';
  cacheLife('hours');
  cacheTag('catalogo');
  return obtener<CategoriaDetalle>(`/categorias/${encodeURIComponent(slug)}`);
}

export async function obtenerProducto(slug: string) {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalogo', `producto-${slug}`);
  return obtener<ProductoDetalle>(`/productos/${encodeURIComponent(slug)}`);
}

export async function obtenerResenas(slug: string, pagina = 1, orden = 'recientes') {
  'use cache';
  cacheLife('minutes');
  cacheTag(`producto-${slug}`);
  return (
    (await obtener<Paginado<Resena>>(
      `/productos/${encodeURIComponent(slug)}/resenas?pagina=${pagina}&porPagina=6&orden=${orden}`,
    )) ?? { datos: [], paginacion: { pagina: 1, porPagina: 6, total: 0, totalPaginas: 1 } }
  );
}

/** Listado con filtros. `consulta` es el querystring ya normalizado (clave de caché). */
export async function obtenerProductos(consulta: string, ofertas = false) {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalogo');
  return (await obtener<ListadoProductos>(`${ofertas ? '/ofertas' : '/productos'}?${consulta}`))!;
}

export async function obtenerOfertasDelDia() {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalogo');
  return (await obtener<{ terminaEn: string | null; productos: TarjetaProducto[] }>('/ofertas/del-dia'))!;
}

export async function obtenerConfigTienda() {
  'use cache';
  cacheLife('hours');
  return (await obtener<ConfigTienda>('/tienda'))!;
}

export async function obtenerSitemap() {
  'use cache';
  cacheLife('hours');
  return (await obtener<{ productos: { slug: string; actualizado: string }[]; categorias: string[]; marcas: string[] }>('/sitemap'))!;
}

export async function obtenerMarcas() {
  'use cache';
  cacheLife('hours');
  cacheTag('catalogo');
  return (await obtener<{ nombre: string; slug: string; totalProductos: number }[]>('/marcas')) ?? [];
}
