export type ModuleType = 'listening' | 'reading' | 'writing' | 'speaking';

export interface ListeningContent {
  id: string;
  text: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  audioUrl?: string;
}

export interface ReadingContent {
  id: string;
  title: string;
  content: string;
  level: string;
  vocabulary: VocabularyItem[];
  questions: ReadingQuestion[];
}

export interface ReadingQuestion {
  id: string;
  question: string;
  type: 'multiple' | 'open';
  options?: string[];
  answer?: string;
}

export interface WritingPrompt {
  id: string;
  title: string;
  prompt: string;
  type: 'diary' | 'email' | 'essay';
  level: string;
  guidelines?: string[];
}

export interface WritingFeedback {
  original: string;
  corrected: string;
  errors: WritingError[];
  overallFeedback?: string;
}

export interface WritingError {
  type: 'grammar' | 'expression' | 'spelling';
  original: string;
  suggestion: string;
  explanation: string;
  position?: { start: number; end: number };
}

export interface SpeakingSession {
  id: string;
  scenario: string;
  level: string;
  transcript: TranscriptMessage[];
  feedback?: SpeakingFeedback;
  startTime: string;
  endTime?: string;
}

export interface TranscriptMessage {
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
}

export interface SpeakingFeedback {
  pronunciation: number;
  fluency: number;
  grammar: number;
  suggestions: string[];
  overallFeedback?: string;
}

export interface VocabularyItem {
  id: string;
  word: string;
  meaning: string;
  example: string;
  level: string;
  addedDate: string;
  nextReview: string;
  reviewCount: number;
  masteryLevel: number; // 0-5
  source?: string; // 어디서 추가되었는지
}

export interface DailyPlan {
  date: string;
  listening: string;
  reading: string;
  writing: string;
  speaking: string;
}

export interface LearningSession {
  id: string;
  module: ModuleType;
  startTime: string;
  endTime?: string;
  duration: number; // minutes
  completed: boolean;
}
