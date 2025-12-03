// src/store/authSlice.ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface AuthState {
  token: string | null;
  userRole: 'admin' | 'user' | null;
  isAuthenticated: boolean;
}

interface AuthPayload {
  token: string;
  userRole: 'admin' | 'user';
}

// อ่านจาก localStorage ตอนเริ่มต้นแอป
const loadAuthFromStorage = (): AuthState => {
  try {
    const raw = localStorage.getItem('auth');
    if (!raw) {
      return { token: null, userRole: null, isAuthenticated: false };
    }
    const parsed = JSON.parse(raw) as AuthPayload;
    return {
      token: parsed.token,
      userRole: parsed.userRole,
      isAuthenticated: !!parsed.token,
    };
  } catch {
    return { token: null, userRole: null, isAuthenticated: false };
  }
};

const initialState: AuthState = loadAuthFromStorage();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth(state, action: PayloadAction<AuthPayload>) {
      state.token = action.payload.token;
      state.userRole = action.payload.userRole;
      state.isAuthenticated = true;

      //  เก็บลง localStorage ด้วย
      localStorage.setItem('auth', JSON.stringify(action.payload));
    },
    clearAuth(state) {
      state.token = null;
      state.userRole = null;
      state.isAuthenticated = false;

      //  เคลียร์ localStorage
      localStorage.removeItem('auth');
    },
  },
});

export const { setAuth, clearAuth } = authSlice.actions;
export const logout = clearAuth;
export default authSlice.reducer;
