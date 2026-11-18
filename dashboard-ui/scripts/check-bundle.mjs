import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const assetsDir = process.env.APKG_BUNDLE_DIR || 'dist/assets';
const maxTotalKb = Number(process.env.APKG_MAX_TOTAL_GZIP_KB || 1450);
const maxChunkKb = Number(process.env.APKG_MAX_CHUNK_GZIP_KB || 200);

let files;
try {
  files = readdirSync(assetsDir).filter((name) => name.endsWith('.js'));
} catch {
  console.error(`No se encontró el directorio de assets: ${assetsDir}`);
  console.error('Ejecuta "npm run build" antes de comprobar el presupuesto.');
  process.exit(1);
}

const chunks = files
  .map((name) => {
    const bytes = readFileSync(join(assetsDir, name));
    return { name, gzipKb: gzipSync(bytes).length / 1024 };
  })
  .sort((a, b) => b.gzipKb - a.gzipKb);

const totalKb = chunks.reduce((total, chunk) => total + chunk.gzipKb, 0);
const oversized = chunks.filter((chunk) => chunk.gzipKb > maxChunkKb);

console.log('Presupuesto de bundle');
console.log(`  Total JS gzip: ${totalKb.toFixed(1)} KB / ${maxTotalKb} KB`);
console.log(`  Chunk máximo:  ${chunks[0]?.gzipKb.toFixed(1) ?? 0} KB / ${maxChunkKb} KB`);
console.log('  Mayores chunks:');
for (const chunk of chunks.slice(0, 8)) {
  console.log(`    ${chunk.gzipKb.toFixed(1).padStart(7)} KB  ${chunk.name}`);
}

if (totalKb > maxTotalKb) {
  console.error(`\nFallo: el total gzip supera el presupuesto en ${(totalKb - maxTotalKb).toFixed(1)} KB.`);
  process.exit(1);
}

if (oversized.length > 0) {
  console.error('\nFallo: chunks por encima del presupuesto individual:');
  for (const chunk of oversized) {
    console.error(`  ${chunk.gzipKb.toFixed(1)} KB  ${chunk.name}`);
  }
  process.exit(1);
}

console.log('\nOK: el bundle está dentro del presupuesto.');
