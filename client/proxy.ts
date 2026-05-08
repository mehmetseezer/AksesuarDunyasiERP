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
      if (superAdminToken) {
        url.pathname = '/super-admin/dashboard';
        return NextResponse.redirect(url);
      }
      return NextResponse.next();
    }

    if (!superAdminToken && !accessToken) {
      url.pathname = '/super-admin/login';
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // 3. Public Routes (Landing Pages & Auth)
  const isPublicPath =
    pathname === '/' ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/impersonate') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/hakkimizda') ||
    pathname.startsWith('/hizmetlerimiz') ||
    pathname.startsWith('/iletisim') ||
    pathname.startsWith('/showcase') ||
    pathname.startsWith('/public');

  // If not logged in and trying to access a protected route
  if (!accessToken && !isPublicPath) {
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // If already logged in and trying to access login/register, go to dashboard
  if (accessToken && (pathname === '/login' || pathname === '/register')) {
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
};
