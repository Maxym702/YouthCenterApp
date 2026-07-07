import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout as logoutAction, setCredentials } from '../store/authSlice';
import { loginRequest, logoutRequest } from '../api/auth.api';
import { tokenStorage } from '../api/client';

export function useAuth() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await loginRequest(email, password);
      dispatch(setCredentials(result));
      return result.user;
    },
    [dispatch],
  );

  const logout = useCallback(async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    if (refreshToken) {
      try {
        await logoutRequest(refreshToken);
      } catch {
        // ignore network errors on logout
      }
    }
    dispatch(logoutAction());
    navigate('/login', { replace: true });
  }, [dispatch, navigate]);

  return { user, isAuthenticated, login, logout };
}
