// Sitemap para buscadores: inicio, ofertas, categorías y todos los productos.
import type { MetadataRoute } from 'next';
import { obtenerSitemap } from '@/lib/api-servidor';
import { SITIO } from '@/lib/formato';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { productos, categorias } = await obtenerSitemap();
  return [
    { url: SITIO, changeFrequency: 'daily', priority: 1 },
    { url: `${SITIO}/ofertas`, changeFrequency: 'daily', priority: 0.9 },
    ...categorias.map((c) => ({ url: `${SITIO}/categoria/${c}`, changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...productos.map((p) => ({ url: `${SITIO}/producto/${p.slug}`, lastModified: p.actualizado, changeFrequency: 'weekly' as const, priority: 0.7 })),
  ];
}
