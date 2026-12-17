// Descarga fotos reales de muestra para los productos desde Wikimedia Commons
// (licencias libres: CC0, dominio público, CC BY, CC BY-SA), las recorta en
// cuadrado, las optimiza a WebP y genera:
//   public/img/productos/<sku>-<n>.webp
//   scripts/imagenes-productos.json        (manifiesto con créditos)
//   ../database/sql/03b_imagenes.sql       (INSERT de imágenes con su crédito)
//
// Son imágenes DE MUESTRA: antes de lanzar la tienda conviene reemplazarlas por
// fotos propias de los productos.
//
// Uso: node scripts/descargar-imagenes.mjs [--solo SKU1,SKU2] [--sin-descarga]
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import sharp from 'sharp';

const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'PuntoTechSampleImages/1.0 (sample catalog images)';
const DESTINO = 'public/img/productos';
const MANIFIESTO = 'scripts/imagenes-productos.json';
const POR_PRODUCTO = 3;

// SKU → categorías de Commons a probar, en orden de preferencia.
const FUENTES = {
  'SAM-S25U-256': ['Samsung Galaxy S25 Ultra', 'Samsung Galaxy S24 Ultra', 'Samsung Galaxy S25'],
  'APL-IP16P-128': ['IPhone 16 Pro', 'IPhone 16 Pro Max', 'IPhone 15 Pro'],
  'XIA-15-512': ['Xiaomi 15', 'Xiaomi 14', 'Xiaomi 13'],
  'SAM-A56-256': ['Samsung Galaxy A56 5G', 'Samsung Galaxy A55 5G', 'Samsung Galaxy A54 5G'],
  'XIA-RN14P-256': ['Redmi Note 14 Pro 5G', 'Redmi Note 14 Pro', 'Redmi Note 13 Pro 5G', 'Redmi Note 13 Pro', 'Redmi Note 12 Pro'],
  'MOT-E50F-256': ['Motorola Edge 50 Fusion', 'Motorola Edge 50', 'Motorola Edge 40', 'Motorola Edge 30'],
  'HON-400L-256': ['Honor 400 Lite', 'Honor 400', 'Honor 200', 'Honor 90', 'Honor Magic5 Lite'],
  'SAM-A16-128': ['Samsung Galaxy A16', 'Samsung Galaxy A15', 'Samsung Galaxy A14', 'Samsung Galaxy A13'],
  'MOT-G05-128': ['Motorola Moto G Play (2024)', 'Motorola Moto G54 5G', 'Motorola Moto G35 5G', 'Motorola Moto G31', 'Motorola Moto G'],
  'XIA-RA5-128': ['Redmi A5', 'Redmi A3', 'Redmi A2', 'Redmi A1'],
  'XIA-RN13-128': ['Redmi Note 13', 'Redmi Note 13 4G', 'Redmi Note 12'],
  'SAM-CARG45': ['Samsung chargers', 'USB-C chargers', 'Mobile phone chargers'],
  'ANK-NANO-65': ['USB chargers', 'Xiaomi power adapters', 'Anker Innovations'],
  'UGR-CBL-C2C': ['USB-C cables', 'USB Type-C cables', 'USB-C connectors'],
  'APL-CBL-CL1': ['Lightning cables', 'Lightning (connector)'],
  'XIA-PB-20K': ['Xiaomi powerbanks', 'Powerbanks'],
  'ANK-PB-MAG': ['Anker powerbanks', 'Anker PowerCore 10000', 'Anker Astro Slim2', 'Powerbanks'],
  'SPG-UH-IP16P': ['Mobile phone covers', 'Mobile phone accessories'],
  'APL-APP2': ['AirPods Pro (2nd generation)', 'AirPods Pro'],
  'SON-WH1000XM5': ['Sony headphones', 'Sony MDR-7506', 'Sony WH-CH500'],
  'SAM-BUDS3P': ['Samsung Galaxy Buds3 Pro', 'Samsung Galaxy Buds3', 'Samsung Galaxy Buds2 Pro', 'Samsung Galaxy Buds Pro', 'Samsung Galaxy Buds'],
  'XIA-BUDS6A': ['Xiaomi headphones', 'Anker in-ear headphones'],
  'JBL-T520BT': ['JBL headphones', 'JBL Tune', 'Bluetooth headphones'],
  'JBL-FLIP7': ['JBL Flip 3 Bluetooth speaker', 'Bluetooth speakers from JBL', 'JBL speakers'],
  'JBL-GO4': ['JBL GO2', 'JBL GO Bluetooth speaker', 'Bluetooth speakers from JBL'],
  'SON-ULTF1': ['Sony ULT Field 1', 'Sony Bluetooth speakers', 'Sony speakers', 'Bluetooth speakers'],
  'LEN-IPS5-R7': ['Lenovo Ideapad 3', 'Lenovo laptops'],
  'HP-15-I5': ['HP Pavilion 15-n265ss', 'HP Pavilion laptops'],
  'ASU-TUFA15': ['ASUS ROG laptops', 'ASUS laptops'],
  'APL-MBA13-M4': ['MacBook Air (M4)', 'MacBook Air (M3)', 'MacBook Air (M2)', 'MacBook Air (Apple silicon)', 'MacBook Air'],
  'LG-27MR400': ['LG monitors', 'LG computer monitors', 'LCD computer monitors'],
  'SAM-ODYG5-27': ['Samsung Odyssey', 'Samsung Odyssey monitors', 'Samsung monitors', 'Curved monitors'],
  'LOG-MXM3S': ['Logitech MX Master 3S', 'Logitech MX Master 3', 'Logitech MX Master'],
  'LOG-MK235': ['Logitech keyboards', 'Logitech computer keyboards', 'Wireless keyboards'],
  'KIN-NV3-1TB': ['M.2 solid-state drives', 'M.2 2280 cards', 'Solid-state drives'],
  'SAN-UF-128': ['SanDisk USB flash drives', 'SanDisk Ultra', 'USB flash drives'],
  'SON-PS5S-DIG': ['PlayStation 5 Slim', 'PlayStation 5 Digital Edition', 'PlayStation 5'],
  'NIN-SW2': ['Nintendo Switch 2'],
  'MIC-XSS-512': ['Xbox Series S', 'Xbox Series X and Series S'],
  'SON-DS5-WH': ['DualSense', 'DualSense controllers', 'PlayStation 5 controllers'],
  'RED-K552': ['Mechanical computer keyboards', 'Gaming keyboards'],
  'HYP-CLOUD3': ['HyperX Cloud', 'HyperX headsets', 'HyperX', 'Gaming headsets'],
  'RED-M711': ['Computer mice on black background', 'Computer mice with USB connector', 'Computer mice with white background'],
  'AMZ-ECHO5': ['Amazon Echo Dot (5th generation)', 'Amazon Echo Dot', 'Amazon Echo'],
  'XIA-BULB-ESS': ['Xiaomi Mi Smart LED Bulb', 'Smart light bulbs', 'Smart lighting', 'RGB LED bulbs'],
  'EZV-C6N': ['EZVIZ', 'EZVIZ cameras', 'Pan-tilt cameras', 'IP cameras'],
  'XIA-C500P': ['Xiaomi security cameras', 'Xiaomi Mi Home Security Camera', 'Xiaomi Mi Home Security Camera 360°', 'IP cameras'],
  'TPL-ARCHC6': ['TP-Link Archer C9', 'TP-Link Wi-Fi routers and access points'],
  'APL-AW10-42': ['Apple Watch Series 10', 'Apple Watch Series 9', 'Apple Watch Series 8', 'Apple Watch'],
  'SAM-GW8-44': ['Samsung Galaxy Watch8', 'Samsung Galaxy Watch7', 'Samsung Galaxy Watch6', 'Samsung Galaxy Watch5', 'Samsung Galaxy Watch'],
  'XIA-SB9': ['Xiaomi Smart Band 9', 'Xiaomi Smart Band 8', 'Xiaomi Smart Band 7', 'Xiaomi Mi Band 7', 'Xiaomi Mi Band 6', 'Xiaomi Mi Band'],
  'AMZ-BIP6': ['Amazfit Bip 6', 'Amazfit Bip 5', 'Amazfit Bip', 'Amazfit'],
  'APL-IPAD11-128': ['iPad (A16)', 'iPad (10th generation)', 'iPad (9th generation)', 'IPad'],
  'SAM-TABS10FE': ['Samsung Galaxy Tab S10 FE', 'Samsung Galaxy Tab S9 FE', 'Samsung Galaxy Tab S9', 'Samsung Galaxy Tab S8', 'Samsung Galaxy Tab'],
  'XIA-PAD7-256': ['Xiaomi Pad 7', 'Xiaomi Pad 6', 'Xiaomi Pad 5', 'Xiaomi Pad'],
  'LEN-TABM11': ['Lenovo Tab M11', 'Lenovo Tab M10', 'Lenovo Tab P11', 'Lenovo tablets'],
  'SAM-TV55-CU8': ['LED-backlit LCD television sets', 'Smart TV'],
  'XIA-TVSTICK4K': ['Chromecast with Google TV', 'Android TV', 'Streaming media systems'],
  'AMZ-FTV4K': ['Amazon Fire TV Stick', 'Fire TV Stick', 'Amazon Fire TV'],
};

// Archivos descartados tras revisión visual (no muestran bien el producto).
const DESCARTADOS = new Set(
  existsSync('scripts/imagenes-descartadas.txt')
    ? (await readFile('scripts/imagenes-descartadas.txt', 'utf8')).split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
    : [],
);

// (\b evita descartar "Xbox" por "box" o "silicon" por "icon")
const PALABRAS_MALAS = /logo|\bicons?\b|screenshot|screen ?shot|diagram|chart|\bmap\b|teardown|disassembl|motherboard|\bpcb\b|inside|internal|\bbox\b|unbox|packag|receipt|manual|render of|schematic|advert|poster|billboard|storefront|keynote|presentation/i;
const LICENCIA_OK = /^(cc0|public domain|pd|cc by(-sa)? \d)/i;

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const limpiarHtml = (s = '') => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** GET con respeto del límite de Wikimedia: ante 429 espera lo que indique Retry-After. */
async function pedir(url) {
  for (let intento = 0; intento < 8; intento++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.status !== 429 && r.status < 500) return r;
    const espera = Number(r.headers.get('retry-after') ?? 10);
    console.log(`  … límite de Wikimedia, esperando ${espera + 2} s`);
    await esperar((espera + 2) * 1000);
  }
  throw new Error('Wikimedia sigue limitando las peticiones');
}

async function api(params) {
  const r = await pedir(`${API}?${new URLSearchParams({ format: 'json', ...params })}`);
  const j = await r.json().catch(() => ({}));
  await esperar(1500); // ritmo amable con la API
  return j.error ? {} : j;
}

async function archivosDeCategoria(categoria) {
  const j = await api({
    action: 'query',
    generator: 'categorymembers',
    gcmtitle: `Category:${categoria}`,
    gcmtype: 'file',
    gcmlimit: '40',
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '1000',
  });
  return Object.values(j.query?.pages ?? {})
    .map((p) => ({ titulo: p.title, ...p.imageinfo?.[0] }))
    .filter((f) => f.thumburl && /image\/(jpeg|png|webp)/.test(f.mime ?? ''))
    .filter((f) => f.width >= 700 && f.height >= 500)
    .filter((f) => !PALABRAS_MALAS.test(f.titulo) && !DESCARTADOS.has(f.titulo))
    .map((f) => ({
      titulo: f.titulo,
      thumb: f.thumburl,
      pagina: f.descriptionurl,
      licencia: limpiarHtml(f.extmetadata?.LicenseShortName?.value),
      autor: limpiarHtml(f.extmetadata?.Artist?.value).slice(0, 80) || 'Autor desconocido',
      // Preferimos fotos más "cuadradas" y grandes.
      puntaje: Math.min(f.width, f.height) / Math.max(f.width, f.height) + Math.min(f.width, 3000) / 6000,
    }))
    .filter((f) => LICENCIA_OK.test(f.licencia))
    .sort((a, b) => b.puntaje - a.puntaje);
}

const args = process.argv.slice(2);
const solo = args.includes('--solo') ? new Set(args[args.indexOf('--solo') + 1].split(',')) : null;
const manifiesto = existsSync(MANIFIESTO) ? JSON.parse(await readFile(MANIFIESTO, 'utf8')) : {};
await mkdir(DESTINO, { recursive: true });

for (const [sku, categorias] of Object.entries(FUENTES)) {
  if (solo && !solo.has(sku)) continue;
  // Sin --forzar se conservan los productos que ya tienen fotos.
  if (!solo && !args.includes('--forzar') && manifiesto[sku]?.length) continue;
  const elegidas = [];
  const vistos = new Set();
  for (const cat of categorias) {
    if (elegidas.length >= POR_PRODUCTO) break;
    for (const f of await archivosDeCategoria(cat)) {
      if (elegidas.length >= POR_PRODUCTO) break;
      if (vistos.has(f.titulo)) continue;
      vistos.add(f.titulo);
      elegidas.push({ ...f, categoria: cat });
    }
    await esperar(300);
  }

  const imagenes = [];
  for (const [i, f] of elegidas.entries()) {
    const archivo = `${sku.toLowerCase()}-${i + 1}.webp`;
    try {
      const r = await pedir(f.thumb);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      await sharp(buf)
        .rotate()
        .resize(800, 800, { fit: 'cover', position: sharp.strategy.attention })
        .webp({ quality: 80 })
        .toFile(`${DESTINO}/${archivo}`);
      imagenes.push({
        archivo,
        credito: `Foto: ${f.autor} · ${f.licencia} · Wikimedia Commons`,
        fuente: f.pagina,
        titulo: f.titulo,
      });
    } catch (e) {
      console.warn(`  ! ${sku}: no se pudo descargar ${f.titulo} (${e.message})`);
    }
    await esperar(1000);
  }
  manifiesto[sku] = imagenes;
  console.log(`${sku}: ${imagenes.length} imágenes${imagenes.length ? ' (' + elegidas[0].categoria + ')' : ' ⚠️ SIN IMÁGENES'}`);
  await writeFile(MANIFIESTO, JSON.stringify(manifiesto, null, 2));
}

// ------------------------------------------------------------- SQL de imágenes
const sqlEsc = (s) => s.replace(/'/g, "''");
const filas = Object.entries(manifiesto).flatMap(([sku, imgs]) =>
  imgs.map((img, i) => `  ('${sku}', '/img/productos/${img.archivo}', '${sqlEsc(img.credito)}', ${i})`),
);
const sql = `-- =============================================================================
-- Punto Tech · 03b_imagenes.sql — GENERADO por web/scripts/descargar-imagenes.mjs
-- Fotos reales DE MUESTRA (Wikimedia Commons, licencias libres). Los archivos
-- están en web/public/img/productos. Reemplazar por fotos propias antes de lanzar.
-- =============================================================================
SET search_path = tienda, extensions, public;

DELETE FROM producto_imagenes;

INSERT INTO producto_imagenes (producto_id, url, texto_alt, credito, orden, es_principal)
SELECT p.id, v.url, p.nombre || ' — foto ' || (v.orden + 1), v.credito, v.orden, v.orden = 0
FROM (VALUES
${filas.join(',\n')}
) AS v(sku, url, credito, orden)
JOIN productos p ON p.sku = v.sku;

-- Productos sin foto: imagen genérica de la marca.
INSERT INTO producto_imagenes (producto_id, url, texto_alt, orden, es_principal)
SELECT p.id, '/img/producto-sin-foto.webp', p.nombre, 0, true
FROM productos p
WHERE NOT EXISTS (SELECT 1 FROM producto_imagenes i WHERE i.producto_id = p.id);

-- Imagen de cada categoría: la foto principal de su producto más vendido.
UPDATE categorias c SET imagen_url = sub.url
FROM (
    SELECT DISTINCT ON (coalesce(cat.padre_id, cat.id)) coalesce(cat.padre_id, cat.id) AS categoria_id, i.url
    FROM productos p
    JOIN categorias cat ON cat.id = p.categoria_id
    JOIN producto_imagenes i ON i.producto_id = p.id AND i.es_principal
    WHERE p.activo AND p.stock > 0
    ORDER BY coalesce(cat.padre_id, cat.id), p.unidades_vendidas DESC, p.id
) sub
WHERE c.id = sub.categoria_id;
`;
await writeFile('../database/sql/03b_imagenes.sql', sql);
console.log(`\n✔ ${filas.length} imágenes · SQL en database/sql/03b_imagenes.sql`);
