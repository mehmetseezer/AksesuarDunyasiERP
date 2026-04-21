'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRole, Role } from '@/hooks/useRole';
import { useAuth } from '@/contexts/AuthContext';

export function withRole<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  allowedRoles: Role[],
  redirectTo = '/'
) {
  return function WithRoleWrapper(props: P) {
    const { hasAnyRole } = useRole();
    const { isLoading, user } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!isLoading && user && !hasAnyRole(allowedRoles)) {
        router.replace(redirectTo);
      }
    }, [isLoading, user, hasAnyRole, allowedRoles, router, redirectTo]);

    // Yükleniyorsa veya yetkisi yoksa render etme (useEffect yönlendirecek)
    if (isLoading || !user || !hasAnyRole(allowedRoles)) {
      return null; 
    }

    return <WrappedComponent {...props} />;
  };
}
