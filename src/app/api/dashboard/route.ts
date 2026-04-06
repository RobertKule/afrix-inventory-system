import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Nombre d'étudiants présents actuellement
    const presentUsers = await prisma.attendance.groupBy({
      by: ['userId'],
      where: {
        timestamp: {
          gte: today,
          lt: tomorrow
        }
      }
    })

    // Dernière présence par utilisateur pour déterminer qui est encore là
    const lastAttendances = await prisma.attendance.findMany({
      where: {
        timestamp: {
          gte: today,
          lt: tomorrow
        }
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
      },
      orderBy: {
        timestamp: 'desc'
      }
    })

    // Déterminer qui est encore présent (dernière action = ENTRY ou BREAK_END)
    const currentlyPresent = new Set()
    const processedUsers = new Set()

    for (const attendance of lastAttendances) {
      if (!processedUsers.has(attendance.userId)) {
        if (attendance.type === 'ENTRY' || attendance.type === 'BREAK_END') {
          currentlyPresent.add(attendance.userId)
        }
        processedUsers.add(attendance.userId)
      }
    }

    // Équipements en cours de prêt
    const activeLoans = await prisma.loan.findMany({
      where: {
        status: 'ACTIVE'
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        equipment: {
          select: {
            id: true,
            name: true,
            serialNumber: true
          }
        }
      },
      orderBy: {
        startedAt: 'desc'
      }
    })

    // Équipements en retard (retour prévu dépassé)
    const overdueLoans = await prisma.loan.findMany({
      where: {
        status: 'ACTIVE',
        expectedReturnAt: {
          lt: new Date()
        }
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        equipment: {
          select: {
            id: true,
            name: true,
            serialNumber: true
          }
        }
      },
      orderBy: {
        expectedReturnAt: 'asc'
      }
    })

    // Statistiques générales
    const stats = {
      totalUsers: await prisma.user.count(),
      activeUsers: await prisma.user.count({ where: { status: 'ACTIVE' } }),
      totalEquipments: await prisma.equipment.count(),
      availableEquipments: await prisma.equipment.count({ where: { status: 'AVAILABLE' } }),
      busyEquipments: await prisma.equipment.count({ where: { status: 'BUSY' } }),
      totalLoans: await prisma.loan.count(),
      activeLoans: activeLoans.length,
      overdueLoans: overdueLoans.length
    }

    return NextResponse.json({
      success: true,
      data: {
        presentCount: currentlyPresent.size,
        activeLoans,
        overdueLoans,
        stats
      }
    })

  } catch (error: any) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    )
  }
}
