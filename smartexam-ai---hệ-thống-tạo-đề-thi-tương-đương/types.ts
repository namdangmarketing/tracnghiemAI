
export interface Question {
  id: string;
  text: string;
  type: 'multiple_choice' | 'essay';
  options?: string[];
  answer: string;
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic?: string;
}

export interface Exam {
  title: string;
  description: string;
  questions: Question[];
  metadata: {
    grade?: string;
    subject?: string;
    totalPoints: number;
    durationMinutes: number;
  };
}

export interface GenerationConfig {
  count: number;
  variationLevel: 'low' | 'medium' | 'high';
}

export type AppStatus = 'idle' | 'uploading' | 'analyzing' | 'generating' | 'reviewing';
