'use client';
// Reseñas del producto: resumen con promedio y distribución, lista paginada
// y formulario. El formulario SOLO aparece si la API confirma que el usuario
// puede reseñar (recibió el producto y aún no lo ha reseñado).
import { AnimatePresence, motion } from 'motion/react';
import { BadgeCheck, LoaderCircle, MessageSquare, Star } from 'lucide-react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { useEffect, useState } from 'react';
import { Estrellas } from '@/components/ui/estrellas';
import { api, ErrorDeApi, mensajeDeError } from '@/lib/api-cliente';
import { formatoFecha } from '@/lib/formato';
import type { Paginado, ProductoDetalle, Resena } from '@/lib/tipos';
import { avisar } from '@/stores/avisos';
import { useSesion } from '@/stores/sesion';

interface Props {
  slug: string;
  calificacion: ProductoDetalle['calificacion'];
  inicial: Paginado<Resena>;
}

type Orden = 'recientes' | 'mejores' | 'peores';
type Permiso = 'cargando' | 'puede' | 'ya_reseno' | 'no_puede' | 'invitado';

export function Resenas({ slug, calificacion, inicial }: Props) {
  const sesion = useSesion((s) => s.estado);
  const usuario = useSesion((s) => s.usuario);
  const [lista, setLista] = useState(inicial.datos);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(inicial.paginacion.totalPaginas);
  const [orden, setOrden] = useState<Orden>('recientes');
  const [cargando, setCargando] = useState(false);
  const [permisoApi, setPermiso] = useState<Permiso>('cargando');
  const permiso: Permiso = sesion === 'cargando' ? 'cargando' : sesion === 'invitado' ? 'invitado' : permisoApi;
  const [resumen, setResumen] = useState(calificacion);

  // ¿Puede reseñar? Se pregunta a la API con la sesión del usuario.
  useEffect(() => {
    if (sesion !== 'autenticado') return;
    let vigente = true;
    api<ProductoDetalle>(`/productos/${slug}`)
      .then((p) => vigente && setPermiso(p.puedeResenar ? 'puede' : p.yaReseno ? 'ya_reseno' : 'no_puede'))
      .catch(() => vigente && setPermiso('no_puede'));
    return () => {
      vigente = false;
    };
  }, [sesion, slug]);

  const cargar = async (nuevoOrden: Orden, nuevaPagina: number) => {
    setCargando(true);
    try {
      const r = await api<Paginado<Resena>>(`/productos/${slug}/resenas?orden=${nuevoOrden}&pagina=${nuevaPagina}&porPagina=6`);
      setLista((l) => (nuevaPagina === 1 ? r.datos : [...l, ...r.datos]));
      setPagina(nuevaPagina);
      setTotalPaginas(r.paginacion.totalPaginas);
    } catch (err) {
      avisar({ tipo: 'error', texto: mensajeDeError(err) });
    } finally {
      setCargando(false);
    }
  };

  const alPublicar = (r: Resena) => {
    setLista((l) => [r, ...l]);
    setPermiso('ya_reseno');
    const total = resumen.total + 1;
    setResumen({
      promedio: Math.round(((resumen.promedio * resumen.total + r.calificacion) / total) * 10) / 10,
      total,
      distribucion: { ...resumen.distribucion, [r.calificacion]: resumen.distribucion[String(r.calificacion) as '1'] + 1 },
    });
  };

  return (
    <section id="resenas" aria-labelledby="resenas-titulo" className="scroll-mt-40">
      <h2 id="resenas-titulo" className="font-display text-2xl font-bold">
        Opiniones de clientes
      </h2>

      <div className="mt-6 grid gap-8 lg:grid-cols-[300px_1fr]">
        {/* Resumen */}
        <div>
          <div className="rounded-3xl border border-borde bg-tarjeta p-6">
            <div className="flex items-end gap-3">
              <span className="font-display text-5xl font-extrabold">{resumen.total ? resumen.promedio.toFixed(1) : '–'}</span>
              <div className="pb-1.5">
                <Estrellas valor={resumen.promedio} tamano="md" />
                <p className="text-xs text-suave">{resumen.total} {resumen.total === 1 ? 'opinión' : 'opiniones'}</p>
              </div>
            </div>
            <ul className="mt-5 space-y-1.5">
              {(['5', '4', '3', '2', '1'] as const).map((n) => {
                const cantidad = resumen.distribucion[n];
                const pct = resumen.total ? (cantidad / resumen.total) * 100 : 0;
                return (
                  <li key={n} className="flex items-center gap-2 text-xs">
                    <span className="flex w-7 items-center gap-0.5 text-suave">
                      {n} <Star className="size-3 fill-current" aria-hidden />
                    </span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-superficie-2">
                      <motion.span
                        className="block h-full rounded-full bg-amber-400"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                      />
                    </span>
                    <span className="w-6 text-right text-suave">{cantidad}</span>
                    <span className="sr-only">opiniones de {n} estrellas</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-4">
            {permiso === 'puede' && usuario && <FormularioResena slug={slug} autor={`${usuario.nombre} ${usuario.apellido[0]}.`} alPublicar={alPublicar} />}
            {permiso === 'invitado' && (
              <p className="rounded-2xl bg-superficie p-4 text-sm text-suave">
                ¿Compraste este producto?{' '}
                <Link href={`/ingresar?volver=/producto/${slug}%23resenas`} className="font-semibold text-marca hover:underline">
                  Ingresa
                </Link>{' '}
                para dejar tu opinión.
              </p>
            )}
            {permiso === 'ya_reseno' && (
              <p className="flex items-center gap-2 rounded-2xl bg-exito-suave p-4 text-sm text-exito">
                <BadgeCheck className="size-5 shrink-0" aria-hidden /> Ya compartiste tu opinión. ¡Gracias!
              </p>
            )}
            {permiso === 'no_puede' && (
              <p className="rounded-2xl bg-superficie p-4 text-sm text-suave">
                Solo pueden opinar quienes ya recibieron este producto.
              </p>
            )}
          </div>
        </div>

        {/* Lista */}
        <div>
          {lista.length > 0 && (
            <div className="mb-4 flex justify-end">
              <label className="flex items-center gap-2 text-sm">
                <span className="text-suave">Ordenar:</span>
                <select
                  value={orden}
                  onChange={(e) => {
                    const o = e.target.value as Orden;
                    setOrden(o);
                    void cargar(o, 1);
                  }}
                  className="rounded-full border border-borde bg-fondo px-3 py-1.5 font-medium outline-none focus:border-marca"
                >
                  <option value="recientes">Más recientes</option>
                  <option value="mejores">Mejor calificadas</option>
                  <option value="peores">Peor calificadas</option>
                </select>
              </label>
            </div>
          )}

          {lista.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-borde px-6 py-12 text-center">
              <MessageSquare className="size-10 text-suave" aria-hidden />
              <p className="mt-3 font-semibold">Aún no hay opiniones</p>
              <p className="text-sm text-suave">Sé el primero en contar tu experiencia.</p>
            </div>
          ) : (
            <ul className={clsx('space-y-4 transition-opacity', cargando && 'opacity-60')}>
              <AnimatePresence initial={false}>
                {lista.map((r) => (
                  <motion.li
                    key={r.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-borde bg-tarjeta p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Estrellas valor={r.calificacion} tamano="md" />
                      <time className="text-xs text-suave" dateTime={r.fecha}>
                        {formatoFecha(r.fecha)}
                      </time>
                    </div>
                    {r.titulo && <h3 className="mt-2 font-semibold">{r.titulo}</h3>}
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-suave">{r.comentario}</p>
                    <p className="mt-3 flex items-center gap-2 text-xs">
                      <span className="font-semibold">{r.autor}</span>
                      {r.compraVerificada && (
                        <span className="flex items-center gap-1 text-exito">
                          <BadgeCheck className="size-3.5" aria-hidden /> Compra verificada
                        </span>
                      )}
                    </p>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}

          {pagina < totalPaginas && (
            <button
              type="button"
              onClick={() => cargar(orden, pagina + 1)}
              disabled={cargando}
              className="mx-auto mt-6 flex items-center gap-2 rounded-full border border-borde px-6 py-2.5 text-sm font-semibold transition hover:border-texto"
            >
              {cargando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
              Ver más opiniones
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function FormularioResena({ slug, autor, alPublicar }: { slug: string; autor: string; alPublicar: (r: Resena) => void }) {
  const [calificacion, setCalificacion] = useState(0);
  const [hover, setHover] = useState(0);
  const [titulo, setTitulo] = useState('');
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ETIQUETAS = ['', 'Muy malo', 'Malo', 'Regular', 'Bueno', '¡Excelente!'];

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (calificacion === 0) return setError('Elige de 1 a 5 estrellas.');
    if (comentario.trim().length < 3) return setError('Cuéntanos un poco más sobre el producto.');
    setEnviando(true);
    setError(null);
    try {
      const r = await api<{ id: number; calificacion: number; titulo: string | null; comentario: string; fecha: string }>(
        `/productos/${slug}/resenas`,
        { metodo: 'POST', cuerpo: { calificacion, titulo: titulo.trim() || undefined, comentario: comentario.trim() } },
      );
      alPublicar({ ...r, autor, compraVerificada: true });
      avisar({ tipo: 'exito', texto: '¡Gracias por tu opinión!' });
    } catch (err) {
      setError(err instanceof ErrorDeApi ? err.message : mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  };

  const campo = 'w-full rounded-xl border border-borde bg-fondo px-3 py-2.5 text-sm outline-none transition focus:border-marca';
  const mostrada = hover || calificacion;

  return (
    <form onSubmit={enviar} className="space-y-3 rounded-3xl border border-marca/30 bg-marca-suave/40 p-5">
      <h3 className="font-semibold">Escribe tu opinión</h3>
      <fieldset>
        <legend className="sr-only">Calificación</legend>
        <div className="flex items-center gap-1" onPointerLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer" onPointerEnter={() => setHover(n)}>
              <input type="radio" name="calificacion" value={n} className="peer sr-only" checked={calificacion === n} onChange={() => setCalificacion(n)} />
              <Star
                className={clsx(
                  'size-8 transition-transform peer-focus-visible:scale-125 hover:scale-110',
                  n <= mostrada ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-borde',
                )}
                aria-hidden
              />
              <span className="sr-only">{n} {n === 1 ? 'estrella' : 'estrellas'}</span>
            </label>
          ))}
          <span className="ml-2 text-sm font-medium text-suave">{ETIQUETAS[mostrada]}</span>
        </div>
      </fieldset>
      <label className="block">
        <span className="sr-only">Título (opcional)</span>
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={100} placeholder="Título (opcional)" className={campo} />
      </label>
      <label className="block">
        <span className="sr-only">Tu opinión</span>
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          maxLength={2000}
          rows={4}
          required
          placeholder="¿Qué te gustó? ¿Qué mejorarías?"
          className={campo}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm font-medium text-marca">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={enviando}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-marca font-semibold text-white transition hover:bg-marca-fuerte active:scale-[0.98] disabled:opacity-60"
      >
        {enviando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
        Publicar opinión
      </button>
    </form>
  );
}
