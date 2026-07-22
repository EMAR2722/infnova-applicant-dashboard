import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/'];
  
  // Protected routes that require authentication
  const protectedRoutes = ['/dashboard', '/applicants', '/review-queue', '/shortlisted', '/settings'];

  // Check if the current path is a protected route
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  
  // Check if the current path is a public route
  const isPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith(route));

  // Note: Since auth uses localStorage (client-side), middleware cannot access the token
  // Route protection is handled client-side in dashboard-layout.tsx and login page
  // This middleware is kept for future server-side auth implementation

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
