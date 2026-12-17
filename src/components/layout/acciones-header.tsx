'use client';
// Botones de la derecha del header: modo oscuro, cuenta y carrito con contador.
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Heart, LogOut, Moon, Package, ShoppingCart, Sun, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useHidratado, useModoOscuro } from '@/lib/hooks';
import { useUnidadesCarrito } from '@/stores/carrito';
import { useSesion } from '@/stores/sesion';
import { avisar } from '@/stores/avisos';

const botonIcono =
  'relative flex size-10 items-center justify-center rounded-full text-texto transition hover:bg-superficie active:scale-90';

export function AccionesHeader() {
  return (
    <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
      <BotonTema />
      <MenuUsuario />
      <BotonCarrito />
    </div>
  );
}

export function BotonTema() {
  // El tema real ya lo aplicó el script del <head>; aquí solo se lee.
  const oscuro = useModoOscuro();

  const alternar = () => {
    const nuevo = !document.documentElement.classList.contains('dark');
    const aplicar = () => {
      document.documentElement.classList.toggle('dark', nuevo);
      localStorage.setItem('pt-tema', nuevo ? 'oscuro' : 'claro');
    };
    // Transición suave del tema donde el navegador lo soporte.
    if ('startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(aplicar);
    } else aplicar();
  };

  return (
    <button
      type="button"
      onClick={alternar}
      className={botonIcono}
      aria-label={oscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
      title={oscuro ? 'Modo claro' : 'Modo oscuro'}
    >
      <Sun className="size-5 scale-0 rotate-90 transition-transform duration-300 dark:scale-100 dark:rotate-0" aria-hidden />
      <Moon className="absolute size-5 scale-100 rotate-0 transition-transform duration-300 dark:scale-0 dark:-rotate-90" aria-hidden />
    </button>
  );
}

function MenuUsuario() {
  const { estado, usuario, salir } = useSesion();
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const cerrar = (e: PointerEvent) => !caja.current?.contains(e.target as Node) && setAbierto(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('pointerdown', cerrar);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', cerrar);
      document.removeEventListener('keydown', esc);
    };
  }, [abierto]);

  if (estado === 'cargando') return <span className="mx-1 hidden h-9 w-24 skeleton sm:block" aria-hidden />;

  if (estado === 'invitado' || !usuario) {
    return (
      <Link
        href="/ingresar"
        className="flex h-10 items-center gap-2 rounded-full px-2 text-sm font-medium transition hover:bg-superficie sm:px-3"
      >
        <User className="size-5" aria-hidden />
        <span className="hidden leading-tight lg:block">
          <span className="block text-[11px] font-normal text-suave">Hola,</span>
          Ingresa o regístrate
        </span>
        <span className="sr-only lg:hidden">Ingresar o registrarse</span>
      </Link>
    );
  }

  const opcion = 'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition hover:bg-superficie';
  return (
    <div ref={caja} className="relative">
      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        aria-expanded={abierto}
        aria-haspopup="menu"
        className="flex h-10 items-center gap-2 rounded-full px-2 text-sm font-medium transition hover:bg-superficie sm:px-3"
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-marca text-xs font-bold uppercase text-white">
          {usuario.nombre[0]}
        </span>
        <span className="hidden max-w-28 truncate lg:block">{usuario.nombre}</span>
        <ChevronDown className={`hidden size-4 transition-transform lg:block ${abierto ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <AnimatePresence>
        {abierto && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.14 }}
            className="absolute right-0 top-full z-50 mt-2 w-60 origin-top-right rounded-2xl border border-borde bg-tarjeta p-2 shadow-tarjeta"
          >
            <p className="px-3 py-2 text-sm">
              <span className="block font-semibold">
                {usuario.nombre} {usuario.apellido}
              </span>
              <span className="block truncate text-xs text-suave">{usuario.email}</span>
            </p>
            <hr className="my-1 border-borde" />
            <Link href="/pedidos" role="menuitem" className={opcion} onClick={() => setAbierto(false)}>
              <Package className="size-4 text-suave" aria-hidden /> Mis pedidos
            </Link>
            <Link href="/favoritos" role="menuitem" className={opcion} onClick={() => setAbierto(false)}>
              <Heart className="size-4 text-suave" aria-hidden /> Favoritos
            </Link>
            <hr className="my-1 border-borde" />
            <button
              type="button"
              role="menuitem"
              className={`${opcion} text-marca`}
              onClick={async () => {
                setAbierto(false);
                await salir();
                avisar({ tipo: 'info', texto: 'Cerraste sesión. ¡Vuelve pronto!' });
                router.push('/');
              }}
            >
              <LogOut className="size-4" aria-hidden /> Cerrar sesión
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BotonCarrito() {
  const unidades = useUnidadesCarrito();
  // El contador depende de localStorage: se muestra después de hidratar.
  const n = useHidratado() ? unidades : 0;

  return (
    <Link href="/carrito" className={botonIcono} aria-label={`Carrito, ${n} ${n === 1 ? 'producto' : 'productos'}`}>
      <ShoppingCart className="size-5" aria-hidden />
      <AnimatePresence>
        {n > 0 && (
          <motion.span
            key={n}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 18 }}
            className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-marca px-1 text-[11px] font-bold text-white ring-2 ring-fondo"
            aria-hidden
          >
            {n > 99 ? '99+' : n}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}
