/// <reference types="vite/client" />

declare module 'cytoscape-cose-bilkent' {
  const plugin: cytoscape.Ext;
  export default plugin;
}

declare module 'cytoscape-fcose' {
  const plugin: cytoscape.Ext;
  export default plugin;
}

declare module 'cytoscape-dagre' {
  const plugin: cytoscape.Ext;
  export default plugin;
}

declare module '@/components/shared/ProjectCard' {
  import React from 'react';
  export const ProjectCard: React.FC<{
    project: any;
    onOpen: (id: string) => void;
    onDelete?: (id: string) => void;
    isActive?: boolean;
  }>;
}

declare module '@/components/shared/NewProjectModal' {
  import React from 'react';
  export const NewProjectModal: React.FC<{
    onClose: () => void;
    onSuccess: (project: any) => void;
  }>;
}
