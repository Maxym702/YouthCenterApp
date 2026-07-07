import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { tokenStorage } from '../api/client';
import { UserRole } from '../types/api';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
}

const USER_STORAGE_KEY = 'yc_user';

function loadStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

const initialState: AuthState = {
  user: loadStoredUser(),
  isAuthenticated: Boolean(tokenStorage.getAccessToken() && loadStoredUser()),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: AuthUser; accessToken: string; refreshToken: string }>,
    ) => {
      state.user = action.payload.user;
      state.isAuthenticated = true;
      tokenStorage.setTokens(action.payload.accessToken, action.payload.refreshToken);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      tokenStorage.clear();
      localStorage.removeItem(USER_STORAGE_KEY);
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
