import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const loanSchema = z.object({
  equipmentQrCode: z.string().min(1),
  userQrCode: z.string().min(1),
  requestComment: z.string().optional()
})

const returnSchema = z.object({
  equipmentQrCode: z.string().min(1),
  returnComment: z.string().optional()
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { equipmentQrCode, userQrCode, requestComment } = loanSchema.parse(body)

    // Trouver l'équipement par QR Code
    const equipment = await prisma.equipment.findUnique({
      where: { qrCode: equipmentQrCode }
    })

    if (!equipment) {
      return NextResponse.json(
        { error: 'Équipement non trouvé' },
        { status: 404 }
      )
    }

    // Vérifier si l'équipement est disponible
    if (equipment.status !== 'AVAILABLE') {
      return NextResponse.json(
        { error: 'Équipement non disponible pour le prêt' },
        { status: 400 }
      )
    }

    // Trouver l'utilisateur par QR Code
    const user = await prisma.user.findUnique({
      where: { qrCode: userQrCode }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    // Vérifier que l'utilisateur est actif
    if (user.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Utilisateur non actif - impossible d\'emprunter' },
        { status: 403 }
      )
    }

    // Vérifier si l'utilisateur a déjà des prêts en cours
    const activeLoans = await prisma.loan.findMany({
      where: {
        userId: user.id,
        status: 'ACTIVE'
      }
    })

    if (activeLoans.length >= 3) { // Limite de 3 prêts simultanés
      return NextResponse.json(
        { error: 'Limite de prêts simultanés atteinte (3)' },
        { status: 400 }
      )
    }

    // Créer le prêt et mettre à jour le statut de l'équipement
    const [loan] = await prisma.$transaction([
      prisma.loan.create({
        data: {
          userId: user.id,
          equipmentId: equipment.id,
          requestComment: requestComment || null,
          expectedReturnAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 jours
          status: 'ACTIVE',
          startedAt: new Date()
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          },
          equipment: {
            select: {
              id: true,
              name: true,
              serialNumber: true
            }
          }
        }
      }),
      prisma.equipment.update({
        where: { id: equipment.id },
        data: { status: 'BUSY' }
      })
    ])

    return NextResponse.json({
      success: true,
      message: 'Prêt enregistré avec succès',
      loan
    })

  } catch (error: any) {
    console.error('Error creating loan:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors du prêt' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { equipmentQrCode, returnComment } = returnSchema.parse(body)

    // Trouver l'équipement par QR Code
    const equipment = await prisma.equipment.findUnique({
      where: { qrCode: equipmentQrCode }
    })

    if (!equipment) {
      return NextResponse.json(
        { error: 'Équipement non trouvé' },
        { status: 404 }
      )
    }

    // Trouver le prêt actif pour cet équipement
    const activeLoan = await prisma.loan.findFirst({
      where: {
        equipmentId: equipment.id,
        status: 'ACTIVE'
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    })

    if (!activeLoan) {
      return NextResponse.json(
        { error: 'Aucun prêt en cours pour cet équipement' },
        { status: 404 }
      )
    }

    // Mettre à jour le prêt et le statut de l'équipement
    const [updatedLoan] = await prisma.$transaction([
      prisma.loan.update({
        where: { id: activeLoan.id },
        data: {
          status: 'RETURNED',
          returnedAt: new Date(),
          returnComment: returnComment || null
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          },
          equipment: {
            select: {
              id: true,
              name: true,
              serialNumber: true
            }
          }
        }
      }),
      prisma.equipment.update({
        where: { id: equipment.id },
        data: { status: 'AVAILABLE' }
      })
    ])

    return NextResponse.json({
      success: true,
      message: 'Équipement retourné avec succès',
      loan: updatedLoan
    })

  } catch (error: any) {
    console.error('Error returning equipment:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors du retour' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const userId = searchParams.get('userId')
    const equipmentId = searchParams.get('equipmentId')

    let whereClause: any = {}

    if (status) {
      whereClause.status = status
    }

    if (userId) {
      whereClause.userId = userId
    }

    if (equipmentId) {
      whereClause.equipmentId = equipmentId
    }

    const loans = await prisma.loan.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        equipment: {
          select: {
            id: true,
            name: true,
            serialNumber: true,
            status: true
          }
        }
      },
      orderBy: {
        requestedAt: 'desc'
      }
    })

    return NextResponse.json({
      success: true,
      loans
    })
  } catch (error: any) {
    console.error('Error fetching loans:', error)
    return NextResponse.json(
      { error: 'Failed to fetch loans' },
      { status: 500 }
    )
  }
}
