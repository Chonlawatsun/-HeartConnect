import apiClient from './apiClient';

export interface AuthResponse {
  token: string;
  user?: {
    id: string;
    email: string;
    fullName: string;
  };
  message?: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface UserLoginPayload {
  email: string;
  password: string;
}

export interface AdminLoginPayload {
  username: string;
  password: string;
}

export const registerUser = async (payload: RegisterPayload) => {
  const res = await apiClient.post<AuthResponse>('/auth/register', payload);
  return res.data;
};

export const loginUser = async (payload: UserLoginPayload) => {
  const res = await apiClient.post<AuthResponse>('/auth/user/login', payload);
  return res.data;
};

export const loginAdmin = async (payload: AdminLoginPayload) => {
  const res = await apiClient.post<AuthResponse>('/auth/admin/login', payload);
  return res.data;
};
