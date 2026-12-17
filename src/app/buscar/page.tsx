// Resultados de búsqueda y listados generales (más vendidos, novedades…).
// Los filtros vienen en la URL, así que el listado va dentro de <Suspense>.
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Listado, ListadoSkeleton } from '@/components/catalogo/listado';
import { Migas } from '@/components/ui/migas';
import { obtenerMarcas } from '@/lib/api-servidor';
import { leerFiltros } from '@/lib/catalogo';

export const metadata: Metadata = {
  title: 'Buscar productos',
  description: 'Busca entre celulares, computadores, audio, gaming y accesorios con envío a toda Colombia.',
  alternates: { canonical: '/buscar' },
};

export default function PaginaBuscar({ searchParams }: PageProps<'/buscar'>) {
  return (
    <div className="contenedor py-6">
      <Migas items={[{ nombre: 'Productos' }]} />
      <h1 className="mb-6 mt-3 font-display text-2xl font-bold sm:text-3xl">Productos</h1>
      <Suspense fallback={<ListadoSkeleton />}>
        <Resultados searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Resultados({ searchParams }: { searchParams: PageProps<'/buscar'>['searchParams'] }) {
  const [sp, marcas] = await Promise.all([searchParams, obtenerMarcas()]);
  const filtros = leerFiltros(sp);
  return (
    <Listado
      base="/buscar"
      filtros={filtros}
      opciones={{ marcas: marcas.map((m) => ({ nombre: m.nombre, slug: m.slug, total: m.totalProductos })) }}
    />
  );
}
