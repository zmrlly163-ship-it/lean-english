export interface DialogueLine {
  id: string;
  speaker: 'A' | 'B' | 'Narrator';
  en: string;
  zh: string;
}

export interface VocabularyItem {
  word: string;
  phonetic: string;
  pos: string;
  meaning: string;
  example?: string;
  exampleZh?: string;
}

export interface SentencePattern {
  pattern: string;
  meaning: string;
  usage: string;
  example: string;
  exampleZh: string;
  variations?: string[];
}

export type ScenarioCategory =
  | 'travel'
  | 'business'
  | 'daily'
  | 'social'
  | 'shopping'
  | 'dining';

export interface Scenario {
  id: string;
  title: string;
  titleEn: string;
  category: ScenarioCategory;
  difficulty: 1 | 2 | 3;
  estimatedMinutes: number;
  coverEmoji: string;
  description: string;
  dialogue: DialogueLine[];
  vocabulary: VocabularyItem[];
  patterns: SentencePattern[];
  practiceHints?: string[];
  tags: string[];
}

export const CATEGORY_LABELS: Record<ScenarioCategory, string> = {
  travel: '出行',
  business: '职场',
  daily: '日常',
  social: '社交',
  shopping: '购物',
  dining: '餐饮',
};

export const CATEGORY_COLORS: Record<ScenarioCategory, string> = {
  travel: '#3B82F6',
  business: '#6366F1',
  daily: '#10B981',
  social: '#F59E0B',
  shopping: '#EC4899',
  dining: '#EF4444',
};