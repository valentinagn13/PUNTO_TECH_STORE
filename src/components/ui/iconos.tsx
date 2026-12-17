// Íconos de marcas que lucide no incluye, y el mapa de íconos de categorías
// (la BD guarda el nombre del ícono de lucide, ej. "gamepad-2").
import {
  Activity,
  BatteryCharging,
  Cable,
  Cast,
  Cctv,
  Cpu,
  Gamepad,
  Gamepad2,
  HardDrive,
  Headphones,
  HouseWifi,
  Keyboard,
  Laptop,
  Lightbulb,
  Mic,
  Monitor,
  Mouse,
  PlugZap,
  Router,
  Shield,
  Smartphone,
  Speaker,
  Tablet,
  Tv,
  Watch,
  type LucideIcon,
} from 'lucide-react';
import type { SVGProps } from 'react';

const ICONOS_CATEGORIA: Record<string, LucideIcon> = {
  smartphone: Smartphone,
  cable: Cable,
  headphones: Headphones,
  laptop: Laptop,
  'gamepad-2': Gamepad2,
  'house-wifi': HouseWifi,
  watch: Watch,
  tablet: Tablet,
  tv: Tv,
  'plug-zap': PlugZap,
  'battery-charging': BatteryCharging,
  shield: Shield,
  speaker: Speaker,
  monitor: Monitor,
  mouse: Mouse,
  'hard-drive': HardDrive,
  gamepad: Gamepad,
  keyboard: Keyboard,
  mic: Mic,
  lightbulb: Lightbulb,
  cctv: Cctv,
  router: Router,
  activity: Activity,
  cast: Cast,
};

export function IconoCategoria({ nombre, className }: { nombre: string | null; className?: string }) {
  const Icono = (nombre && ICONOS_CATEGORIA[nombre]) || Cpu;
  return <Icono className={className} aria-hidden />;
}

export function IconoWhatsApp(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.05 21.5h-.01a9.4 9.4 0 0 1-4.79-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.38 9.38 0 0 1-1.44-5c0-5.19 4.23-9.42 9.43-9.42 2.52 0 4.88.98 6.66 2.77a9.36 9.36 0 0 1 2.76 6.66c0 5.2-4.23 9.42-9.43 9.42Zm8.03-17.45A11.27 11.27 0 0 0 12.05.73C5.79.73.7 5.82.7 12.08c0 2 .52 3.95 1.52 5.67L.6 23.62l6-1.57a11.32 11.32 0 0 0 5.43 1.38h.01c6.25 0 11.34-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.03Z" />
    </svg>
  );
}

export function IconoInstagram(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

export function IconoFacebook(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M13.5 21v-7.5h2.53l.38-2.93H13.5V8.7c0-.85.24-1.43 1.45-1.43h1.55V4.65a20.6 20.6 0 0 0-2.26-.12c-2.24 0-3.77 1.37-3.77 3.88v2.16H7.94v2.93h2.53V21h3.03Z" />
    </svg>
  );
}

export function IconoTikTok(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M16.6 5.82A4.3 4.3 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1-2.6-2.6c0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64A5.7 5.7 0 0 0 9.85 21a5.7 5.7 0 0 0 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
    </svg>
  );
}
