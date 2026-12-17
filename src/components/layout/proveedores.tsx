'use client';
// Arranque del lado del cliente: recupera la sesión (si había) al cargar la tienda.
import { useEffect } from 'react';
import { useSesion } from '@/stores/sesion';

export function Proveedores() {
  const iniciar = useSesion((s) => s.iniciar);
  useEffect(() => {
    void iniciar();
  }, [iniciar]);
  return null;
}
