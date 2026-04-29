import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const PUBLIC_FILE = /\.(.*)$/;

export function proxy(request: NextRequest) {
  const accessToken = request.cookies.get('accessToken')?.value;
  const superAdminToken = request.cookies.get('superAdminToken')?.value;
  const url = request.nextUrl.clone();
  const pathname = url.pathname;

  // 1. Static Files & Internal
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/images') ||
    pathname === '/favicon.ico' ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  // 2. Super Admin Routes Logic
  const isSuperAdminPath = pathname.startsWith('/super-admin');
  const isSuperAdminPublicPath = pathname === '/super-admin/login';

  if (isSuperAdminPath) {
    if (isSuperAdminPublicPath) {
      // If already logged in as super admin, go to dashboard
      if (superAdminToken) {
        url.pathname = '/super-admin/dashboard';
        return NextResponse.redirect(url);
      }
      return NextResponse.next();
    }

    // Protection for all other /super-admin/* routes
    if (!superAdminToken && !accessToken) {
      url.pathname = '/super-admin/login';
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // 3. Normal Dashboard Routes Logic
  const isPublicPath =
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/impersonate') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/public');

  if (!accessToken && !isPublicPath) {
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (accessToken && (pathname === '/login' || pathname === '/register')) {
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
};
