import type { NextConfig } from 'next';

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
