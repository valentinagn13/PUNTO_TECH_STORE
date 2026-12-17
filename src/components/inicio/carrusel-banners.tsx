'use client';
// Carrusel principal del inicio (estilo marketplace): cambia solo cada 6 s,
// se pausa al pasar el mouse o enfocar, se desliza con el dedo y tiene
// flechas y puntos. Sin autoavance si el usuario prefiere menos movimiento.
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { clsx } from 'clsx';
import { useCallback, useEffect, useState } from 'react';

export interface Banner {
  id: string;
  etiqueta: string;
  titulo: string;
  resaltado: string;
  texto: string;
  cta: string;
  href: string;
  imagenes: { src: string; alt: string }[];
  tema: 'negro' | 'rojo' | 'grafito';
}

const FONDOS: Record<Banner['tema'], string> = {
  negro: 'bg-[radial-gradient(ellipse_at_75%_40%,#5a0008_0%,#0b0b0c_55%)]',
  rojo: 'bg-[linear-gradient(120deg,#e60012_0%,#a3000d_55%,#3d0005_100%)]',
  grafito: 'bg-[radial-gradient(ellipse_at_80%_50%,#2b2b31_0%,#0b0b0c_65%)]',
};
const DURACION = 6000;

export function CarruselBanners({ banners }: { banners: Banner[] }) {
  const [[indice, direccion], setPagina] = useState<[number, number]>([0, 0]);
  const [pausado, setPausado] = useState(false);
  const reducido = useReducedMotion();
  const total = banners.length;

  const ir = useCallback(
    (nuevo: number, dir: number) => setPagina([((nuevo % total) + total) % total, dir]),
    [total],
  );

  useEffect(() => {
    if (pausado || reducido || total < 2) return;
    const t = setTimeout(() => ir(indice + 1, 1), DURACION);
    return () => clearTimeout(t);
  }, [indice, pausado, reducido, total, ir]);

  const alSoltar = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) ir(indice + 1, 1);
    else if (info.offset.x > 60 || info.velocity.x > 400) ir(indice - 1, -1);
  };

  const b = banners[indice]!;

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Promociones destacadas"
      className="relative overflow-hidden rounded-3xl"
      onPointerEnter={() => setPausado(true)}
      onPointerLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') ir(indice + 1, 1);
        if (e.key === 'ArrowLeft') ir(indice - 1, -1);
      }}
    >
      <div className="relative h-[420px] sm:h-[360px] lg:h-[400px]">
        <AnimatePresence initial={false} custom={direccion}>
          <motion.div
            key={b.id}
            custom={direccion}
            variants={{
              entra: (d: number) => ({ x: d >= 0 ? '100%' : '-100%', opacity: 0.6 }),
              centro: { x: 0, opacity: 1 },
              sale: (d: number) => ({ x: d >= 0 ? '-30%' : '30%', opacity: 0 }),
            }}
            initial="entra"
            animate="centro"
            exit="sale"
            transition={{ x: { type: 'spring', stiffness: 260, damping: 32 }, opacity: { duration: 0.3 } }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={alSoltar}
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`${indice + 1} de ${total}: ${b.titulo} ${b.resaltado}`}
            className={clsx('absolute inset-0 flex cursor-grab text-white active:cursor-grabbing', FONDOS[b.tema])}
          >
            {/* Retícula decorativa */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:40px_40px]"
              aria-hidden
            />
            <div className="relative z-10 flex w-full flex-col justify-center gap-3 px-6 pb-36 pt-8 sm:w-3/5 sm:px-12 sm:pb-8 lg:px-16">
              <span className="w-fit rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest backdrop-blur">
                {b.etiqueta}
              </span>
              <h2 className="font-display text-3xl font-extrabold leading-[1.05] sm:text-4xl lg:text-5xl">
                {b.titulo}{' '}
                <span className={b.tema === 'rojo' ? 'text-black' : 'text-marca'}>{b.resaltado}</span>
              </h2>
              <p className="max-w-md text-sm text-white/80 sm:text-base">{b.texto}</p>
              <Link
                href={b.href}
                draggable={false}
                className={clsx(
                  'group mt-2 inline-flex w-fit items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition active:scale-95',
                  b.tema === 'rojo' ? 'bg-black text-white hover:bg-zinc-900' : 'bg-marca text-white hover:bg-marca-fuerte',
                )}
              >
                {b.cta}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>

            {/* Fotos de producto como tarjetas superpuestas */}
            <div className="pointer-events-none absolute bottom-6 right-4 flex items-end sm:inset-y-0 sm:right-10 sm:my-auto sm:h-fit lg:right-16">
              {/* Orden visual: secundaria · principal (al frente) · terciaria */}
              {[1, 0, 2]
                .filter((i) => b.imagenes[i])
                .map((i, posicion) => {
                  const img = b.imagenes[i]!;
                  return (
                    <motion.div
                      key={img.src}
                      initial={{ y: 30, opacity: 0, rotate: 0 }}
                      animate={{ y: 0, opacity: 1, rotate: [-8, 4, -3][i] }}
                      transition={{ delay: 0.15 + i * 0.1, type: 'spring', stiffness: 200, damping: 20 }}
                      className={clsx(
                        'relative overflow-hidden rounded-2xl bg-white shadow-2xl shadow-black/50 ring-4 ring-white/10',
                        i === 0 ? 'z-20 size-32 sm:size-48 lg:size-56' : 'z-10 size-24 sm:size-36 lg:size-44',
                        posicion > 0 && '-ml-8 sm:-ml-12',
                        i === 1 && 'mb-10 sm:mb-16',
                        i === 2 && 'hidden sm:block',
                      )}
                    >
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="(min-width: 1024px) 224px, (min-width: 640px) 192px, 128px"
                        priority={indice === 0 && i === 0}
                        className="object-cover"
                        draggable={false}
                      />
                    </motion.div>
                  );
                })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            onClick={() => ir(indice - 1, -1)}
            className="absolute left-3 top-1/2 z-20 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30 sm:flex"
            aria-label="Promoción anterior"
          >
            <ChevronLeft className="size-6" />
          </button>
          <button
            type="button"
            onClick={() => ir(indice + 1, 1)}
            className="absolute right-3 top-1/2 z-20 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30 sm:flex"
            aria-label="Promoción siguiente"
          >
            <ChevronRight className="size-6" />
          </button>
          <div className="absolute bottom-4 left-6 z-20 flex gap-2 sm:left-1/2 sm:-translate-x-1/2">
            {banners.map((x, i) => (
              <button
                key={x.id}
                type="button"
                onClick={() => ir(i, i > indice ? 1 : -1)}
                aria-label={`Ir a la promoción ${i + 1}`}
                aria-current={i === indice}
                className="relative h-1.5 overflow-hidden rounded-full bg-white/30 transition-all"
                style={{ width: i === indice ? 32 : 12 }}
              >
                {i === indice && (
                  <motion.span
                    key={`${indice}-${pausado}`}
                    className="absolute inset-y-0 left-0 bg-white"
                    initial={{ width: pausado || reducido ? '100%' : '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: pausado || reducido ? 0 : DURACION / 1000, ease: 'linear' }}
                  />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
