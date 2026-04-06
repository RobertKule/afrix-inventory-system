import { NextRequest, NextResponse } from 'next/server'
import { getRefreshTokenFromRequest, signAccessToken, signRefreshToken, setAuthCookies, clearAuthCookies } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    // Obtenir le refresh token de la requête
    const refreshPayload = await getRefreshTokenFromRequest(request)
    
    if (!refreshPayload) {
      return NextResponse.json(
        { error: 'Refresh token invalide ou manquant' },
        { status: 401 }
      )
    }

    // Vérifier que l'utilisateur existe toujours et est actif
    const user = await prisma.user.findUnique({
      where: { id: refreshPayload.userId }
    })

    if (!user || user.status !== 'ACTIVE') {
      clearAuthCookies(NextResponse.next())
      return NextResponse.json(
        { error: 'Utilisateur non trouvé ou inactif' },
        { status: 401 }
      )
    }

    // Créer un nouvel access token
    const newAccessToken = await signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      status: user.status
    })

    // Créer un nouveau refresh token (rotation des tokens)
    const newRefreshToken = await signRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      status: user.status
    })

    // Créer la réponse et définir les nouveaux cookies
    const response = NextResponse.json({
      message: 'Token rafraîchi avec succès',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    })

    setAuthCookies(response, newAccessToken, newRefreshToken)

    return response

  } catch (error: any) {
    console.error('Token refresh error:', error)
    
    // En cas d'erreur, effacer les cookies
    const response = NextResponse.json(
      { error: 'Erreur lors du rafraîchissement du token' },
      { status: 500 }
    )
    clearAuthCookies(response)
    
    return response
  }
}
