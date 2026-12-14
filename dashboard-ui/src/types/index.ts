/**
 * APKG Core Types
 * Type definitions for the APKG architecture analysis model
 */

// ─── Entity Types ─────────────────────────────────────────────────────────────

export type EntityStereotype = 'controller' | 'service' | 'repository' | 'dto' | 'config' | 'mapper' | 'entity' | 'unknown';

export type Visibility = 'public' | 'protected' | 'private' | 'package';

export interface Method {
  name: string;
  signature?: string;
  visibility?: Visibility;
  return_type?: string;
  parameters?: string[];
  annotations?: string[];
  complexity?: number;
  line_start?: number;
  line_end?: number;
  calls?: string[];
  async?: boolean;
  cyclomaticComplexity?: number;
  httpMethod?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
}

export interface Field {
  name: string;
  type?: string;
  visibility?: Visibility;
  annotations?: string[];
}

export interface CouplingMetrics {
  fan_in: number;
  fan_out: number;
  instability: number;
  stability_level: 'stable' | 'neutral' | 'unstable';
}

export interface CohesionMetrics {
  lcom4: number;
  interpretation: string;
}

export interface Entity {
  name: string;
  stereotype: EntityStereotype;
  type?: string;
  file_path?: string;
  package?: string;
  methods: Method[];
  fields?: Field[];
  annotations?: string[];
  extends?: string;
  implements?: string[];
  visibility?: Visibility;
  dependencies?: string[];
  coupling_metrics?: CouplingMetrics;
  cohesion_metrics?: CohesionMetrics;
  description?: string;
  line_start?: number;
  line_end?: number;
  endpoints?: { path: string; method: string }[];
  complexity?: number;
  confidence?: number;
  metrics?: Record<string, number>;
  LOC?: number;
}

export interface EntityMap {
  controllers: Entity[];
  services: Entity[];
  repositories: Entity[];
  dtos: Entity[];
  configs?: Entity[];
  mappers?: Entity[];
  entities?: Entity[];
}

// ─── Endpoint Types ───────────────────────────────────────────────────────────

export interface Endpoint {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS' | 'HEAD';
  controller: string;
  handler_method: string;
  parameters?: string[];
  return_type?: string;
}

// ─── Graph Types ──────────────────────────────────────────────────────────────

export interface GraphNode {
  id: string;
  label: string;
  stereotype: EntityStereotype;
  package?: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  type?: 'dependency' | 'inheritance' | 'violation' | 'cycle';
}

export interface GraphHotspot {
  name?: string;
  type?: string;
  in_degree?: number;
  out_degree?: number;
  degree_centrality?: number;
  score?: number;
  [key: string]: unknown;
}

export interface GraphMetrics {
  nodeTotal: number;
  edgeTotal: number;
  density: number;
  cycleCount: number;
  avgDegree?: number;
  maxDegree?: number;
  hotspots?: GraphHotspot[];
  diameter?: number;
}

export interface Finding {
  id: string;
  type: string;
  severity: SmellSeverity;
  message: string;
  entity?: string;
  affected_entities?: string[];
  recommendation?: string;
  metric_value?: number;
}

// ─── Smell Types ──────────────────────────────────────────────────────────────

export type SmellType = 
  | 'god_class'
  | 'fat_controller'
  | 'long_method'
  | 'feature_envy'
  | 'data_class'
  | 'lazy_class';

export type SmellSeverity = 'critical' | 'high' | 'medium' | 'low';

export interface Smell {
  entity: string;
  smell_type: SmellType;
  severity: SmellSeverity;
  description: string;
  metric_value?: number;
  threshold?: number;
  recommendation?: string;
}

export type SmellSummary = {
  total_smells?: number;
  by_severity?: Partial<Record<SmellSeverity, number>>;
  by_type?: Partial<Record<string, number>>;
  allDetected?: Smell[];
  [key: string]: unknown;
};

// ─── Insight Types ────────────────────────────────────────────────────────────

export type InsightCategory =
  | 'layer_violation'
  | 'god_class'
  | 'hotspot'
  | 'cycle'
  | 'coupling'
  | 'cohesion'
  | 'complexity'
  | 'general';

export type InsightPriority = 'critical' | 'high' | 'medium' | 'low';

export interface Insight {
  category: InsightCategory;
  priority: InsightPriority;
  message: string;
  affected_entities?: string[];
  recommendation?: string;
  metric_value?: number;
  type?: string;
  title?: string;
  description?: string;
  id?: string;
}

export interface InsightSummary {
  total_insights: number;
  by_category: Record<InsightCategory, number>;
  by_priority: Record<InsightPriority, number>;
  top_insights: Insight[];
}

// ─── Architecture Analysis Types ──────────────────────────────────────────────

export interface DimensionScore {
  score: number;
  weight: number;
  interpretation?: string;
}

export interface ArchitectureScore {
  overall: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  dimensions: {
    complexity?: DimensionScore | number;
    coupling?: DimensionScore | number;
    cohesion?: DimensionScore;
    smells?: DimensionScore;
    architecture?: DimensionScore;
    modularity?: DimensionScore;
    maintainability?: DimensionScore | number;
    layering?: DimensionScore;
    hotspots?: number;
    criticalRisks?: number;
  };
}

export interface ArchitectureAnalysis {
  score: ArchitectureScore;
  insights: Insight[];
  smells: {
    summary: SmellSummary;
    [key: string]: unknown;
  };
  graph: GraphMetrics & {
    nodes: GraphNode[];
    edges: GraphEdge[];
    [key: string]: unknown;
  };
  hotspots?: Entity[];
  heavy_classes?: Entity[];
  entity_insights?: Record<string, Insight[]>;
  layer_narrative?: Array<Record<string, unknown>>;
  module_map?: Array<Record<string, unknown>>;
  context_map?: Array<Record<string, unknown>>;
}

// ─── Model Types ──────────────────────────────────────────────────────────────

export interface ProjectMetadata {
  project_name: string;
  language: 'java' | 'python' | 'typescript';
  framework?: string;
  version?: string;
  analyzed_at?: string;
  timestamp?: string;
  analysis_time?: string;
  generated_at?: string;
}

export interface AnalysisModel {
  metadata?: ProjectMetadata;
  project_name?: string;
  entities: EntityMap;
  endpoints?: Endpoint[];
  architecture_analysis?: ArchitectureAnalysis;
  universal?: {
    classes?: Entity[];
    endpoints?: Endpoint[];
    [key: string]: unknown;
  };
  smell_analysis?: {
    smells?: Array<Record<string, unknown>>;
    [key: string]: unknown;
  };
  duplication_analysis?: {
    duplication_pct?: number;
    total_files?: number;
    total_lines?: number;
    duplicated_lines?: number;
    blocks?: Array<{
      file_a?: string;
      start_line_a?: number;
      file_b?: string;
      start_line_b?: number;
      line_count?: number;
      fingerprint?: string;
    }>;
  } | null;
  dead_code_analysis?: {
    count?: number;
    findings?: Array<{
      symbol?: string;
      kind?: string;
      file?: string;
      line?: number;
      confidence?: string;
      reason?: string;
    }>;
  } | null;
  quality_signals_status?: Record<string, unknown>;
  semgrep_status?: {
    available?: boolean;
    [key: string]: unknown;
  };
  stack?: {
    language: string;
    framework: string;
    libraries: string[];
    patterns: string[];
  };
  summary?: ModelSummary;
}

export interface ModelSummary {
  archScore?: ArchitectureScore;
  graph?: GraphMetrics;
  totalClasses?: number;
  totalMethods?: number;
  totalEndpoints?: number;
  totalRisks?: number;
  insights?: Insight[];
  risks?: Array<Record<string, unknown>>;
  [key: string]: unknown;
}

// ─── Summary Types ────────────────────────────────────────────────────────────

export interface Summary {
  projectName: string;
  score: ArchitectureScore;
  graph: GraphMetrics & {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
  smells: SmellSummary;
  insights: Insight[];
  has_enriched_analysis?: boolean;
}

// ─── Component Props Types ────────────────────────────────────────────────────

export interface BaseComponentProps {
  model: AnalysisModel;
  summary: Summary;
}

export interface EntityComponentProps extends BaseComponentProps {
  onOpenEntity?: (entity: Entity) => void;
}

// ─── Timeline / Snapshot Types ────────────────────────────────────────

export interface TimelineLayerSummary {
  entities: number;
  smells: number;
  code_smells?: number;
  critical: number;
}

export interface TimelineEntry {
  analyzed_at: string;
  score: number | null;
  grade: string | null;
  classes_count: number;
  endpoints_count: number;
  smells_count: number;
  complexity_score?: number | null;
  coupling_score?: number | null;
  maintainability_score?: number | null;
  cohesion_score?: number | null;
  layers?: Record<string, TimelineLayerSummary> | null;
}

export interface SnapshotSummary {
  id: string;
  project_id: string;
  score: number | null;
  grade: string | null;
  classes_count: number;
  endpoints_count: number;
  smells_count: number;
  entities_count: number;
  relations_count: number;
  cycles_count: number;
  hotspots_count: number;
  analyzed_at: string;
  is_baseline?: number;
}

export interface SnapshotCompare {
  from: { id: string; analyzed_at: string };
  to: { id: string; analyzed_at: string };
  score: { from: number; to: number; delta: number; trend: string; pct_change: number | null };
  classes_count: { from: number; to: number; delta: number; trend: string; pct_change: number | null };
  smells_count: { from: number; to: number; delta: number; trend: string; pct_change: number | null };
  dimensions: Record<string, { from: number; to: number; delta: number; trend: string; pct_change: number | null }>;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}
