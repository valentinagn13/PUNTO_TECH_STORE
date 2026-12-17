import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FormularioRegistro } from '@/components/cuenta/formulario-registro';
import { FormularioSkeleton, MarcoCuenta } from '@/components/cuenta/marco-cuenta';

export const metadata: Metadata = { title: 'Crear cuenta', robots: { index: false } };

export default function PaginaRegistro() {
  return (
    <MarcoCuenta titulo="Crea tu cuenta" subtitulo="Es gratis y toma menos de un minuto.">
      <Suspense fallback={<FormularioSkeleton />}>
        <FormularioRegistro />
      </Suspense>
    </MarcoCuenta>
  );
}
