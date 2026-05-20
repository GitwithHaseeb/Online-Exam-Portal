import { api } from '@/lib/api';
import type { ApiResponse, Question } from '@/types';

export function fetchQuestions(params?: Record<string, string>) {
  const q = new URLSearchParams(params).toString();
  return api.get<ApiResponse<Question[]>>(`/questions?${q}`);
}

export function createQuestion(data: Record<string, unknown>) {
  return api.post<ApiResponse<Question>>('/questions', data);
}

export function updateQuestion(id: string, data: Partial<Question>) {
  return api.patch<ApiResponse<Question>>(`/questions/${id}`, data);
}

export function deleteQuestion(id: string) {
  return api.delete<ApiResponse<unknown>>(`/questions/${id}`);
}

export function bulkCreateQuestions(questions: Partial<Question>[]) {
  return api.post<ApiResponse<Question[]>>('/questions/bulk', { questions });
}
