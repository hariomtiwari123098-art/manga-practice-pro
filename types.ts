
export enum Difficulty {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced'
}

export type ThemeType = 'light' | 'dark' | 'system';

export interface MascotState {
  x: number;
  y: number;
}

export interface UserStats {
  xp: number;
  streak: number;
  maxStreak: number;
  totalDrawings: number;
  totalMinutes: number;
  dailyMinutes: {[date: string]: number};
  level: number;
  lastDrawingDate: string | null;
  history: {[date: string]: boolean};
  badges: string[];
  masterProgress: {[nodeIndex: number]: number}; // 0 to 3 stars per node
  bonusProgress: {[levelIdx: number]: number}; // 0 to 3 stars per level mascot
  dismissedTaskDate: string | null;
  taskHistory: { date: string; prompt: string }[];
  mascotStates: {[levelIdx: number]: MascotState};
}

export interface UserProfile {
  name: string;
  difficulty: Difficulty;
  reminderTime: string;
  onboarded: boolean;
  theme: ThemeType;
  primaryColor: string;
  avatarType: 'avatar' | 'photo';
  avatarSeed: string;
  photoUri?: string;
  mascotsLocked: boolean;
}

export interface ReferenceItem {
  id: string;
  type: 'image' | 'pdf' | 'pinterest';
  url: string;
  title: string;
  timestamp: number;
}

export interface DrawingPrompt {
  id: string;
  text: string;
  category: string;
  difficulty: Difficulty;
}

export type ViewType = 'home' | 'upload' | 'progress' | 'profile' | 'settings' | 'onboarding' | 'master_challenges' | 'timer' | 'references';
