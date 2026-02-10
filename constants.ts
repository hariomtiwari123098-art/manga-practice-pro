
import { Difficulty, UserProfile, UserStats } from './types';

export const BADGES = [
  { id: 'first_draw', name: 'First Stroke', description: 'Complete your first drawing', icon: '🎨' },
  { id: 'week_streak', name: '7-Day Spark', description: 'Maintain a 7-day streak', icon: '🔥' },
  { id: 'month_streak', name: '30-Day Flame', description: 'Maintain a 30-day streak', icon: '🌋' },
  { id: 'master_artist', name: 'Master Artist', description: 'Reach Level 10', icon: '👑' },
  { id: 'prolific', name: 'Prolific Creator', description: '100 total drawings', icon: '📚' },
];

export const THEME_COLORS = [
  { name: 'Violet', hex: '#7c3aed', shadow: '#5b21b6' },
  { name: 'Blue', hex: '#1cb0f6', shadow: '#1899d6' },
  { name: 'Green', hex: '#58cc02', shadow: '#46a302' },
  { name: 'Orange', hex: '#ff9600', shadow: '#cc7a00' },
  { name: 'Rose', hex: '#f43f5e', shadow: '#be123c' },
  { name: 'Cyan', hex: '#06b6d4', shadow: '#0891b2' },
  { name: 'Gold', hex: '#fbbf24', shadow: '#d97706' },
  { name: 'Emerald', hex: '#10b981', shadow: '#059669' },
  { name: 'Pink', hex: '#ec4899', shadow: '#be185d' },
  { name: 'Indigo', hex: '#6366f1', shadow: '#4338ca' },
  { name: 'Amber', hex: '#f59e0b', shadow: '#b45309' },
  { name: 'Lime', hex: '#84cc16', shadow: '#4d7c0f' },
];

export const INITIAL_STATS: UserStats = {
  xp: 0,
  streak: 0,
  maxStreak: 0,
  totalDrawings: 0,
  totalMinutes: 0,
  dailyMinutes: {},
  level: 1,
  lastDrawingDate: null,
  history: {},
  badges: [],
  masterProgress: {},
  bonusProgress: {},
  dismissedTaskDate: null,
  taskHistory: [],
  mascotStates: {},
};

export const INITIAL_PROFILE: UserProfile = {
  name: 'Artist',
  difficulty: Difficulty.BEGINNER,
  reminderTime: '21:00',
  onboarded: false,
  theme: 'system',
  primaryColor: '#7c3aed',
  avatarType: 'avatar',
  avatarSeed: 'Artist',
  mascotsLocked: false,
};
