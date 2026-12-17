// Esqueleto de la categoría mientras se carga una que aún no está en caché
// (por ejemplo, una categoría creada después del último build).
import { ListadoSkeleton } from '@/components/catalogo/listado';

export default function Cargando() {
  return (
    <div className="contenedor py-6" role="status" aria-label="Cargando categoría">
      <div className="h-4 w-48 skeleton" />
      <div className="mb-6 mt-3 flex items-center gap-4">
        <div className="size-14 shrink-0 skeleton rounded-2xl" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-8 w-56 max-w-full skeleton" />
          <div className="h-4 w-80 max-w-full skeleton" />
        </div>
      </div>
      <div className="mb-6 flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-10 w-32 shrink-0 skeleton rounded-full" />
        ))}
      </div>
      <ListadoSkeleton />
    </div>
  );
}
