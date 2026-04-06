import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcrypt'
import { signAccessToken, signRefreshToken, setAuthCookies } from '@/lib/jwt'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = loginSchema.parse(body)

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Email ou mot de passe incorrect' },
        { status: 401 }
      )
    }

    // Vérifier si le statut est PENDING (bloquer la connexion)
    if (user.status === 'PENDING') {
      return NextResponse.json(
        { error: 'Votre compte est en attente de validation par l\'administrateur' },
        { status: 403 }
      )
    }

    // Vérifier si le statut est INACTIVE ou SUSPENDED
    if (user.status === 'INACTIVE' || user.status === 'SUSPENDED') {
      return NextResponse.json(
        { error: 'Votre compte est désactivé. Veuillez contacter l\'administrateur' },
        { status: 403 }
      )
    }

    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Email ou mot de passe incorrect' },
        { status: 401 }
      )
    }

    // Créer les tokens JWT
    const accessToken = await signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      status: user.status
    })

    const refreshToken = await signRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      status: user.status
    })

    // Créer la réponse et définir les cookies
    const response = NextResponse.json({
      message: 'Connexion réussie',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    })

    // Définir les cookies HTTP-only
    setAuthCookies(response, accessToken, refreshToken)

    return response

  } catch (error: any) {
    console.error('Login error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
