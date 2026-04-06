import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const attendanceSchema = z.object({
  qrCode: z.string().min(1),
  type: z.enum(['ENTRY', 'EXIT', 'BREAK_START', 'BREAK_END']).optional(),
  location: z.string().optional(),
  notes: z.string().optional()
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { qrCode, type, location, notes } = attendanceSchema.parse(body)

    // Trouver l'utilisateur par QR Code
    const user = await prisma.user.findUnique({
      where: { qrCode }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'QR Code non valide - utilisateur non trouvé' },
        { status: 404 }
      )
    }

    // Vérifier que l'utilisateur est actif
    if (user.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Utilisateur non actif - impossible de pointer' },
        { status: 403 }
      )
    }

    // Récupérer la dernière présence de cet utilisateur aujourd'hui
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const lastAttendance = await prisma.attendance.findFirst({
      where: {
        userId: user.id,
        timestamp: {
          gte: today
        }
      },
      orderBy: {
        timestamp: 'desc'
      }
    })

    let attendanceType = type

    // Si le type n'est pas spécifié, le déterminer automatiquement
    if (!attendanceType) {
      if (!lastAttendance) {
        // Première présence du jour = ENTRY
        attendanceType = 'ENTRY'
      } else {
        // Déterminer le type en fonction de la dernière présence
        switch (lastAttendance.type) {
          case 'ENTRY':
            attendanceType = 'EXIT'
            break
          case 'EXIT':
            attendanceType = 'ENTRY'
            break
          case 'BREAK_START':
            attendanceType = 'BREAK_END'
            break
          case 'BREAK_END':
            attendanceType = 'EXIT'
            break
          default:
            attendanceType = 'ENTRY'
        }
      }
    }

    // Créer la nouvelle présence
    const attendance = await prisma.attendance.create({
      data: {
        userId: user.id,
        type: attendanceType,
        location: location || null,
        notes: notes || null,
        isManual: false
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

    return NextResponse.json({
      success: true,
      message: `Pointage ${attendanceType.toLowerCase()} enregistré avec succès`,
      attendance
    })

  } catch (error: any) {
    console.error('Error creating attendance:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors du pointage' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    const userId = searchParams.get('userId')

    let whereClause: any = {}

    if (date) {
      const targetDate = new Date(date)
      targetDate.setHours(0, 0, 0, 0)
      const nextDay = new Date(targetDate)
      nextDay.setDate(nextDay.getDate() + 1)

      whereClause.timestamp = {
        gte: targetDate,
        lt: nextDay
      }
    }

    if (userId) {
      whereClause.userId = userId
    }

    const attendances = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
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
    console.error('Error fetching attendances:', error)
    return NextResponse.json(
      { error: 'Failed to fetch attendances' },
      { status: 500 }
    )
  }
}
