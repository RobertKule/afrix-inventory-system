import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-secret-key-change-in-production'
)

// Public routes — no auth needed
const publicRoutes = ['/', '/login', '/register']
const publicApiRoutes = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh']

// Admin-only routes
const adminRoutes = ['/admin']
const adminApiRoutes = ['/api/admin', '/api/export']

// Staff + Admin routes
const staffRoutes = ['/scan', '/dashboard']
const staffApiRoutes = ['/api/attendance', '/api/loans', '/api/inventory']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public routes and static assets
  if (
    publicRoutes.some(route => pathname === route || (route !== '/' && pathname.startsWith(route))) ||
    publicApiRoutes.some(route => pathname.startsWith(route))
  ) {
    return NextResponse.next()
  }

  // Extract token from cookies
  const accessToken = request.cookies.get('access_token')?.value

  if (!accessToken) {
    return redirectOrUnauthorized(request, pathname)
  }

  // Verify JWT in Edge Runtime (no DB call — jose is edge-compatible)
  let payload: { userId: string; email: string; role: string; status: string; type: string }

  try {
    const { payload: decoded } = await jwtVerify(accessToken, JWT_SECRET)
    payload = decoded as typeof payload
  } catch {
    // Token expired or invalid — clear cookies and redirect
    const response = redirectOrUnauthorized(request, pathname)
    response.cookies.set('access_token', '', { maxAge: 0, path: '/' })
    return response
  }

  // Must be an access token
  if (payload.type !== 'access') {
    return redirectOrUnauthorized(request, pathname)
  }

  const { role } = payload

  // --- ADMIN-ONLY ROUTES ---
  if (
    adminRoutes.some(route => pathname.startsWith(route)) ||
    adminApiRoutes.some(route => pathname.startsWith(route))
  ) {
    if (role !== 'ADMIN') {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Accès refusé — Administrateur requis' }, { status: 403 })
      }
      return NextResponse.redirect(new URL(getRoleHome(role), request.url))
    }
  }

  // --- STAFF + ADMIN ROUTES ---
  if (
    staffRoutes.some(route => pathname.startsWith(route)) ||
    staffApiRoutes.some(route => pathname.startsWith(route))
  ) {
    if (role === 'ETUDIANT' || role === 'STAGIAIRE') {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
      }
      return NextResponse.redirect(new URL('/profile', request.url))
    }
  }

  // --- STUDENT/INTERN: restrict to /profile and their API routes ---
  if (role === 'ETUDIANT' || role === 'STAGIAIRE') {
    const allowedPaths = ['/profile', '/api/user/']
    if (!allowedPaths.some(p => pathname.startsWith(p))) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
      }
      return NextResponse.redirect(new URL('/profile', request.url))
    }
  }

  return NextResponse.next()
}

function redirectOrUnauthorized(request: NextRequest, pathname: string) {
  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }
  const url = request.nextUrl.clone()
  url.pathname = '/login'
  url.searchParams.set('redirect', pathname)
  return NextResponse.redirect(url)
}

function getRoleHome(role: string): string {
  if (role === 'ETUDIANT' || role === 'STAGIAIRE') return '/profile'
  return '/dashboard'
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icons|images|fonts).*)',
  ],
}
