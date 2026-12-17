import type { MetadataRoute } from 'next';
import { SITIO } from '@/lib/formato';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/carrito', '/checkout', '/pedidos', '/favoritos', '/ingresar', '/registro', '/api/'] },
    sitemap: `${SITIO}/sitemap.xml`,
  };
}
