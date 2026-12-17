// Enlaces de WhatsApp con mensaje prellenado (wa.me funciona en celular y PC).
import { pesos, WHATSAPP } from './formato';
import type { PedidoDetalle, ResumenCarrito } from './tipos';

export const enlaceWhatsApp = (mensaje: string) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;

export const MENSAJE_INICIAL = '¡Hola, Punto Tech! 👋 Quiero más información sobre sus productos.';

/** Mensaje rápido con el detalle del carrito (sin cuenta): el pedido no queda registrado. */
export function mensajePedido(c: ResumenCarrito, sitio?: string) {
  const lineas = c.items
    .filter((i) => i.problema === null && i.nombre)
    .map((i) => `• ${i.cantidad} × ${i.nombre} — ${pesos(i.subtotal)}`);
  return [
    '¡Hola, Punto Tech! 👋 Quiero hacer este pedido:',
    '',
    ...lineas,
    '',
    `Subtotal: ${pesos(c.subtotal)}`,
    `Envío: ${pesos(c.costoEnvio)}`,
    `*Total: ${pesos(c.total)}*`,
    '',
    'Pago contra entrega. Mis datos de envío son:',
    'Nombre:',
    'Ciudad:',
    'Dirección:',
    ...(sitio ? ['', `(Enviado desde ${sitio})`] : []),
  ].join('\n');
}

export const mensajeProducto = (nombre: string, precio: number, url: string) =>
  `¡Hola, Punto Tech! 👋 Me interesa el ${nombre} (${pesos(precio)}). ¿Está disponible?\n${url}`;

/** Mensaje de un pedido ya registrado en la tienda (pedido por WhatsApp). */
export function mensajePedidoRegistrado(p: PedidoDetalle) {
  const e = p.envio;
  return [
    `¡Hola, Punto Tech! 👋 Acabo de hacer el pedido *${p.codigo}* en la tienda:`,
    '',
    ...p.items.map((i) => `• ${i.cantidad} × ${i.nombre} — ${pesos(i.subtotal)}`),
    '',
    `Subtotal: ${pesos(p.subtotal)}`,
    ...(p.descuento > 0 ? [`Descuento: -${pesos(p.descuento)}`] : []),
    `Envío: ${pesos(p.costoEnvio)}`,
    `*Total: ${pesos(p.total)}*`,
    '',
    '*Envío a:*',
    e.destinatario,
    `${e.direccion}${e.barrio ? `, ${e.barrio}` : ''}`,
    `${e.ciudad}, ${e.departamento}`,
    `Cel. ${e.telefono}`,
    ...(e.indicaciones ? [`Indicaciones: ${e.indicaciones}`] : []),
    ...(p.notas ? ['', `Notas: ${p.notas}`] : []),
    '',
    '¿Cómo puedo hacer el pago?',
  ].join('\n');
}
