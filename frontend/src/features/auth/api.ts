import { api } from '@/lib/api';
import type { ApiResponse, User } from '@/types';

export async function login(email: string, password: string) {
  const res = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/login', {
    email,
    password,
  });
  return res.data;
}

export async function register(data: {
  name: string;
  email: string;
  password: string;
}) {
  const res = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/register', data);
  return res.data;
}

export async function getMe() {
  const res = await api.get<ApiResponse<User>>('/auth/me');
  return res.data;
}

export async function updateProfile(data: { name?: string; avatar?: string }) {
  const res = await api.patch<ApiResponse<User>>('/auth/profile', data);
  return res.data;
}
