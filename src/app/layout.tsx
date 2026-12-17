import type { Metadata, Viewport } from 'next';
import { Exo_2, Inter } from 'next/font/google';
import { Suspense, ViewTransition } from 'react';
import { Avisos } from '@/components/layout/avisos';
import { BotonWhatsApp } from '@/components/layout/boton-whatsapp';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { Proveedores } from '@/components/layout/proveedores';
import { SITIO } from '@/lib/formato';
import './globals.css';

const texto = Inter({ subsets: ['latin'], variable: '--font-texto', display: 'swap' });
const titulos = Exo_2({ subsets: ['latin'], variable: '--font-titulos', weight: ['600', '700', '800'], display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITIO),
  title: {
    default: 'Punto Tech | Tecnología con envío a toda Colombia',
    template: '%s | Punto Tech',
  },
  description:
    'Celulares, computadores, audio, gaming, smart home y accesorios con garantía. Envío a toda Colombia por $15.000 y pago contra entrega.',
  applicationName: 'Punto Tech',
  keywords: ['tecnología', 'celulares', 'computadores', 'audífonos', 'gaming', 'Colombia', 'contra entrega'],
  openGraph: { type: 'website', locale: 'es_CO', siteName: 'Punto Tech', images: ['/marca/logo.png'] },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0b' },
  ],
};

// Se ejecuta antes del primer pintado: aplica el tema guardado (o el del
// sistema) para que el modo oscuro no "parpadee" al cargar.
const SCRIPT_TEMA = `try{var t=localStorage.getItem('pt-tema');if(t==='oscuro'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es-CO" className={`${texto.variable} ${titulos.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans">
        <a
          href="#contenido"
          className="sr-only z-[100] rounded-lg bg-marca px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Saltar al contenido
        </a>
        <Proveedores />
        <Header />
        <main id="contenido" className="flex-1">
          <ViewTransition>{children}</ViewTransition>
        </main>
        <Footer />
        <Suspense>
          <BotonWhatsApp />
        </Suspense>
        <Avisos />
      </body>
    </html>
  );
}
