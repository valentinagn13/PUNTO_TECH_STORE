'use client';
// Muestra el contenido solo con sesión; si no hay, lleva a ingresar y vuelve aquí.
import { LoaderCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useSesion } from '@/stores/sesion';

export function RequiereSesion({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  const estado = useSesion((s) => s.estado);
  const router = useRouter();

  useEffect(() => {
    if (estado === 'invitado') {
      router.replace(`/ingresar?volver=${encodeURIComponent(location.pathname + location.search)}`);
    }
  }, [estado, router]);

  if (estado !== 'autenticado') {
    return (
      fallback ?? (
        <div className="flex justify-center py-24" role="status" aria-label="Cargando">
          <LoaderCircle className="size-8 animate-spin text-marca" />
        </div>
      )
    );
  }
  return children;
}
