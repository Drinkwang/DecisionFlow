// 基础类型定义
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// 决策项目类型
export interface DecisionProject extends BaseEntity {
  title: string;
  description: string;
  type: 'decision' | 'brainstorm';
  method: DecisionMethod | BrainstormMethod;
  data: any;
  aiAnalysis?: AIAnalysisResult;
  tags: string[];
  status: 'draft' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
}

// 决策方法枚举
export type DecisionMethod = 
  | 'swot'
  | 'decision_tree'
  | 'pros_cons'
  | 'ahp'
  | 'cost_benefit'
  | 'risk_matrix'
  | 'pareto'
  | 'delphi';

// 头脑风暴方法枚举
export type BrainstormMethod = 
  | 'mind_map'
  | 'six_hats'
  | 'scamper'
  | '5w1h'
  | 'fishbone'
  | 'affinity'
  | 'nominal_group'
  | 'reverse_thinking';

// SWOT分析数据结构
export interface SWOTData {
  strengths: SWOTItem[];
  weaknesses: SWOTItem[];
  opportunities: SWOTItem[];
  threats: SWOTItem[];
  strategies?: {
    so: string[]; // Strengths-Opportunities
    wo: string[]; // Weaknesses-Opportunities
    st: string[]; // Strengths-Threats
    wt: string[]; // Weaknesses-Threats
  };
}

export interface SWOTItem {
  id: string;
  text: string;
  weight: number;
  impact: number;
}

// 决策树数据结构
export interface DecisionTreeData {
  nodes: DecisionNode[];
  edges: DecisionEdge[];
}

export interface DecisionNode {
  id: string;
  type: 'decision' | 'chance' | 'outcome';
  label: string;
  value?: number;
  probability?: number;
  position: { x: number; y: number };
}

export interface DecisionEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  probability?: number;
}

// 优缺点分析数据结构
export interface ProsConsData {
  pros: WeightedItem[];
  cons: WeightedItem[];
  alternatives: Alternative[];
}

export interface WeightedItem {
  id: string;
  text: string;
  weight: number;
  score?: number;
}

export interface Alternative {
  id: string;
  name: string;
  prosScores: { [itemId: string]: number };
  consScores: { [itemId: string]: number };
  totalScore?: number;
}

// 思维导图数据结构
export interface MindMapData {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
  centerNode: string;
}

export interface MindMapNode {
  id: string;
  text: string;
  level: number;
  color?: string;
  position: { x: number; y: number };
  collapsed?: boolean;
}

export interface MindMapEdge {
  id: string;
  source: string;
  target: string;
}

// 六顶思考帽数据结构
export interface SixHatsData {
  white: ThinkingItem[]; // 事实和信息
  red: ThinkingItem[];   // 情感和直觉
  black: ThinkingItem[]; // 谨慎和批判
  yellow: ThinkingItem[]; // 积极和乐观
  green: ThinkingItem[];  // 创造和替代
  blue: ThinkingItem[];   // 控制和组织
}

export interface ThinkingItem {
  id: string;
  text: string;
  timestamp: Date;
  author?: string;
}

// AI分析结果
export interface AIAnalysisResult {
  suggestions: string[];
  risks: RiskAssessment[];
  opportunities: string[];
  recommendations: string;
  confidence: number;
  reasoning: string;
  generatedAt: Date;
  model: string;
}

export interface RiskAssessment {
  description: string;
  probability: number;
  impact: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  mitigation?: string;
}

// AI配置
export interface AIConfig {
  provider: 'openai' | 'anthropic' | 'deepseek' | 'local' | 'custom';
  apiKey: string;
  model: string;
  endpoint?: string;
  maxTokens?: number;
  temperature?: number;
}

// 用户设置
export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  language: 'zh-CN' | 'en-US';
  aiConfig: AIConfig;
  autoSave: boolean;
  exportFormat: 'json' | 'pdf' | 'csv';
  notifications: boolean;
}

// 导出选项
export interface ExportOptions {
  format: 'json' | 'pdf' | 'csv' | 'png';
  includeAIAnalysis: boolean;
  includeCharts: boolean;
  includeMetadata: boolean;
}

// 搜索和过滤
export interface SearchFilters {
  query?: string;
  type?: 'decision' | 'brainstorm';
  method?: DecisionMethod | BrainstormMethod;
  status?: 'draft' | 'in_progress' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

// 统计数据
export interface ProjectStats {
  total: number;
  byType: { [key: string]: number };
  byMethod: { [key: string]: number };
  byStatus: { [key: string]: number };
  recentActivity: number;
}

// 模板
export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  type: 'decision' | 'brainstorm';
  method: DecisionMethod | BrainstormMethod;
  data: any;
  tags: string[];
  isBuiltIn: boolean;
}

// 协作相关（为未来扩展预留）
export interface CollaborationData {
  isShared: boolean;
  shareId?: string;
  permissions: {
    canEdit: boolean;
    canComment: boolean;
    canView: boolean;
  };
  collaborators?: Collaborator[];
}

export interface Collaborator {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'editor' | 'viewer';
  joinedAt: Date;
}

// 通知
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  action?: {
    label: string;
    callback: () => void;
  };
}

// API响应类型
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 组件Props类型
export interface ComponentProps {
  className?: string;
  children?: React.ReactNode;
}

// 表单相关
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'number' | 'date' | 'checkbox';
  required?: boolean;
  placeholder?: string;
  options?: { label: string; value: any }[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: RegExp;
    message?: string;
  };
}

export interface FormData {
  [key: string]: any;
}