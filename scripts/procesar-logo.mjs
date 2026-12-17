// Genera las variantes del logo a partir del PNG original (fondo blanco):
//   public/marca/logo.png         logo completo, fondo transparente (modo claro)
//   public/marca/logo-oscuro.png  igual, con el negro convertido a blanco (modo oscuro)
//   public/marca/isotipo*.png     solo la "P" con el punto rojo
//   public/marca/wordmark*.png    solo "PUNTO TECH" (horizontal, para el header)
//   src/app/icon.png, apple-icon.png  favicons
// Uso: node scripts/procesar-logo.mjs <ruta-al-LOGO.png>
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const origen = process.argv[2];
if (!origen) throw new Error('Uso: node scripts/procesar-logo.mjs <LOGO.png>');
await mkdir('public/marca', { recursive: true });

const { data, info } = await sharp(origen).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

/** Quita el fondo blanco ("white to alpha") y opcionalmente pinta de blanco lo negro. */
function sinFondo(invertirNegro) {
  const out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const a = 1 - Math.min(r, g, b) / 255; // cuánto se aleja del blanco
    if (a < 0.04) { out[i + 3] = 0; continue; }
    // Color sin la mezcla con el blanco del fondo.
    let [cr, cg, cb] = [r, g, b].map((c) => Math.max(0, Math.min(255, Math.round((c - (1 - a) * 255) / a))));
    const esRojo = cr - Math.max(cg, cb) > 35; // incluye el brillo rosado de la esfera
    if (invertirNegro && !esRojo) [cr, cg, cb] = [255 - cr, 255 - cg, 255 - cb];
    out.set([cr, cg, cb, Math.round(a * 255)], i);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } });
}

// Zonas del logo original (1536 × 1024): isotipo arriba, texto abajo.
const zonas = {
  isotipo: { left: 460, top: 115, width: 620, height: 500 },
  wordmark: { left: 305, top: 630, width: 930, height: 245 },
};

for (const [sufijo, invertir] of [['', false], ['-oscuro', true]]) {
  const png = await sinFondo(invertir).png().toBuffer();
  await sharp(png).trim().png().toFile(`public/marca/logo${sufijo}.png`);
  await sharp(await sharp(png).extract(zonas.isotipo).png().toBuffer()).trim().png().toFile(`public/marca/isotipo${sufijo}.png`); // trim después de recortar
  await sharp(await sharp(png).extract(zonas.wordmark).png().toBuffer()).trim().png().toFile(`public/marca/wordmark${sufijo}.png`);
}

// Favicons: isotipo sobre fondo blanco con margen.
const iso = await sharp('public/marca/isotipo.png').resize(400, 400, { fit: 'contain', background: '#ffffff00' }).toBuffer();
// (sharp aplica resize antes que composite: se compone primero y se redimensiona aparte)
const base = await sharp({ create: { width: 512, height: 512, channels: 4, background: '#ffffff' } })
  .composite([{ input: iso, gravity: 'center' }])
  .png()
  .toBuffer();
await sharp(base).resize(256, 256).png().toFile('src/app/icon.png');
await sharp(base).resize(180, 180).png().toFile('src/app/apple-icon.png');

for (const f of ['logo', 'isotipo', 'wordmark']) {
  const m = await sharp(`public/marca/${f}.png`).metadata();
  console.log(`${f}: ${m.width}×${m.height}`);
}
