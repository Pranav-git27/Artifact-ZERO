
export interface StaticFeature {
  name: string;
  value: string | number;
  significance: string;
}

export interface BehaviorPattern {
  category: string;
  description: string;
  threatLevel: 'Low' | 'Medium' | 'High' | 'Critical';
}

export interface MitreMapping {
  tactic: string;
  technique: string;
  description: string;
}

export interface KillChainStep {
  stage: string;
  action: string;
  objective: string;
}

export interface RiskVector {
  category: string;
  score: number; // 0-10
}

export interface AnalysisResult {
  fileName: string;
  malwareType: string;
  confidenceScore: number;
  riskScore: number;
  riskLabel: 'Low' | 'Medium' | 'High' | 'Critical';
  summary: string;
  staticFeatures: StaticFeature[];
  behaviors: BehaviorPattern[];
  mitreMappings: MitreMapping[];
  killChain: KillChainStep[];
  riskBreakdown: RiskVector[];
  yaraRule: string;
  mitigationSuggestions: string[];
  analystNotes: string;
}

export interface MockFileReport {
  fileName: string;
  fileSize: string;
  entropy: number;
  imports: string[];
  strings: string[];
  networkIndicators: string[];
}
