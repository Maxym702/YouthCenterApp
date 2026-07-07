import { useCallback } from 'react';
import { useAppSelector } from '../store/hooks';
import { UserRole } from '../types/api';

export function useRole() {
  const role = useAppSelector((state) => state.auth.user?.role);

  const hasRole = useCallback(
    (...roles: UserRole[]): boolean => {
      if (!role) return false;
      return roles.includes(role);
    },
    [role],
  );

  return { role, hasRole };
}
