import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const modelPath = process.env.APKG_MODEL_PATH;
const generatedPath = path.resolve('src/generated/apkg-model.js');

if (!modelPath) {
  await mkdir(path.dirname(generatedPath), { recursive: true });
  await writeFile(generatedPath, 'export const apkgModel = null;\n', 'utf8');
  process.exit(0);
}

const rawModel = await readFile(modelPath, 'utf8');
const serialized = `export const apkgModel = ${rawModel.trim()};\n`;

await mkdir(path.dirname(generatedPath), { recursive: true });
await writeFile(generatedPath, serialized, 'utf8');