'use client';
// Hooks pequeños para leer estado del navegador sin "setState dentro de efectos".
import { useSyncExternalStore } from 'react';

const sinSuscripcion = () => () => {};

/** true solo en el navegador ya hidratado (en el servidor y la hidratación: false). */
export const useHidratado = () =>
  useSyncExternalStore(
    sinSuscripcion,
    () => true,
    () => false,
  );

/** ¿Está activo el modo oscuro? Observa la clase "dark" de <html>. */
export const useModoOscuro = () =>
  useSyncExternalStore(
    (avisar) => {
      const obs = new MutationObserver(avisar);
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      return () => obs.disconnect();
    },
    () => document.documentElement.classList.contains('dark'),
    () => null,
  );
