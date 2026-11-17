# ADR-0004: diccionario central de i18n con paridad es/en

- **Estado:** Aceptado
- **Fecha:** 2026-11-17
- **Ámbito:** `dashboard-ui/src/i18n/`, `dashboard-ui/src/hooks/useTranslation.ts`

## Contexto

Las vistas mezclaban textos en español con ternarios `isEs ? '...' : '...'` y
algunas cadenas quedaban sin traducir. El idioma se guardaba en el store y en
`localStorage`, pero no existía una única fuente de verdad ni una comprobación
que impidiera que una clave existiera solo en un idioma.

## Decisión

Todas las cadenas de UI viven en `dashboard-ui/src/i18n/translations.ts`, con dos
diccionarios (`es` y `en`) y claves anidadas por dominio (`sidebar.*`,
`servicesView.*`, `timelineView.*`, `settings.*`, `trends.*`, etc.).

`useTranslation()` lee `locale` del store y expone:

- `t.get('clave.anidada', fallback)`;
- `t.replace(texto, { variable: valor })` para placeholders `{variable}`.

Reglas:

- español e inglés deben tener **exactamente las mismas claves**;
- no se permiten cadenas vacías;
- las métricas compartidas usan `kpi.*` en ambos idiomas;
- la migración es incremental: cada vista activa elimina sus ternarios y usa el
  diccionario; los componentes legacy se retiran con el dashboard clásico.

`translations.test.ts` recorre ambos árboles, compara rutas de claves, detecta
cadenas vacías y comprueba dominios concretos.

## Consecuencias

- Cambiar un texto no requiere tocar la lógica del componente.
- Una clave ausente cae al `fallback` visible en lugar de renderizar `undefined`.
- La paridad se verifica en CI, no por revisión manual.
- Quedan ternarios solo en `ChartsSection.jsx` y `DashboardHome.jsx`, que se
  eliminan con F3-4; no se añaden nuevos.

## Alternativas descartadas

- **Librería externa (`react-i18next`):** potente, pero añade configuración y
  peso para dos idiomas y un conjunto acotado de cadenas.
- **Ternarios por componente:** fue el estado anterior; imposible de auditar y
  propenso a olvidos.
- **Archivos JSON separados por vista:** fragmentan la fuente de verdad y
  dificultan la prueba de paridad global.
