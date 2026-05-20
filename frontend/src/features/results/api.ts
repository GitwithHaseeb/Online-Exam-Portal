import { api } from '@/lib/api';
import type { ApiResponse, ExamAttempt } from '@/types';

export function fetchMyAttempts() {
  return api.get<ApiResponse<ExamAttempt[]>>('/attempts/my');
}

export function getAttempt(id: string) {
  return api.get<ApiResponse<ExamAttempt & { detailedAnswers?: unknown[] }>>(`/attempts/${id}`);
}

export function downloadGradeSheet(attemptId: string) {
  return api.download(`/attempts/${attemptId}/pdf`, `grade-sheet-${attemptId}.pdf`);
}

export function manualGrade(attemptId: string, data: Record<string, unknown>) {
  return api.patch<ApiResponse<ExamAttempt>>(`/attempts/${attemptId}/grade`, data);
}

export function fetchExamAttempts(examId: string) {
  return api.get<ApiResponse<ExamAttempt[]>>(`/exams/${examId}/attempts`);
}
