// Normaliza los filtros del catálogo que llegan en la URL. El resultado se usa
// como clave de caché, así que solo se aceptan claves conocidas y ordenadas.

export const ORDENES = [
  { valor: 'relevancia', texto: 'Más relevantes' },
  { valor: 'popularidad', texto: 'Más vendidos' },
  { valor: 'novedad', texto: 'Más nuevos' },
  { valor: 'precio_asc', texto: 'Menor precio' },
  { valor: 'precio_desc', texto: 'Mayor precio' },
  { valor: 'calificacion', texto: 'Mejor calificados' },
  { valor: 'descuento', texto: 'Mayor descuento' },
] as const;

export const POR_PAGINA = 24;

export interface FiltrosCatalogo {
  q?: string;
  marca?: string[];
  precioMin?: number;
  precioMax?: number;
  disponible?: boolean;
  enOferta?: boolean;
  orden?: string;
  pagina: number;
}

type Entrada = Record<string, string | string[] | undefined>;
const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const entero = (v: string | undefined) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
};

export function leerFiltros(sp: Entrada): FiltrosCatalogo {
  const q = uno(sp.q)?.trim().slice(0, 100);
  const marca = uno(sp.marca)
    ?.split(',')
    .map((m) => m.trim())
    .filter((m) => /^[a-z0-9-]{1,60}$/.test(m))
    .slice(0, 20);
  const orden = uno(sp.orden);
  return {
    q: q || undefined,
    marca: marca?.length ? [...new Set(marca)].sort() : undefined,
    precioMin: entero(uno(sp.precioMin)),
    precioMax: entero(uno(sp.precioMax)),
    disponible: uno(sp.disponible) === 'true' || undefined,
    enOferta: uno(sp.enOferta) === 'true' || undefined,
    orden: ORDENES.some((o) => o.valor === orden) ? orden : undefined,
    pagina: Math.min(Math.max(entero(uno(sp.pagina)) ?? 1, 1), 500),
  };
}

/** Querystring para la API (incluye la categoría de la ruta, si hay). */
export function consultaApi(f: FiltrosCatalogo, categoria?: string) {
  const p = new URLSearchParams();
  if (categoria) p.set('categoria', categoria);
  if (f.q) p.set('q', f.q);
  if (f.marca) p.set('marca', f.marca.join(','));
  if (f.precioMin !== undefined) p.set('precioMin', String(f.precioMin));
  if (f.precioMax !== undefined) p.set('precioMax', String(f.precioMax));
  if (f.disponible) p.set('disponible', 'true');
  if (f.enOferta) p.set('enOferta', 'true');
  if (f.orden) p.set('orden', f.orden);
  p.set('pagina', String(f.pagina));
  p.set('porPagina', String(POR_PAGINA));
  return p.toString();
}

/** Querystring para los enlaces de la tienda (sin valores por defecto). */
export function consultaUrl(f: Partial<FiltrosCatalogo>) {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.marca?.length) p.set('marca', f.marca.join(','));
  if (f.precioMin !== undefined) p.set('precioMin', String(f.precioMin));
  if (f.precioMax !== undefined) p.set('precioMax', String(f.precioMax));
  if (f.disponible) p.set('disponible', 'true');
  if (f.enOferta) p.set('enOferta', 'true');
  if (f.orden) p.set('orden', f.orden);
  if (f.pagina && f.pagina > 1) p.set('pagina', String(f.pagina));
  const s = p.toString();
  return s ? `?${s}` : '';
}
