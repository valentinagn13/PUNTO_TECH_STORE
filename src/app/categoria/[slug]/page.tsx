// Página de categoría: encabezado y subcategorías se prerenderizan (ISR);
// el listado depende de los filtros de la URL y va dentro de <Suspense>.
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Listado, ListadoSkeleton } from '@/components/catalogo/listado';
import { IconoCategoria } from '@/components/ui/iconos';
import { Migas } from '@/components/ui/migas';
import { obtenerCategoria, obtenerCategorias } from '@/lib/api-servidor';
import { leerFiltros } from '@/lib/catalogo';

export async function generateStaticParams() {
  const categorias = await obtenerCategorias();
  return categorias.flatMap((c) => [{ slug: c.slug }, ...c.subcategorias.map((s) => ({ slug: s.slug }))]);
}

export async function generateMetadata({ params }: PageProps<'/categoria/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const cat = await obtenerCategoria(slug);
  if (!cat) return { title: 'Categoría no encontrada' };
  return {
    title: { absolute: cat.metaTitulo },
    description: cat.metaDescripcion ?? undefined,
    alternates: { canonical: `/categoria/${cat.slug}` },
    openGraph: cat.imagenUrl ? { images: [cat.imagenUrl] } : undefined,
  };
}

export default async function PaginaCategoria({ params, searchParams }: PageProps<'/categoria/[slug]'>) {
  const { slug } = await params;
  const cat = await obtenerCategoria(slug);
  if (!cat) notFound();

  return (
    <div className="contenedor py-6">
      <Migas
        items={[
          ...(cat.padre ? [{ nombre: cat.padre.nombre, href: `/categoria/${cat.padre.slug}` }] : []),
          { nombre: cat.nombre },
        ]}
      />
      <header className="mb-6 mt-3 flex items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-marca-suave text-marca">
          <IconoCategoria nombre={cat.icono} className="size-7" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">{cat.nombre}</h1>
          {cat.descripcion && <p className="text-sm text-suave">{cat.descripcion}</p>}
        </div>
      </header>

      {cat.subcategorias.length > 0 && (
        <ul className="sin-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0" aria-label="Subcategorías">
          {cat.subcategorias.map((s) => (
            <li key={s.slug} className="shrink-0">
              <Link
                href={`/categoria/${s.slug}`}
                className="flex items-center gap-2 rounded-full border border-borde bg-tarjeta px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 hover:border-marca hover:text-marca"
              >
                <IconoCategoria nombre={s.icono} className="size-4" />
                {s.nombre}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Suspense fallback={<ListadoSkeleton />}>
        <Resultados slug={cat.slug} searchParams={searchParams} opciones={cat.filtros} />
      </Suspense>
    </div>
  );
}

async function Resultados({
  slug,
  searchParams,
  opciones,
}: {
  slug: string;
  searchParams: PageProps<'/categoria/[slug]'>['searchParams'];
  opciones: { marcas: { nombre: string; slug: string; total: number }[]; precio: { min: number; max: number } };
}) {
  const filtros = leerFiltros(await searchParams);
  return <Listado base={`/categoria/${slug}`} filtros={filtros} categoria={slug} opciones={opciones} />;
}
