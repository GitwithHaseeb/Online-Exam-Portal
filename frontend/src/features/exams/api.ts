import { api } from '@/lib/api';
import type { ApiResponse, Exam, ExamAttempt } from '@/types';

export function fetchExams(params?: Record<string, string>) {
  const q = new URLSearchParams(params).toString();
  return api.get<ApiResponse<Exam[]>>(`/exams?${q}`);
}

export function fetchStudentExams() {
  return api.get<ApiResponse<{ upcoming: Exam[]; past: Exam[] }>>('/exams/student/my-exams');
}

export function createExam(data: Record<string, unknown>) {
  return api.post<ApiResponse<Exam>>('/exams', data);
}

export function getExam(id: string) {
  return api.get<ApiResponse<Exam>>(`/exams/${id}`);
}

export function startExam(examId: string) {
  return api.post<ApiResponse<{ attempt: ExamAttempt; exam: Exam; sessionToken: string }>>(
    `/exams/${examId}/start`
  );
}

export function saveAnswer(examId: string, answer: Record<string, unknown>) {
  return api.post<ApiResponse<unknown>>(`/exams/${examId}/answer`, answer);
}

export function submitExam(examId: string) {
  return api.post<ApiResponse<unknown>>(`/exams/${examId}/submit`);
}

export function reportTabSwitch(examId: string) {
  return api.post<ApiResponse<{ tabSwitchCount: number }>>(`/exams/${examId}/tab-switch`);
}
