'use client';
// Mientras se cargan nuevos filtros, el listado actual se atenúa (en lugar de
// desaparecer) para que el cambio se sienta inmediato.
import { useRouter } from 'next/navigation';
import { createContext, useContext, useTransition, type ReactNode } from 'react';

const Contexto = createContext<{ pendiente: boolean; navegar: (href: string) => void }>({
  pendiente: false,
  navegar: () => {},
});

export function TransicionCatalogo({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const navegar = (href: string) => iniciar(() => router.push(href, { scroll: false }));
  return <Contexto.Provider value={{ pendiente, navegar }}>{children}</Contexto.Provider>;
}

export const useNavegacionCatalogo = () => useContext(Contexto);

export function ZonaResultados({ children }: { children: ReactNode }) {
  const { pendiente } = useNavegacionCatalogo();
  return (
    <div aria-busy={pendiente} className={`transition-opacity duration-200 ${pendiente ? 'pointer-events-none opacity-50' : ''}`}>
      {children}
    </div>
  );
}
