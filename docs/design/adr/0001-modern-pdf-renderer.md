# ADR-0001: renderizador PDF moderno por defecto

- **Estado:** Aceptado
- **Fecha:** 2026-11-17
- **Ámbito:** `apkg/exporters/`, `apkg/server/routes/exports.py`

## Contexto

Los tres informes PDF (resumen, onboarding y arquitectura) se generaban con
ReportLab. El resultado era correcto pero largo y con una maquetación limitada:
el informe de onboarding llegaba a 314 páginas en el renderizador antiguo y el
técnico a 305. Además, mantener a mano tablas, portadas y estilos duplicaba
trabajo cada vez que cambiaba el modelo.

Existe un renderizador basado en HTML + Chromium (Playwright) que produce
documentos más breves, con tipografía real, tablas responsive, índice,
marcadores y estructura etiquetada. El problema es que Chromium puede no estar
instalado en todos los entornos.

## Decisión

El renderizador moderno es el **predeterminado**. La selección se centraliza en
`apkg/exporters/pdf_modern_selection.py`:

- `APKG_PDF_RENDERER` sin definir → moderno.
- `APKG_PDF_RENDERER=legacy|reportlab|off|false|0` → ReportLab explícito.
- Si el moderno falla en tiempo de ejecución, se usa ReportLab como fallback
  automático para no romper la exportación.

Los PDF modernos incluyen índice, marcadores, estructura etiquetada, idioma y
numeración de página. `pypdf` conserva `/MarkInfo`, `/StructTreeRoot` y `/Lang`
al añadir metadatos.

## Consecuencias

- La calidad visual y la longitud mejoran sin cambiar el contrato de la API.
- El despliegue necesita Chromium para obtener la mejor salida; sin él sigue
  funcionando con ReportLab.
- `GET /api/capabilities` declara qué renderizador está activo y si ReportLab
  está disponible, para que la UI no prometa una capacidad ausente.
- Las pruebas cubren la selección, la calidad documental y los exportadores.

## Alternativas descartadas

- **Solo ReportLab:** predecible y sin dependencias, pero mantiene la deuda de
  maquetación y los informes largos.
- **Solo Chromium:** mejor salida, pero convierte una dependencia opcional en un
  requisito duro y rompe instalaciones sin navegador.
- **Un servicio externo de PDF:** añade red, latencia y una dependencia de
  infraestructura incompatible con el uso local-first.
