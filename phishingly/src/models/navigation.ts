import { DifficultyFilter } from './email';

export type AppTab =
  | 'home'
  | 'quiz'
  | 'examples'
  | 'learn'
  | 'progress'
  | 'profile';

export interface QuizRouteParams {
  difficulty: DifficultyFilter;
  sessionTrigger: number;
}

export interface NavigationState {
  activeTab: AppTab;
  quizParams: QuizRouteParams;
}
