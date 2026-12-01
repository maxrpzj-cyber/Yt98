export type AnalysisDepth = 'quick' | 'deep' | 'study';

export type AnalysisTone = 'analytical' | 'conversational' | 'technical';

export interface VideoMetadata {
  videoId: string;
  canonicalUrl: string;
  title: string;
  authorName: string;
  authorUrl?: string;
  thumbnailUrl: string;
}

export interface TimelineSegment {
  startTime: string;
  endTime: string;
  startSeconds: number;
  sectionTitle: string;
  simultaneousTranslation: string;
  analyticalNote: string;
}

export interface GlossaryItem {
  term: string;
  persianEquivalent: string;
  explanation: string;
}

export interface CriticalInsights {
  strengths: string[];
  limitationsOrQuestions: string[];
  practicalApplications: string[];
}

export interface VideoAnalysisResult {
  id: string;
  createdAt: string;
  depth: AnalysisDepth;
  tone: AnalysisTone;
  metadata: VideoMetadata;
  persianTitle: string;
  detectedLanguage: string;
  estimatedDuration: string;
  topics: string[];
  executiveSummary: string;
  coreThesis: string;
  keyTakeaways: string[];
  visualAndStructuralAnalysis: string;
  criticalInsights: CriticalInsights;
  timeline: TimelineSegment[];
  glossary: GlossaryItem[];
  suggestedQuestions: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface StreamProgressEvent {
  type: 'progress' | 'metadata' | 'result' | 'error';
  stage?: string;
  message?: string;
  metadata?: VideoMetadata;
  result?: VideoAnalysisResult;
}
