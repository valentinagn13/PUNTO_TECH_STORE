'use client';
// Selector de orden del listado.
import { ArrowUpDown } from 'lucide-react';
import { consultaUrl, ORDENES, type FiltrosCatalogo } from '@/lib/catalogo';
import { useNavegacionCatalogo } from './transicion';

export function SelectorOrden({ base, actuales, ordenActual }: { base: string; actuales: FiltrosCatalogo; ordenActual: string }) {
  const { navegar } = useNavegacionCatalogo();
  // "Relevancia" solo tiene sentido cuando hay texto de búsqueda.
  const opciones = ORDENES.filter((o) => o.valor !== 'relevancia' || actuales.q);
  return (
    <label className="flex h-10 items-center gap-2 rounded-full border border-borde pl-4 pr-2 text-sm transition focus-within:border-marca hover:border-texto">
      <ArrowUpDown className="size-4 text-suave" aria-hidden />
      <span className="sr-only">Ordenar por</span>
      <select
        value={ordenActual}
        onChange={(e) => navegar(base + consultaUrl({ ...actuales, orden: e.target.value, pagina: 1 }))}
        className="h-full cursor-pointer bg-transparent pr-1 font-medium outline-none"
      >
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
    </label>
  );
}
