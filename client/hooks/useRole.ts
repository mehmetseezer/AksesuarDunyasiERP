import { useAuth } from '@/contexts/AuthContext';

export type Role = 'ADMIN' | 'MANAGER' | 'STAFF';

export const useRole = () => {
  const { user } = useAuth();
  const userRole = user?.role as Role | undefined;

  const hasRole = (role: Role) => userRole === role;
  const hasAnyRole = (roles: Role[]) => roles.includes(userRole as Role);
  
  return {
    role: userRole,
    isAdmin: userRole === 'ADMIN',
    isManager: userRole === 'MANAGER',
    isStaff: userRole === 'STAFF',
    hasRole,
    hasAnyRole,
  };
};
