import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FormularioIngreso } from '@/components/cuenta/formulario-ingreso';
import { FormularioSkeleton, MarcoCuenta } from '@/components/cuenta/marco-cuenta';

export const metadata: Metadata = { title: 'Ingresar', robots: { index: false } };

export default function PaginaIngresar() {
  return (
    <MarcoCuenta titulo="Ingresa a tu cuenta" subtitulo="Para hacer pedidos, seguirlos y guardar tus favoritos.">
      {/* Lee ?volver= de la URL: va dentro de Suspense. */}
      <Suspense fallback={<FormularioSkeleton />}>
        <FormularioIngreso />
      </Suspense>
    </MarcoCuenta>
  );
}
