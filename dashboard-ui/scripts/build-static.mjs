import { spawnSync } from 'node:child_process';

const modelPath = process.env.APKG_MODEL_PATH;
if (!modelPath) {
  console.error(
    'Set APKG_MODEL_PATH to the analysis model.json to build the single-file static artifact.',
  );
  process.exit(1);
}

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const result = spawnSync(npm, ['run', 'build'], {
  stdio: 'inherit',
  env: process.env,
  shell: process.platform === 'win32',
});

console.log(
  'Restore dashboard-ui/src/generated/* afterwards with: git checkout -- src/generated/apkg-model.js src/generated/apkg-summary.js src/generated/apkg-comparison.js',
);
process.exit(result.status ?? 1);
