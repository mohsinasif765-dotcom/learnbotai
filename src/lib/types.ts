export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: string;
};

export type Quiz = {
  id: string;
  title: string;
  questions: QuizQuestion[];
};

export type PerformanceRecord = {
  id: string;
  quizId: string;
  quizTitle: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAt: string;
};

export type Flashcard = {
  id: string;
  front: string;
  back: string;
};

export type FlashcardSet = {
  id: string;
  title: string;
  flashcards: Flashcard[];
};

export type Summary = {
  id: string;
  title: string;
  summary: string;
  keyPoints: string[];
  createdAt: string;
};

export type Notification = {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
  link?: string;
};
