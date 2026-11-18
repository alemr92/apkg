import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const modelPath = process.env.APKG_MODEL_PATH;
const generatedPath = path.resolve('src/generated/apkg-model.js');
const summaryGeneratedPath = path.resolve('src/generated/apkg-summary.js');
const comparisonGeneratedPath = path.resolve('src/generated/apkg-comparison.js');

if (!modelPath) {
  await mkdir(path.dirname(generatedPath), { recursive: true });
  await writeFile(generatedPath, 'export const apkgModel = null;\n', 'utf8');
  await writeFile(summaryGeneratedPath, 'export const apkgSummary = null;\n', 'utf8');
  await writeFile(comparisonGeneratedPath, 'export const apkgComparison = null;\n', 'utf8');
  process.exit(0);
}

const rawModel = await readFile(modelPath, 'utf8');
await mkdir(path.dirname(generatedPath), { recursive: true });
await writeFile(generatedPath, `export const apkgModel = ${rawModel.trim()};\n`, 'utf8');

// Also embed SUMMARY.json from the same directory as model.json
const summaryPath = path.join(path.dirname(modelPath), 'SUMMARY.json');
try {
  const rawSummary = await readFile(summaryPath, 'utf8');
  await writeFile(summaryGeneratedPath, `export const apkgSummary = ${rawSummary.trim()};\n`, 'utf8');
} catch {
  await writeFile(summaryGeneratedPath, 'export const apkgSummary = null;\n', 'utf8');
}

// Also embed comparison_report.json if it exists
const comparisonPath = path.join(path.dirname(modelPath), 'comparison_report.json');
try {
  const rawComparison = await readFile(comparisonPath, 'utf8');
  await writeFile(comparisonGeneratedPath, `export const apkgComparison = ${rawComparison.trim()};\n`, 'utf8');
} catch {
  await writeFile(comparisonGeneratedPath, 'export const apkgComparison = null;\n', 'utf8');
}
