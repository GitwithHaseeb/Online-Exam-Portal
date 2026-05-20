export type UserRole = 'admin' | 'instructor' | 'student';
export type QuestionType = 'mcq_single' | 'mcq_multiple' | 'true_false' | 'short_answer';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type ExamStatus = 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  batch?: { _id: string; name: string; code: string };
  avatar?: string;
}

export interface QuestionOption {
  _id: string;
  text: string;
  isCorrect?: boolean;
}

export interface Question {
  _id: string;
  text: string;
  type: QuestionType;
  options: QuestionOption[];
  correctAnswer?: string;
  category: string;
  subject: string;
  difficulty: Difficulty;
  marks: number;
  tags?: string[];
}

export interface Batch {
  _id: string;
  name: string;
  code: string;
  description?: string;
  students?: User[];
}

export interface Exam {
  _id: string;
  title: string;
  description?: string;
  duration: number;
  passingMarks: number;
  totalMarks: number;
  startTime: string;
  endTime: string;
  questions: string[] | Question[];
  batches: string[] | Batch[];
  status: ExamStatus;
  allowReview?: boolean;
  shuffleQuestions?: boolean;
}

export interface ExamAnswer {
  questionId: string;
  selectedOptions?: string[];
  textAnswer?: string;
  markedForReview?: boolean;
  isCorrect?: boolean;
  marksAwarded?: number;
}

export interface ExamAttempt {
  _id: string;
  exam: Exam | string;
  student: User | string;
  answers: ExamAnswer[];
  status: 'in_progress' | 'submitted' | 'graded' | 'expired';
  startedAt: string;
  submittedAt?: string;
  expiresAt: string;
  score: number;
  percentage: number;
  passed: boolean;
  tabSwitchCount: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
