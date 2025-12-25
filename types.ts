
export type Category = 'Vegetables' | 'Animals' | 'Birds' | 'Household Items' | 'Colors';

export type TaskType = 'VISUAL' | 'DICTATION';

export interface LessonItem {
  id: string;
  category: Category;
  english: string;
  telugu: string;
  transliteration: string;
  imagePrompt: string;
}

export interface SessionItem extends LessonItem {
  taskType: TaskType;
}

export interface UserProgress {
  points: number;
  streak: number;
  completedItems: string[];
}

export enum AppState {
  HOME = 'HOME',
  SESSION = 'SESSION'
}
