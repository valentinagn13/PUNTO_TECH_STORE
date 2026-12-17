'use client';
// Botón flotante de WhatsApp. En el carrito, el mensaje incluye el detalle
// del pedido (productos, cantidades y total); en el resto, un saludo.
import { motion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useCarrito } from '@/stores/carrito';
import { SITIO } from '@/lib/formato';
import { enlaceWhatsApp, MENSAJE_INICIAL, mensajePedido } from '@/lib/whatsapp';
import { IconoWhatsApp } from '@/components/ui/iconos';

export function BotonWhatsApp() {
  const ruta = usePathname();
  const resumen = useCarrito((s) => s.resumen);
  const conPedido = ruta === '/carrito' && resumen !== null && resumen.subtotal > 0;
  const href = enlaceWhatsApp(conPedido ? mensajePedido(resumen, SITIO) : MENSAJE_INICIAL);

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={conPedido ? 'Enviar mi pedido por WhatsApp' : 'Escríbenos por WhatsApp'}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.6, type: 'spring', stiffness: 260, damping: 18 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white shadow-lg shadow-black/20 sm:bottom-6 sm:right-6"
    >
      {/* Pulso sutil para llamar la atención sin molestar. */}
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366] opacity-30 [animation-duration:2.5s]" aria-hidden />
      <IconoWhatsApp className="size-7" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-48 group-hover:pr-1 sm:inline">
        {conPedido ? 'Pedir por WhatsApp' : '¿Te ayudamos?'}
      </span>
    </motion.a>
  );
}
