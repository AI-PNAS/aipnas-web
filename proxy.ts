import { NextResponse, type NextRequest } from 'next/server';
import { getSessionCookieName, verifySessionPayload } from '@/lib/session';

export function proxy(request: NextRequest) {
  const sessionToken = request.cookies.get(getSessionCookieName())?.value;
  const session = sessionToken ? verifySessionPayload(sessionToken) : null;

  if (!session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', `${request.nextUrl.pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/children/:path*',
    '/register',
    '/register/:path*',
    '/child/:path*',
    '/ai-camera',
    '/ai-camera/:path*',
  ],
};
