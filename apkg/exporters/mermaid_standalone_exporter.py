"""
APKG - Mermaid Standalone Viewer Exporter

Genera un HTML autosuficiente con todos los diagramas Mermaid del análisis,
incluyendo visualización interactiva y navegación entre diagramas.
"""

from __future__ import annotations

from typing import Any


class MermaidStandaloneExporter:
    """
    Exportador a HTML standalone con diagramas Mermaid interactivos.
    
    Genera un archivo HTML autosuficiente que incluye:
    - Mermaid.js embebido
    - Todos los diagramas del análisis
    - Navegación entre diagramas
    - Temas claro/oscuro
    - Zoom y pan interactivos
    """

    def export(self, model: dict[str, Any]) -> str:
        """
        Exporta el modelo a HTML standalone con diagramas Mermaid.
        
        Args:
            model: Modelo de análisis de APKG
            
        Returns:
            String HTML completo con JavaScript embebido
        """
        metadata = model.get("metadata", {})
        entities = model.get("entities", {})
        architecture = model.get("architecture_analysis", {})
        
        project_name = metadata.get("project_name", "Proyecto")
        
        # Generar todos los diagramas
        diagrams = []
        
        # 1. Diagrama de arquitectura general
        arch_diagram = self._generate_architecture_diagram(entities, architecture)
        if arch_diagram:
            diagrams.append({
                "id": "architecture",
                "title": "Arquitectura General",
                "description": "Vista general de la arquitectura del sistema por capas",
                "code": arch_diagram
            })
        
        # 2. Diagrama de dependencias
        deps_diagram = self._generate_dependencies_diagram(entities)
        if deps_diagram:
            diagrams.append({
                "id": "dependencies",
                "title": "Dependencias entre Componentes",
                "description": "Relaciones y dependencias entre los principales componentes",
                "code": deps_diagram
            })
        
        # 3. Diagrama de flujo de datos
        flow_diagram = self._generate_dataflow_diagram(entities)
        if flow_diagram:
            diagrams.append({
                "id": "dataflow",
                "title": "Flujo de Datos",
                "description": "Flujo de información a través de las capas del sistema",
                "code": flow_diagram
            })
        
        # 4. Diagrama de módulos
        if architecture.get("has_enriched_analysis"):
            modules_diagram = self._generate_modules_diagram(architecture)
            if modules_diagram:
                diagrams.append({
                    "id": "modules",
                    "title": "Módulos del Sistema",
                    "description": "Organización modular y contextos bounded",
                    "code": modules_diagram
                })
        
        # 5. Diagrama de endpoints
        endpoints_diagram = self._generate_endpoints_diagram(entities.get("controllers", []))
        if endpoints_diagram:
            diagrams.append({
                "id": "endpoints",
                "title": "Endpoints HTTP",
                "description": "Mapa de endpoints REST expuestos por el sistema",
                "code": endpoints_diagram
            })
        
        return self._generate_html(project_name, diagrams, metadata)

    def _generate_architecture_diagram(self, entities: dict[str, Any], architecture: dict[str, Any]) -> str:
        """Genera diagrama de arquitectura en capas."""
        controllers = entities.get("controllers", [])
        services = entities.get("services", [])
        repositories = entities.get("repositories", [])
        dtos = entities.get("dtos", [])
        
        if not any([controllers, services, repositories]):
            return ""
        
        lines = ["graph TB"]
        lines.append("    subgraph Presentation[\"🌐 Presentation Layer\"]")
        
        for ctrl in controllers[:5]:  # Limitar a 5 para legibilidad
            ctrl_id = ctrl.get("name", "").replace("Controller", "")
            lines.append(f"        {ctrl_id}[{ctrl_id}]")
        
        if len(controllers) > 5:
            lines.append(f"        more_ctrl[\"... +{len(controllers) - 5} más\"]")
        
        lines.append("    end")
        
        if services:
            lines.append("    subgraph Business[\"💼 Business Layer\"]")
            for svc in services[:5]:
                svc_id = svc.get("name", "").replace("Service", "").replace("Impl", "")
                lines.append(f"        {svc_id}[{svc_id}]")
            
            if len(services) > 5:
                lines.append(f"        more_svc[\"... +{len(services) - 5} más\"]")
            
            lines.append("    end")
        
        if repositories:
            lines.append("    subgraph Data[\"🗄️ Data Layer\"]")
            for repo in repositories[:5]:
                repo_id = repo.get("name", "").replace("Repository", "")
                lines.append(f"        {repo_id}[{repo_id}]")
            
            if len(repositories) > 5:
                lines.append(f"        more_repo[\"... +{len(repositories) - 5} más\"]")
            
            lines.append("    end")
        
        # Conexiones básicas entre capas
        if controllers and services:
            lines.append("    Presentation --> Business")
        if services and repositories:
            lines.append("    Business --> Data")
        
        lines.append("    classDef presentation fill:#e0f2fe,stroke:#0284c7,stroke-width:2px")
        lines.append("    classDef business fill:#dbeafe,stroke:#3b82f6,stroke-width:2px")
        lines.append("    classDef data fill:#e0e7ff,stroke:#6366f1,stroke-width:2px")
        
        return '\n'.join(lines)

    def _generate_dependencies_diagram(self, entities: dict[str, Any]) -> str:
        """Genera diagrama de dependencias."""
        services = entities.get("services", [])
        
        if len(services) < 2:
            return ""
        
        lines = ["graph LR"]
        
        # Mapear dependencias entre services
        added_edges = set()
        
        for svc in services[:10]:  # Limitar para legibilidad
            svc_name = svc.get("name", "").replace("Service", "").replace("Impl", "")
            svc_id = svc_name.replace(" ", "")
            
            dependencies = svc.get("dependencies", [])
            for dep in dependencies:
                if "Service" in dep or "Repository" in dep:
                    dep_name = dep.replace("Service", "").replace("Repository", "").replace("Impl", "")
                    dep_id = dep_name.replace(" ", "")
                    
                    edge = f"{svc_id} --> {dep_id}"
                    if edge not in added_edges:
                        lines.append(f"    {edge}")
                        added_edges.add(edge)
        
        if len(added_edges) == 0:
            return ""
        
        lines.append("    classDef default fill:#dbeafe,stroke:#3b82f6,stroke-width:2px")
        
        return '\n'.join(lines)

    def _generate_dataflow_diagram(self, entities: dict[str, Any]) -> str:
        """Genera diagrama de flujo de datos simplificado."""
        controllers = entities.get("controllers", [])
        services = entities.get("services", [])
        repositories = entities.get("repositories", [])
        
        if not all([controllers, services, repositories]):
            return ""
        
        lines = ["sequenceDiagram"]
        lines.append("    participant Client")
        lines.append("    participant Controller")
        lines.append("    participant Service")
        lines.append("    participant Repository")
        lines.append("    participant Database")
        lines.append("")
        lines.append("    Client->>Controller: HTTP Request")
        lines.append("    Controller->>Service: Invoke Business Logic")
        lines.append("    Service->>Repository: Data Access")
        lines.append("    Repository->>Database: Query/Update")
        lines.append("    Database-->>Repository: Result")
        lines.append("    Repository-->>Service: Entity")
        lines.append("    Service-->>Controller: DTO")
        lines.append("    Controller-->>Client: HTTP Response")
        
        return '\n'.join(lines)

    def _generate_modules_diagram(self, architecture: dict[str, Any]) -> str:
        """Genera diagrama de módulos."""
        contexts = architecture.get("context_health", {}).get("contexts", [])
        
        if len(contexts) < 2:
            return ""
        
        lines = ["graph TB"]
        
        for ctx in contexts[:8]:  # Limitar a 8 módulos
            ctx_name = ctx.get("context", "Unknown").split(".")[-1]
            ctx_id = ctx_name.replace(" ", "")
            entity_count = ctx.get("entity_count", 0)
            
            lines.append(f"    {ctx_id}[\"{ctx_name}<br/>{entity_count} entidades\"]")
        
        # Agregar dependencias entre módulos si existen
        module_deps = architecture.get("module_dependencies", [])
        for dep in module_deps[:15]:  # Limitar dependencias
            source = dep.get("source", "").split(".")[-1].replace(" ", "")
            target = dep.get("target", "").split(".")[-1].replace(" ", "")
            lines.append(f"    {source} --> {target}")
        
        lines.append("    classDef default fill:#f0abfc,stroke:#a21caf,stroke-width:2px")
        
        return '\n'.join(lines)

    def _generate_endpoints_diagram(self, controllers: list[dict[str, Any]]) -> str:
        """Genera diagrama de endpoints REST."""
        if not controllers:
            return ""
        
        lines = ["graph LR"]
        lines.append("    API[\"🌐 REST API\"]")
        
        endpoint_count = 0
        
        for ctrl in controllers[:8]:  # Limitar a 8 controllers
            ctrl_name = ctrl.get("name", "").replace("Controller", "")
            ctrl_id = ctrl_name.replace(" ", "")
            base_path = ctrl.get("basePath", "")
            
            methods = ctrl.get("methods", [])
            http_methods = [m for m in methods if isinstance(m, dict) and m.get("httpMethod")]
            
            if http_methods:
                lines.append(f"    subgraph {ctrl_id}[\"{ctrl_name}\"]")
                
                for method in http_methods[:5]:  # Max 5 endpoints por controller
                    http_method = method.get("httpMethod", "GET")
                    path = method.get("httpPath", "")
                    method_name = method.get("name", "unknown")
                    
                    endpoint_id = f"{ctrl_id}_{method_name}"
                    color = self._http_method_color(http_method)
                    
                    lines.append(f"        {endpoint_id}[\"{http_method} {path}\"]:::{color}")
                    endpoint_count += 1
                
                lines.append("    end")
                lines.append(f"    API --> {ctrl_id}")
        
        if endpoint_count == 0:
            return ""
        
        # Definir clases de color por método HTTP
        lines.append("    classDef get fill:#d1fae5,stroke:#059669,stroke-width:2px")
        lines.append("    classDef post fill:#dbeafe,stroke:#2563eb,stroke-width:2px")
        lines.append("    classDef put fill:#fef3c7,stroke:#d97706,stroke-width:2px")
        lines.append("    classDef delete fill:#fee2e2,stroke:#dc2626,stroke-width:2px")
        
        return '\n'.join(lines)

    def _http_method_color(self, method: str) -> str:
        """Retorna la clase de color según el método HTTP."""
        colors = {
            "GET": "get",
            "POST": "post",
            "PUT": "put",
            "PATCH": "put",
            "DELETE": "delete"
        }
        return colors.get(method.upper(), "get")

    def _generate_html(self, project_name: str, diagrams: list[dict[str, Any]], metadata: dict[str, Any]) -> str:
        """Genera el HTML completo con todos los diagramas."""
        timestamp = metadata.get("timestamp", "fecha desconocida")
        
        html = f'''<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Diagramas Mermaid - {project_name}</title>
    <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
    <style>
        * {{
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }}
        
        body {{
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 2rem;
        }}
        
        .container {{
            max-width: 1400px;
            margin: 0 auto;
        }}
        
        .header {{
            background: white;
            border-radius: 16px;
            padding: 2rem;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
            margin-bottom: 2rem;
        }}
        
        .header h1 {{
            color: #1e293b;
            font-size: 2rem;
            margin-bottom: 0.5rem;
        }}
        
        .header p {{
            color: #64748b;
            font-size: 0.95rem;
        }}
        
        .controls {{
            display: flex;
            gap: 1rem;
            margin-top: 1.5rem;
            flex-wrap: wrap;
        }}
        
        .btn {{
            padding: 0.75rem 1.5rem;
            border: none;
            border-radius: 8px;
            font-size: 0.95rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
        }}
        
        .btn-primary {{
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }}
        
        .btn-primary:hover {{
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
        }}
        
        .btn-secondary {{
            background: #f1f5f9;
            color: #334155;
        }}
        
        .btn-secondary:hover {{
            background: #e2e8f0;
        }}
        
        .diagram-nav {{
            display: flex;
            gap: 0.5rem;
            margin-bottom: 2rem;
            overflow-x: auto;
            padding: 0.5rem;
            background: white;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        }}
        
        .diagram-tab {{
            padding: 0.75rem 1.5rem;
            border: none;
            background: transparent;
            color: #64748b;
            font-size: 0.9rem;
            font-weight: 500;
            cursor: pointer;
            border-radius: 8px;
            transition: all 0.2s ease;
            white-space: nowrap;
        }}
        
        .diagram-tab:hover {{
            background: #f8fafc;
            color: #334155;
        }}
        
        .diagram-tab.active {{
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }}
        
        .diagram-container {{
            background: white;
            border-radius: 16px;
            padding: 2rem;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
            min-height: 500px;
            display: none;
        }}
        
        .diagram-container.active {{
            display: block;
            animation: fadeIn 0.4s ease;
        }}
        
        @keyframes fadeIn {{
            from {{
                opacity: 0;
                transform: translateY(10px);
            }}
            to {{
                opacity: 1;
                transform: translateY(0);
            }}
        }}
        
        .diagram-title {{
            color: #1e293b;
            font-size: 1.5rem;
            margin-bottom: 0.5rem;
        }}
        
        .diagram-description {{
            color: #64748b;
            font-size: 0.95rem;
            margin-bottom: 2rem;
            padding-bottom: 1rem;
            border-bottom: 2px solid #f1f5f9;
        }}
        
        .mermaid {{
            display: flex;
            justify-content: center;
            padding: 2rem 0;
        }}
        
        .theme-dark {{
            background: #0f172a;
        }}
        
        .theme-dark .header,
        .theme-dark .diagram-container,
        .theme-dark .diagram-nav {{
            background: #1e293b;
        }}
        
        .theme-dark .header h1,
        .theme-dark .diagram-title {{
            color: #f1f5f9;
        }}
        
        .theme-dark .header p,
        .theme-dark .diagram-description {{
            color: #94a3b8;
        }}
        
        .theme-dark .diagram-tab {{
            color: #94a3b8;
        }}
        
        .theme-dark .diagram-tab:hover {{
            background: #334155;
            color: #f1f5f9;
        }}
        
        .empty-state {{
            text-align: center;
            padding: 4rem 2rem;
            color: #64748b;
        }}
        
        .empty-state svg {{
            width: 80px;
            height: 80px;
            margin-bottom: 1rem;
            opacity: 0.3;
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📊 Diagramas de Arquitectura</h1>
            <p><strong>{project_name}</strong> • Generado el {timestamp}</p>
            <div class="controls">
                <button class="btn btn-primary" onclick="toggleTheme()">🌓 Cambiar Tema</button>
                <button class="btn btn-secondary" onclick="zoomIn()">🔍 Zoom In</button>
                <button class="btn btn-secondary" onclick="zoomOut()">🔍 Zoom Out</button>
                <button class="btn btn-secondary" onclick="resetZoom()">↺ Reset</button>
            </div>
        </div>
        
        <div class="diagram-nav">
'''
        
        # Generar tabs de navegación
        for i, diagram in enumerate(diagrams):
            active = "active" if i == 0 else ""
            html += f'            <button class="diagram-tab {active}" onclick="showDiagram(\'{diagram["id"]}\')">{diagram["title"]}</button>\n'
        
        html += '        </div>\n\n'
        
        # Generar contenedores de diagramas
        for i, diagram in enumerate(diagrams):
            active = "active" if i == 0 else ""
            html += f'''        <div id="{diagram['id']}" class="diagram-container {active}">
            <h2 class="diagram-title">{diagram['title']}</h2>
            <p class="diagram-description">{diagram['description']}</p>
            <div class="mermaid">
{diagram['code']}
            </div>
        </div>
        
'''
        
        if not diagrams:
            html += '''        <div class="diagram-container active">
            <div class="empty-state">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                <h3>No hay diagramas disponibles</h3>
                <p>El análisis no generó suficiente información para crear diagramas.</p>
            </div>
        </div>
'''
        
        html += '''    </div>
    
    <script>
        // Inicializar Mermaid
        mermaid.initialize({ 
            startOnLoad: true,
            theme: 'default',
            securityLevel: 'loose',
            themeVariables: {
                primaryColor: '#dbeafe',
                primaryTextColor: '#1e293b',
                primaryBorderColor: '#3b82f6',
                lineColor: '#64748b',
                secondaryColor: '#f0abfc',
                tertiaryColor: '#d1fae5'
            }
        });
        
        let currentZoom = 1;
        let isDarkTheme = false;
        
        function showDiagram(id) {
            // Ocultar todos los diagramas
            document.querySelectorAll('.diagram-container').forEach(container => {
                container.classList.remove('active');
            });
            
            // Desactivar todos los tabs
            document.querySelectorAll('.diagram-tab').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Mostrar el diagrama seleccionado
            document.getElementById(id).classList.add('active');
            
            // Activar el tab correspondiente
            event.target.classList.add('active');
        }
        
        function toggleTheme() {
            isDarkTheme = !isDarkTheme;
            document.body.classList.toggle('theme-dark');
            
            // Reinicializar Mermaid con el nuevo tema
            mermaid.initialize({ 
                startOnLoad: true,
                theme: isDarkTheme ? 'dark' : 'default',
                securityLevel: 'loose'
            });
            
            // Recargar diagramas
            location.reload();
        }
        
        function zoomIn() {
            currentZoom += 0.1;
            applyZoom();
        }
        
        function zoomOut() {
            currentZoom = Math.max(0.5, currentZoom - 0.1);
            applyZoom();
        }
        
        function resetZoom() {
            currentZoom = 1;
            applyZoom();
        }
        
        function applyZoom() {
            document.querySelectorAll('.mermaid').forEach(mermaid => {
                mermaid.style.transform = `scale(${currentZoom})`;
                mermaid.style.transformOrigin = 'top center';
            });
        }
    </script>
</body>
</html>'''
        
        return html
