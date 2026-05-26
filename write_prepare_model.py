content = (
    "import { mkdir, readFile, writeFile } from 'node:fs/promises';\n"
    "import path from 'node:path';\n"
    "\n"
    "const modelPath = process.env.APKG_MODEL_PATH;\n"
    "const generatedPath = path.resolve('src/generated/apkg-model.js');\n"
    "const summaryGeneratedPath = path.resolve('src/generated/apkg-summary.js');\n"
    "\n"
    "if (!modelPath) {\n"
    "  await mkdir(path.dirname(generatedPath), { recursive: true });\n"
    "  await writeFile(generatedPath, 'export const apkgModel = null;\\n', 'utf8');\n"
    "  await writeFile(summaryGeneratedPath, 'export const apkgSummary = null;\\n', 'utf8');\n"
    "  process.exit(0);\n"
    "}\n"
    "\n"
    "const rawModel = await readFile(modelPath, 'utf8');\n"
    "await mkdir(path.dirname(generatedPath), { recursive: true });\n"
    "await writeFile(generatedPath, `export const apkgModel = ${rawModel.trim()};\\n`, 'utf8');\n"
    "\n"
    "// Also embed SUMMARY.json from the same directory as model.json\n"
    "const summaryPath = path.join(path.dirname(modelPath), 'SUMMARY.json');\n"
    "try {\n"
    "  const rawSummary = await readFile(summaryPath, 'utf8');\n"
    "  await writeFile(summaryGeneratedPath, `export const apkgSummary = ${rawSummary.trim()};\\n`, 'utf8');\n"
    "} catch {\n"
    "  await writeFile(summaryGeneratedPath, 'export const apkgSummary = null;\\n', 'utf8');\n"
    "}\n"
)

with open('dashboard-ui/scripts/prepare-model.mjs', 'w', encoding='utf-8') as f:
    f.write(content)
print('Done')
