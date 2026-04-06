import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const equipmentSchema = z.object({
  name: z.string().min(1),
  serialNumber: z.string().min(1),
  photoUrl: z.string().url().optional().or(z.literal(''))
})

export async function GET(request: NextRequest) {
  try {
    const equipments = await prisma.equipment.findMany({
      select: {
        id: true,
        name: true,
        serialNumber: true,
        photoUrl: true,
        status: true,
        qrCode: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({
      success: true,
      equipments
    })
  } catch (error: any) {
    console.error('Error fetching equipments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch equipments' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, serialNumber, photoUrl } = equipmentSchema.parse(body)

    // Vérifier si le numéro de série existe déjà
    const existingEquipment = await prisma.equipment.findUnique({
      where: { serialNumber }
    })

    if (existingEquipment) {
      return NextResponse.json(
        { error: 'Ce numéro de série existe déjà' },
        { status: 400 }
      )
    }

    // Générer un QR Code unique
    const qrCode = `EQ-${crypto.randomUUID()}`

    const equipment = await prisma.equipment.create({
      data: {
        name,
        serialNumber,
        photoUrl: photoUrl || null,
        qrCode,
        status: 'AVAILABLE'
      },
      select: {
        id: true,
        name: true,
        serialNumber: true,
        photoUrl: true,
        status: true,
        qrCode: true,
        createdAt: true
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Equipment created successfully',
      equipment
    })
  } catch (error: any) {
    console.error('Error creating equipment:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create equipment' },
      { status: 500 }
    )
  }
}
