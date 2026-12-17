// Esqueleto de la ficha mientras se carga un producto que aún no está en caché.
export default function Cargando() {
  return (
    <div className="contenedor py-6" role="status" aria-label="Cargando producto">
      <div className="h-4 w-64 skeleton" />
      <div className="mt-4 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div className="aspect-square skeleton rounded-3xl" />
        <div className="space-y-4">
          <div className="h-4 w-24 skeleton" />
          <div className="h-9 w-full skeleton" />
          <div className="h-9 w-2/3 skeleton" />
          <div className="h-36 skeleton rounded-3xl" />
          <div className="h-12 skeleton rounded-xl" />
          <div className="h-12 skeleton rounded-xl" />
        </div>
      </div>
    </div>
  );
}
