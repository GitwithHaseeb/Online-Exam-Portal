import { api } from '@/lib/api';
import type { ApiResponse } from '@/types';

export function fetchDashboard(role: 'admin' | 'instructor' | 'student') {
  return api.get<ApiResponse<Record<string, unknown>>>(`/dashboard/${role}`);
}
