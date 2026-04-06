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

    // Récupérer les prêts actifs de l'utilisateur
    const loans = await prisma.loan.findMany({
      where: {
        userId: user.userId,
        status: 'ACTIVE'
      },
      include: {
        equipment: {
          select: {
            id: true,
            name: true,
            serialNumber: true,
            qrCode: true
          }
        }
      },
      orderBy: {
        startedAt: 'desc'
      }
    })

    return NextResponse.json({
      success: true,
      loans
    })

  } catch (error: any) {
    console.error('Get loans error:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
