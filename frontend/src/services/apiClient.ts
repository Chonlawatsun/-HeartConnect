// src/services/apiClient.ts
import axios, {
  type AxiosRequestHeaders,
  type InternalAxiosRequestConfig,
} from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// แนบ Authorization header ทุกครั้งก่อนยิง request
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  let token: string | null = null;

  // รองรับทั้งรูปแบบเก่าและใหม่
  // 1) แบบเก่า: เก็บเป็น string 'authToken'
  const rawToken = localStorage.getItem('authToken');
  if (rawToken) {
    token = rawToken;
  } else {
    // 2) แบบใหม่: เก็บเป็น object ใน key 'auth'
    const rawAuth = localStorage.getItem('auth');
    if (rawAuth) {
      try {
        const parsed = JSON.parse(rawAuth) as { token?: string };
        if (parsed.token) token = parsed.token;
      } catch (e) {
        console.warn('Cannot parse auth from localStorage', e);
      }
    }
  }

  if (token) {
    const headers: AxiosRequestHeaders =
      (config.headers as AxiosRequestHeaders) ?? ({} as AxiosRequestHeaders);

    headers.Authorization = `Bearer ${token}`;
    config.headers = headers;
  }

  return config;
});

export default apiClient;
