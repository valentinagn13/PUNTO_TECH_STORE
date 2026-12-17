// Tipos de las respuestas de la API (ver api/README.md).

export type EstadoStock = 'disponible' | 'poco_stock' | 'agotado';
export type EstadoPedido = 'esperando_pago' | 'pendiente' | 'confirmado' | 'en_camino' | 'recibido' | 'cancelado';

export interface TarjetaProducto {
  id: number;
  slug: string;
  nombre: string;
  marca: string;
  marcaSlug: string;
  categoria: string;
  categoriaSlug: string;
  imagen: string | null;
  precioOriginal: number;
  precio: number;
  enOferta: boolean;
  porcentajeDescuento: number;
  ofertaEtiqueta: string | null;
  ofertaFin: string | null;
  ofertaDelDia: boolean;
  stock: number;
  estadoStock: EstadoStock;
  calificacion: number;
  totalResenas: number;
}

export interface Paginado<T> {
  datos: T[];
  paginacion: { pagina: number; porPagina: number; total: number; totalPaginas: number };
}

export interface ListadoProductos extends Paginado<TarjetaProducto> {
  orden: string;
}

export interface CategoriaArbol {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string | null;
  icono: string | null;
  imagenUrl: string | null;
  destacada: boolean;
  totalProductos: number;
  subcategorias: { id: number; nombre: string; slug: string; icono: string | null; totalProductos: number }[];
}

export interface CategoriaDetalle {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string | null;
  icono: string | null;
  imagenUrl: string | null;
  metaTitulo: string;
  metaDescripcion: string | null;
  padre: { nombre: string; slug: string } | null;
  subcategorias: { nombre: string; slug: string; icono: string | null }[];
  filtros: { marcas: { nombre: string; slug: string; total: number }[]; precio: { min: number; max: number } };
}

export interface Inicio {
  categoriasDestacadas: { id: number; nombre: string; slug: string; icono: string | null; imagenUrl: string | null }[];
  ofertasDelDia: { terminaEn: string | null; productos: TarjetaProducto[] };
  masVendidos: TarjetaProducto[];
  recienLlegados: TarjetaProducto[];
  ofertas: TarjetaProducto[];
}

export interface ProductoDetalle {
  id: number;
  sku: string;
  slug: string;
  nombre: string;
  descripcionCorta: string;
  descripcion: string;
  especificaciones: Record<string, string>;
  garantiaMeses: number;
  marca: { nombre: string; slug: string };
  categoria: { nombre: string; slug: string };
  imagenes: { url: string; alt: string | null; credito: string | null }[];
  precioOriginal: number;
  precio: number;
  enOferta: boolean;
  porcentajeDescuento: number;
  oferta: { etiqueta: string | null; terminaEn: string | null; delDia: boolean } | null;
  stock: number;
  estadoStock: EstadoStock;
  calificacion: { promedio: number; total: number; distribucion: Record<'1' | '2' | '3' | '4' | '5', number> };
  puedeResenar: boolean | null;
  yaReseno: boolean | null;
  seo: { titulo: string | null; descripcion: string | null; imagen: string | null };
  relacionados: TarjetaProducto[];
}

export interface Resena {
  id: number;
  calificacion: number;
  titulo: string | null;
  comentario: string;
  autor: string;
  fecha: string;
  compraVerificada: boolean;
}

export interface Usuario {
  id: number;
  username: string;
  email: string;
  nombre: string;
  apellido: string;
  telefono: string | null;
  rol: 'cliente' | 'admin';
}

export interface Sesion {
  accessToken: string;
  expiraEn: string;
  usuario: Usuario;
}

export interface LineaCarrito {
  productoId: number;
  slug: string | null;
  nombre: string | null;
  marca: string | null;
  imagen: string | null;
  cantidad: number;
  precioOriginal: number | null;
  precioUnitario: number | null;
  subtotal: number | null;
  stock: number;
  estadoStock: EstadoStock | null;
  problema: string | null;
}

export interface ResumenCarrito {
  items: LineaCarrito[];
  unidades: number;
  subtotal: number;
  ahorro: number;
  costoEnvio: number;
  total: number;
  puedeComprar: boolean;
}

export interface Direccion {
  id: number;
  alias: string;
  destinatario: string;
  departamento: string;
  ciudad: string;
  direccion: string;
  barrio: string | null;
  telefono: string;
  indicaciones: string | null;
  esPrincipal: boolean;
}

export interface PedidoResumen {
  codigo: string;
  estado: EstadoPedido;
  estadoEtiqueta: string;
  total: number;
  unidades: number;
  ciudad: string;
  fecha: string;
  ultimoCambio: string | null;
  productos: { nombre: string; cantidad: number; imagen: string | null }[];
}

export interface PedidoDetalle {
  codigo: string;
  estado: EstadoPedido;
  estadoEtiqueta: string;
  metodoPago: string;
  puedeCancelar: boolean;
  fecha: string;
  actualizado: string;
  envio: {
    destinatario: string;
    departamento: string;
    ciudad: string;
    direccion: string;
    barrio: string | null;
    telefono: string;
    indicaciones: string | null;
  };
  items: {
    productoId: number;
    nombre: string;
    sku: string;
    cantidad: number;
    precioOriginal: number;
    precioUnitario: number;
    subtotal: number;
    slug: string | null;
    imagen: string | null;
    puedeResenar: boolean;
  }[];
  subtotal: number;
  descuento: number;
  costoEnvio: number;
  total: number;
  notas: string | null;
  pago: { metodo: string; estado: string; monto: number; pagadoEn: string | null; expiraEn: string | null } | null;
  historial: { estado: EstadoPedido; etiqueta: string; nota: string | null; fecha: string }[];
}

export interface ConfigTienda {
  nombre: string;
  moneda: string;
  costoEnvio: number;
  whatsapp: string;
  metodosPago: { id: MetodoPago; nombre: string }[];
  /** Minutos que se reserva el stock mientras se paga en línea. */
  minutosParaPagar: number;
  departamentos: string[];
}

export type MetodoPago = 'bold' | 'contra_entrega' | 'whatsapp';

/** Datos firmados por la API para abrir la pasarela de Bold. */
export interface IntentoPagoBold {
  script: string;
  apiKey: string;
  orderId: string;
  amount: number;
  currency: 'COP';
  integritySignature: string;
  description: string;
  /** Solo con un dominio https (Bold rechaza localhost). */
  redirectionUrl: string | null;
  customerData: { email: string; fullName: string; phone: string; dialCode: string };
  expiraEn: string;
}

export interface EstadoPagoPedido {
  estadoPedido: EstadoPedido;
  pago: { estado: string; expiraEn: string | null; ultimoEstadoPasarela: string | null; pagadoEn: string | null } | null;
}

/** Cuerpo de error de la API: { error: { codigo, mensaje, detalles? } } */
export interface CuerpoError {
  error: { codigo: string; mensaje: string; detalles?: { campo?: string; mensaje: string }[] | unknown };
}

export interface CuponAplicado {
  codigo: string;
  descuento: number;
  subtotal: number;
  costoEnvio: number;
  total: number;
}
