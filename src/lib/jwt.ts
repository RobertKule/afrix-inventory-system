import { SignJWT, jwtVerify } from 'jose'
import { NextRequest } from 'next/server'

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-secret-key-change-in-production'
)

const JWT_REFRESH_SECRET = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key-change-in-production'
)

export interface JWTPayload {
  userId: string
  email: string
  role: string
  status: string
  type: 'access' | 'refresh'
}

export async function signAccessToken(payload: Omit<JWTPayload, 'type'>): Promise<string> {
  return await new SignJWT({
    ...payload,
    type: 'access'
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(JWT_SECRET)
}

export async function signRefreshToken(payload: Omit<JWTPayload, 'type'>): Promise<string> {
  return await new SignJWT({
    ...payload,
    type: 'refresh'
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_REFRESH_SECRET)
}

export async function verifyAccessToken(token: string): Promise<JWTPayload> {
  const { payload } = await jwtVerify(token, JWT_SECRET)
  return payload as unknown as JWTPayload
}

export async function verifyRefreshToken(token: string): Promise<JWTPayload> {
  const { payload } = await jwtVerify(token, JWT_REFRESH_SECRET)
  return payload as unknown as JWTPayload
}

export function setAuthCookies(response: any, accessToken: string, refreshToken: string) {
  response.cookies.set('access_token', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 15 * 60, // 15 minutes
    path: '/'
  })

  response.cookies.set('refresh_token', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: '/'
  })
}

export function clearAuthCookies(response: any) {
  response.cookies.set('access_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    path: '/'
  })

  response.cookies.set('refresh_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    path: '/'
  })
}

export async function getUserFromRequest(request: NextRequest): Promise<JWTPayload | null> {
  try {
    const accessToken = request.cookies.get('access_token')?.value
    
    if (!accessToken) {
      return null
    }

    const payload = await verifyAccessToken(accessToken)
    
    // Vérifier que l'utilisateur est toujours actif
    if (payload.status !== 'ACTIVE') {
      return null
    }
    
    return payload
  } catch (error) {
    return null
  }
}

export async function getRefreshTokenFromRequest(request: NextRequest): Promise<JWTPayload | null> {
  try {
    const refreshToken = request.cookies.get('refresh_token')?.value
    
    if (!refreshToken) {
      return null
    }

    const payload = await verifyRefreshToken(refreshToken)
    
    // Vérifier que l'utilisateur est toujours actif
    if (payload.status !== 'ACTIVE') {
      return null
    }
    
    return payload
  } catch (error) {
    return null
  }
}
