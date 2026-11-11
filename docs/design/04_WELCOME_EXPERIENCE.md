# 04 · Experiencia de bienvenida

**Commit:** `ccecf08` — `feat(welcome): redesign project selection as a premium welcome experience`
**Ruta:** `#/`
**Componente:** `dashboard-ui/src/pages/ProjectHub.tsx`

## 1. Decisión de producto

No se implementó un login falso. APKG es una herramienta local: la primera pantalla explica qué hace el producto, muestra el estado real del workspace y permite **importar o abrir un proyecto**. La identidad visual se inspira en la imagen de paisaje montañoso aportada por el usuario, adaptada como ilustración vectorial propia.

## 2. Estructura

1. **Hero**
   - Eyebrow “Architecture Intelligence”.
   - Titular: “Comprende el sistema antes de cambiarlo.”
   - Descripción breve del análisis determinista.
   - CTA primaria **Importar proyecto** y secundaria **Ver proyectos**.
   - Señales de confianza reales: análisis local, sin IA obligatoria, 3 informes PDF.
2. **Estado del workspace**
   - Proyectos, clases y riesgos reales.
   - Salud media calculada a partir de los proyectos existentes.
   - Lista de capacidades reales.
3. **Métricas**
   - Proyectos, clases analizadas, riesgos detectados y salud media.
4. **Tus proyectos**
   - Buscador.
   - Tarjetas con nombre, ruta, salud, riesgos, clases, lenguaje, fecha y estado.
   - Acción de importar y abrir.
5. **Cómo funciona**
   - Analiza → Comprende → Documenta.
6. **Pie**
   - Versión y atribución.

## 3. Adaptación de la referencia

| Referencia | Adaptación |
| --- | --- |
| Paisaje fotográfico | Ilustración vectorial de montañas y atmósfera |
| Cristal esmerilado | Panel de estado con transparencia sutil y borde fino |
| Tipografía editorial | Titular serif de gran tamaño |
| Paleta fría | Midnight teal + oro cálido |
| Login | **No aplica**: selección de proyecto |

## 4. Datos reales

- Proyectos desde `GET /api/projects`.
- Conteos derivados de los proyectos existentes.
- Salud media real; si no hay proyectos, el estado es vacío y explicativo.
- Nunca se inventan usuarios, sesiones, correos ni credenciales.

## 5. Estados

| Estado | Comportamiento |
| --- | --- |
| Cargando | Skeleton con la misma estructura |
| Sin proyectos | Estado vacío con CTA de importación |
| Error de API | Mensaje real y reintento |
| Búsqueda sin resultados | Estado vacío específico |
| Proyecto sin análisis | Tarjeta con estado “Sin analizar” y acción |

## 6. Responsive

- 1920×1080 y 1440×900: hero a dos columnas, panel de estado a la derecha.
- 1280×720: hero compacto, panel debajo.
- 768×1024: una columna, navegación simplificada.
- 390×844: CTA a ancho completo, tarjetas apiladas, sin overflow.

## 7. Evidencia

- `docs/design/evidence/welcome-1920x1080.png`
- `docs/design/evidence/welcome-1440x900.png`
- `docs/design/evidence/welcome-1280x720.png`
- `docs/design/evidence/welcome-768x1024.png`
- `docs/design/evidence/welcome-390x844.png`

Validación: 0 px de overflow horizontal y 0 errores de consola en los cinco breakpoints.
