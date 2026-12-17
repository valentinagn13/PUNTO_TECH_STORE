import type { NextConfig } from 'next';

// En Vercel no hay API en localhost: sin API_URL la compilación falla con un
// "ECONNREFUSED 127.0.0.1:4000" poco claro, así que se avisa antes.
if (process.env.VERCEL && !process.env.API_URL) {
  throw new Error(
    'Falta la variable API_URL en Vercel (Settings → Environment Variables), por ejemplo https://<tu-api>.vercel.app/api',
  );
}
const API_URL = process.env.API_URL ?? 'http://localhost:4000/api';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  // El navegador habla solo con este dominio: /api/* se reenvía a la API.
  // Así la cookie de sesión es del mismo sitio y no hace falta CORS.
  async rewrites() {
    return [{ source: '/api/:ruta*', destination: `${API_URL}/:ruta*` }];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 85],
  },
};

export default nextConfig;
