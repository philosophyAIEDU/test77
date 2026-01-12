export type UserLevel = 'beginner' | 'intermediate' | 'advanced';
export type LearningGoal = 'daily' | 'business' | 'exam';

export interface UserProfile {
  level: UserLevel;
  goal: LearningGoal;
  name?: string;
}

export interface UserProgress {
  totalMinutes: number;
  streakDays: number;
  moduleStats: {
    listening: { count: number; minutes: number };
    reading: { count: number; minutes: number };
    writing: { count: number; minutes: number };
    speaking: { count: number; minutes: number };
  };
  currentLevel: UserLevel;
  levelProgress: number; // 0-100
  lastStudyDate?: string;
}
