export interface User {
  uid: string;
  displayName: string;
  email: string;
  createdAt: Date;
  streak: number;
  lastPracticeDate: Date | null;
  settings: UserSettings;
}

export type ThemeId = 'ivory' | 'matcha' | 'sakura' | 'mocha';
export type SoundProfile = 'tactile' | 'clicky' | 'thocky' | 'typewriter';
export type BadgeId =
  | 'first_step'
  | 'flawless'
  | 'combo_30'
  | 'speed_40'
  | 'speed_70'
  | 'bilingual'
  | 'streak_3'
  | 'weak_fixer';

export interface WpmDataPoint {
  second: number;
  wpm: number;
  rawWpm: number;
  errors: number;
}

export interface GamificationState {
  xp: number;
  streak: number;
  lastPracticeDate: string | null; // YYYY-MM-DD
  totalCharsTyped: number;
  totalSessions: number;
  practicedLangs: Language[];
  unlockedBadges: BadgeId[];
}

export interface UserSettings {
  theme: ThemeId;
  soundEnabled: boolean;
  soundProfile?: SoundProfile;
  strictMode?: boolean;
  virtualMapping?: boolean;
  showKeyboard?: boolean;
  ghostWpm?: number;
}

export type Language = 'th' | 'en';

export type LessonCategory =
  | 'row_drills'
  | 'n_grams'
  | 'shift_practice'
  | 'punctuation'
  | 'sentences'
  | 'challenge';

export interface Lesson {
  id: string;
  lang: Language;
  category: LessonCategory;
  level: number;
  title: string;
  titleTh: string;
  description: string;
  keys: string[];
  exercises: Exercise[];
}

export interface Exercise {
  id: string;
  text: string;
  minWpm?: number;
  minAccuracy?: number;
}

export interface TypingStats {
  wpm: number;
  rawWpm?: number;
  accuracy: number;
  consistency?: number;
  maxCombo?: number;
  wpmHistory?: WpmDataPoint[];
  correctChars: number;
  incorrectChars: number;
  totalChars: number;
  elapsedTime: number; // seconds
  errorMap: Record<string, number>;
}

export interface ProgressRecord {
  lessonId: string;
  lang: Language;
  level: number;
  bestWpm: number;
  bestAccuracy: number;
  stars?: number;
  completedAt: Date;
  attempts: number;
}

export interface TestResult {
  id?: string;
  lang: Language;
  duration: number; // seconds
  wpm: number;
  rawWpm?: number;
  accuracy: number;
  consistency?: number;
  maxCombo?: number;
  wpmHistory?: WpmDataPoint[];
  mode?: 'timed' | 'words' | 'custom';
  errorMap: Record<string, number>;
  createdAt: Date;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  wpm: number;
  accuracy: number;
  lang: Language;
  createdAt: Date;
}

export type FingerName = 'leftPinky' | 'leftRing' | 'leftMiddle' | 'leftIndex' | 'leftThumb' | 'rightThumb' | 'rightIndex' | 'rightMiddle' | 'rightRing' | 'rightPinky';

export interface KeyInfo {
  key: string;
  label: string;
  shiftLabel?: string;
  finger: FingerName;
  row: number;
  width?: number; // in rem units
}
