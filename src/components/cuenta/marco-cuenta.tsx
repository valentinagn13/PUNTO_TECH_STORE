// Marco visual de las páginas de ingreso y registro: tarjeta + panel de marca.
import { HandCoins, Package, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';

export function MarcoCuenta({ titulo, subtitulo, children }: { titulo: string; subtitulo: string; children: ReactNode }) {
  return (
    <div className="contenedor py-8 sm:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-borde bg-tarjeta shadow-tarjeta lg:grid-cols-2">
        <div className="p-6 sm:p-10">
          <h1 className="font-display text-2xl font-bold sm:text-3xl">{titulo}</h1>
          <p className="mb-6 mt-1 text-sm text-suave">{subtitulo}</p>
          {children}
        </div>
        <div className="relative hidden flex-col justify-between overflow-hidden bg-black p-10 text-white lg:flex">
          <div className="pointer-events-none absolute -bottom-24 -right-24 size-96 rounded-full bg-marca/50 blur-3xl" aria-hidden />
          <div className="relative h-12 w-[200px]">
            <Image src="/marca/wordmark-oscuro.png" alt="Punto Tech" fill sizes="200px" className="object-contain object-left" />
          </div>
          <div className="relative">
            <p className="font-display text-3xl font-bold leading-tight">
              Tecnología original,
              <br />
              <span className="text-marca">sin complicaciones.</span>
            </p>
            <ul className="mt-8 space-y-4 text-sm text-white/80">
              <li className="flex items-center gap-3">
                <Package className="size-5 text-marca" aria-hidden /> Sigue tus pedidos en tiempo real
              </li>
              <li className="flex items-center gap-3">
                <HandCoins className="size-5 text-marca" aria-hidden /> Paga contra entrega
              </li>
              <li className="flex items-center gap-3">
                <ShieldCheck className="size-5 text-marca" aria-hidden /> Tus datos protegidos
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FormularioSkeleton() {
  return (
    <div className="space-y-4" aria-hidden>
      <div className="h-12 skeleton rounded-xl" />
      <div className="h-12 skeleton rounded-xl" />
      <div className="h-12 skeleton rounded-xl" />
    </div>
  );
}
