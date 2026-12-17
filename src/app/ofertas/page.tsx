// Ofertas: primero las del día (con cuenta regresiva) y luego todas las vigentes.
import type { Metadata } from 'next';
import { Flame } from 'lucide-react';
import { Suspense } from 'react';
import { Listado, ListadoSkeleton } from '@/components/catalogo/listado';
import { TarjetaProducto } from '@/components/producto/tarjeta-producto';
import { CarruselProductos } from '@/components/ui/carrusel-productos';
import { CuentaRegresiva } from '@/components/ui/cuenta-regresiva';
import { Migas } from '@/components/ui/migas';
import { obtenerMarcas, obtenerOfertasDelDia } from '@/lib/api-servidor';
import { leerFiltros } from '@/lib/catalogo';

export const metadata: Metadata = {
  title: 'Ofertas en tecnología',
  description: 'Ofertas del día y descuentos vigentes en celulares, audio, computadores y gaming. Envío a toda Colombia.',
  alternates: { canonical: '/ofertas' },
};

export default async function PaginaOfertas({ searchParams }: PageProps<'/ofertas'>) {
  const delDia = await obtenerOfertasDelDia();
  const disponibles = delDia.productos.filter((p) => p.estadoStock !== 'agotado');

  return (
    <div className="contenedor py-6">
      <Migas items={[{ nombre: 'Ofertas' }]} />

      <header className="relative mt-3 overflow-hidden rounded-3xl bg-black px-6 py-8 text-white sm:px-10">
        <div className="pointer-events-none absolute -right-16 -top-24 size-80 rounded-full bg-marca/50 blur-3xl" aria-hidden />
        <p className="relative flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-marca">
          <Flame className="size-4" aria-hidden /> Precios que vuelan
        </p>
        <h1 className="relative mt-1 font-display text-3xl font-extrabold sm:text-4xl">Ofertas</h1>
        <p className="relative mt-1 max-w-lg text-sm text-white/75">
          Descuentos reales sobre el precio de lista. Las ofertas del día cambian cada día: ¡aprovéchalas!
        </p>
      </header>

      {disponibles.length > 0 && (
        <section aria-labelledby="del-dia" className="mt-8">
          <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <h2 id="del-dia" className="font-display text-2xl font-bold">
              Ofertas del día
            </h2>
            {delDia.terminaEn && <CuentaRegresiva hasta={delDia.terminaEn} />}
          </div>
          <CarruselProductos etiqueta="Ofertas del día">
            {disponibles.map((p) => (
              <TarjetaProducto key={p.id} p={p} />
            ))}
          </CarruselProductos>
        </section>
      )}

      <h2 className="mb-5 mt-10 font-display text-2xl font-bold">Todas las ofertas</h2>
      <Suspense fallback={<ListadoSkeleton />}>
        <Resultados searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Resultados({ searchParams }: { searchParams: PageProps<'/ofertas'>['searchParams'] }) {
  const [sp, marcas] = await Promise.all([searchParams, obtenerMarcas()]);
  return (
    <Listado
      base="/ofertas"
      filtros={{ ...leerFiltros(sp), enOferta: undefined }}
      soloOfertas
      opciones={{ marcas: marcas.map((m) => ({ nombre: m.nombre, slug: m.slug })), sinFiltroOferta: true }}
    />
  );
}
