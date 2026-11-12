const baseUrl = (process.env.APKG_API_URL || 'http://127.0.0.1:4200/api').replace(/\/$/, '');

async function get(path) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`${path} respondió ${response.status} ${response.statusText}`);
  }
  return response.json();
}

const checks = [];

async function check(name, fn) {
  const started = Date.now();
  try {
    const detail = await fn();
    checks.push({ name, ok: true, detail, ms: Date.now() - started });
  } catch (error) {
    checks.push({ name, ok: false, detail: error.message, ms: Date.now() - started });
  }
}

await check('health', async () => {
  const payload = await get('/health');
  if (payload.status !== 'ok') throw new Error(`estado inesperado: ${payload.status}`);
  return `APKG ${payload.version || 'desconocida'}`;
});

await check('capabilities', async () => {
  const payload = await get('/capabilities');
  if (!Array.isArray(payload.analyzers) || !Array.isArray(payload.renderers)) {
    throw new Error('respuesta sin analyzers/renderers');
  }
  return `${payload.analyzers.length} analizadores, ${payload.renderers.length} renderizadores, PDF ${payload.pdf_renderer}`;
});

let firstProject = null;

await check('projects', async () => {
  const payload = await get('/projects');
  const projects = Array.isArray(payload) ? payload : payload.projects;
  if (!Array.isArray(projects)) throw new Error('respuesta sin lista de proyectos');
  firstProject = projects[0] || null;
  return `${projects.length} proyectos`;
});

if (firstProject?.id) {
  await check('model', async () => {
    const payload = await get(`/projects/${firstProject.id}/model`);
    if (!payload || typeof payload !== 'object') throw new Error('modelo vacío');
    const classes = payload.universal?.classes?.length ?? 0;
    const endpoints = payload.endpoints?.length ?? 0;
    const smells = payload.smell_analysis?.total_count ?? payload.smell_analysis?.smells?.length ?? 0;
    return `${firstProject.name || firstProject.id}: ${classes} clases, ${endpoints} endpoints, ${smells} hallazgos`;
  });
}

for (const item of checks) {
  console.log(`${item.ok ? 'OK  ' : 'FAIL'} ${item.name.padEnd(12)} ${item.ms.toString().padStart(5)} ms  ${item.detail}`);
}

if (checks.some((item) => !item.ok)) {
  process.exit(1);
}

console.log(`\nSmoke API correcto contra ${baseUrl}`);
