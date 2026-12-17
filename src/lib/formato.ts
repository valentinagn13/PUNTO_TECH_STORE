// Formatos para Colombia.

const cop = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

/** 1299900 → "$ 1.299.900" */
export const pesos = (valor: number | null | undefined) => cop.format(valor ?? 0).replace(/ /g, ' ');

const fecha = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Bogota' });
const fechaHora = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Bogota',
});

export const formatoFecha = (iso: string) => fecha.format(new Date(iso));
export const formatoFechaHora = (iso: string) => fechaHora.format(new Date(iso));

export const plural = (n: number, singular: string, pluralTexto = `${singular}s`) =>
  `${n.toLocaleString('es-CO')} ${n === 1 ? singular : pluralTexto}`;

export const SITIO = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP ?? '573113630754';
