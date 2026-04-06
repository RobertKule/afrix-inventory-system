import { NextRequest, NextResponse } from 'next/server'
import { clearAuthCookies } from '@/lib/jwt'

export async function POST(request: NextRequest) {
  try {
    // Créer la réponse et effacer les cookies
    const response = NextResponse.json({
      message: 'Déconnexion réussie'
    })

    clearAuthCookies(response)

    return response

  } catch (error: any) {
    console.error('Logout error:', error)
    
    return NextResponse.json(
      { error: 'Erreur lors de la déconnexion' },
      { status: 500 }
    )
  }
}
