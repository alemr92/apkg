# APKG

**APKG (AI Project Knowledge Generator)** analiza repositorios Java, Python, TypeScript y JavaScript y genera un modelo de conocimiento verificable: entidades, endpoints, grafo de dependencias, smells, seguridad, duplicación, código muerto, scores y recomendaciones.

**Principio rector:** *datos reales o nada*. Si APKG no puede medirlo con evidencia en el código, el historial Git o la base local, no lo inventa.

## Inicio rápido

```powershell
pip install -e ".[dev]"
apkg analyze examples/spring-rest-full --out ./demo-output
apkg serve
```

Dashboard de desarrollo:

```powershell
cd dashboard-ui
npm ci
npm run dev
```

API en `http://127.0.0.1:4200` · Dashboard en `http://127.0.0.1:5173`.

## Documentación

- [Referencia de API](./API_REFERENCE.md)
- [Índice de diseño y arquitectura](./design/README.md)
- [Límites honestos](./design/22_HONEST_LIMITS.md)
- [Roadmap de próximos movimientos](./design/24_NEXT_MOVES_ROADMAP.md)
- [Referencia CLI](./CLI_REFERENCE.md)
- [Tutorial: primer hallazgo](./TUTORIAL_FIRST_FINDING.md)
- [Arquitectura del pipeline](./design/28_PIPELINE_ARCHITECTURE.md)
- [Modelo de amenazas](./design/29_THREAT_MODEL.md)
- [Checklist de release](./RELEASE_CHECKLIST.md)

## Estado

La versión actual es la **2.6.0**. El análisis es local-first, determinista y mono-usuario; las capacidades opcionales (Semgrep, Lizard, PyDriller, WeasyPrint, PostgreSQL) se declaran en `GET /api/capabilities` y nunca se simulan.
