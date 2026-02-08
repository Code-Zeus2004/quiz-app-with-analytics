
export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
}

export interface Quiz {
  id: string;
  title: string;
  topic: string;
  questions: Question[];
  createdAt: number;
}

export interface Answer {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
  timeSpent: number;
  category: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  topic: string;
  score: number;
  totalQuestions: number;
  answers: Answer[];
  timestamp: number;
  duration: number;
}

export interface CategoryStats {
  category: string;
  totalAnswered: number;
  correct: number;
  accuracy: number;
}
