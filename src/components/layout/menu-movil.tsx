'use client';
// Menú lateral para celulares: categorías (con subcategorías plegables),
// ofertas, pedidos y cuenta.
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Flame, Heart, Menu, Package, User, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconoCategoria } from '@/components/ui/iconos';
import { useHidratado } from '@/lib/hooks';
import type { CategoriaArbol } from '@/lib/tipos';
import { useSesion } from '@/stores/sesion';
import { Logo } from './logo';

export function MenuMovil({ categorias }: { categorias: CategoriaArbol[] }) {
  const [abierto, setAbierto] = useState(false);
  const [expandida, setExpandida] = useState<number | null>(null);
  const usuario = useSesion((s) => s.usuario);
  const hidratado = useHidratado();
  const cerrar = () => setAbierto(false);

  // Bloquea el scroll del fondo y permite cerrar con Esc.
  useEffect(() => {
    if (!abierto) return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('keydown', esc);
    return () => {
      document.body.style.overflow = previo;
      document.removeEventListener('keydown', esc);
    };
  }, [abierto]);

  const enlace = 'flex items-center gap-3 rounded-xl px-3 py-3 font-medium transition hover:bg-superficie';

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="-ml-2 flex size-10 items-center justify-center rounded-full transition hover:bg-superficie md:hidden"
        aria-label="Abrir menú"
        aria-expanded={abierto}
      >
        <Menu className="size-6" />
      </button>

      {/* Va en un portal a <body>: el header tiene backdrop-filter, que vuelve
          a los hijos "fixed" relativos al header (el menú quedaba recortado a
          su altura y debajo del contenido de la página). */}
      {hidratado &&
        createPortal(
          <AnimatePresence>
            {abierto && (
              <div className="fixed inset-0 z-[70] md:hidden" role="dialog" aria-modal="true" aria-label="Menú">
                <motion.div
                  className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={cerrar}
                />
                <motion.nav
                  className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-fondo shadow-2xl"
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', stiffness: 380, damping: 38 }}
                >
                  <div className="flex h-16 items-center justify-between border-b border-borde px-4">
                    <span onClick={cerrar}>
                      <Logo />
                    </span>
                    <button
                      type="button"
                      onClick={cerrar}
                      className="flex size-10 items-center justify-center rounded-full hover:bg-superficie"
                      aria-label="Cerrar menú"
                      autoFocus
                    >
                      <X className="size-6" />
                    </button>
                  </div>
    
                  <div className="flex-1 overflow-y-auto p-3">
                    <Link href={usuario ? '/pedidos' : '/ingresar'} onClick={cerrar} className={`${enlace} bg-superficie`}>
                      <User className="size-5 text-marca" aria-hidden />
                      {usuario ? `Hola, ${usuario.nombre}` : 'Ingresa o regístrate'}
                    </Link>
                    <Link href="/ofertas" onClick={cerrar} className={`${enlace} text-marca`}>
                      <Flame className="size-5" aria-hidden /> Ofertas
                    </Link>
                    <Link href="/pedidos" onClick={cerrar} className={enlace}>
                      <Package className="size-5 text-suave" aria-hidden /> Mis pedidos
                    </Link>
                    <Link href="/favoritos" onClick={cerrar} className={enlace}>
                      <Heart className="size-5 text-suave" aria-hidden /> Favoritos
                    </Link>
    
                    <p className="mb-1 mt-4 px-3 text-xs font-semibold uppercase tracking-wider text-suave">Categorías</p>
                    <ul>
                      {categorias.map((c) => (
                        <li key={c.id}>
                          <div className="flex items-center">
                            <Link href={`/categoria/${c.slug}`} onClick={cerrar} className={`${enlace} flex-1`}>
                              <IconoCategoria nombre={c.icono} className="size-5 text-suave" />
                              {c.nombre}
                            </Link>
                            {c.subcategorias.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setExpandida(expandida === c.id ? null : c.id)}
                                className="flex size-11 items-center justify-center rounded-xl hover:bg-superficie"
                                aria-label={`Subcategorías de ${c.nombre}`}
                                aria-expanded={expandida === c.id}
                              >
                                <ChevronDown className={`size-5 transition-transform ${expandida === c.id ? 'rotate-180' : ''}`} />
                              </button>
                            )}
                          </div>
                          <AnimatePresence initial={false}>
                            {expandida === c.id && (
                              <motion.ul
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden pl-11"
                              >
                                {c.subcategorias.map((s) => (
                                  <li key={s.id}>
                                    <Link
                                      href={`/categoria/${s.slug}`}
                                      onClick={cerrar}
                                      className="block rounded-lg px-3 py-2 text-sm text-suave hover:bg-superficie hover:text-texto"
                                    >
                                      {s.nombre}
                                    </Link>
                                  </li>
                                ))}
                              </motion.ul>
                            )}
                          </AnimatePresence>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.nav>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
