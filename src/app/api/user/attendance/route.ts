import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    // Vérifier l'authentification
    const user = await getUserFromRequest(request)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      )
    }

    // Récupérer l'historique de présence de l'utilisateur
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const attendances = await prisma.attendance.findMany({
      where: {
        userId: user.userId,
        timestamp: {
          gte: today
        }
      },
      orderBy: {
        timestamp: 'desc'
      }
    })

    return NextResponse.json({
      success: true,
      attendances
    })

  } catch (error: any) {
    console.error('Get attendance error:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
