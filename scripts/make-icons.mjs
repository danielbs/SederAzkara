// Rasterizes public/icons/icon.svg into PNG icons. Requires the Hebrew glyph in a system serif font.
import sharp from 'sharp';
const svg = 'public/icons/icon.svg';
await sharp(svg).resize(192, 192).png().toFile('public/icons/icon-192.png');
await sharp(svg).resize(512, 512).png().toFile('public/icons/icon-512.png');
// Maskable: shrink artwork into the safe zone.
const inner = await sharp(svg).resize(360, 360).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#1f2a44' } })
  .composite([{ input: inner, gravity: 'centre' }]).png().toFile('public/icons/icon-maskable-512.png');
