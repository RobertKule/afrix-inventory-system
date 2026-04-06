import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'

function toCSV(headers: string[], rows: string[][]): string {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`
  return [
    headers.map(escape).join(','),
    ...rows.map(r => r.map(escape).join(',')),
  ].join('\r\n')
}

export async function GET(request: NextRequest) {
  const user = await getUserFromRequest(request)
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }

  const { searchParams } = request.nextUrl
  const type = searchParams.get('type') ?? 'users'

  try {
    if (type === 'users') {
      const users = await prisma.user.findMany({
        orderBy: { createdAt: 'asc' },
        select: { id: true, name: true, email: true, phone: true, gender: true, role: true, status: true, createdAt: true },
      })
      const csv = toCSV(
        ['ID', 'Nom', 'Email', 'Téléphone', 'Genre', 'Rôle', 'Statut', 'Date inscription'],
        users.map(u => [
          u.id, u.name, u.email, u.phone ?? '', u.gender, u.role, u.status,
          u.createdAt.toISOString(),
        ])
      )
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="utilisateurs_${Date.now()}.csv"`,
        },
      })
    }

    if (type === 'inventory') {
      const equipment = await prisma.equipment.findMany({
        orderBy: { createdAt: 'asc' },
        select: { id: true, name: true, serialNumber: true, status: true, qrCode: true, createdAt: true },
      })
      const csv = toCSV(
        ['ID', 'Nom', 'N° Série', 'Statut', 'QR Code', 'Date ajout'],
        equipment.map(e => [
          e.id, e.name, e.serialNumber, e.status, e.qrCode, e.createdAt.toISOString(),
        ])
      )
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="inventaire_${Date.now()}.csv"`,
        },
      })
    }

    if (type === 'attendance') {
      const attendances = await prisma.attendance.findMany({
        orderBy: { timestamp: 'desc' },
        include: { user: { select: { name: true, email: true } } },
      })
      const csv = toCSV(
        ['ID', 'Utilisateur', 'Email', 'Type', 'Timestamp', 'Lieu', 'Notes'],
        attendances.map(a => [
          a.id, a.user.name, a.user.email, a.type,
          a.timestamp.toISOString(), a.location ?? '', a.notes ?? '',
        ])
      )
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="presences_${Date.now()}.csv"`,
        },
      })
    }

    if (type === 'loans') {
      const loans = await prisma.loan.findMany({
        orderBy: { requestedAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } },
          equipment: { select: { name: true, serialNumber: true } },
        },
      })
      const csv = toCSV(
        ['ID', 'Utilisateur', 'Email', 'Équipement', 'N° Série', 'Statut', 'Demandé le', 'Démarré le', 'Retour prévu', 'Retourné le'],
        loans.map(l => [
          l.id, l.user.name, l.user.email, l.equipment.name, l.equipment.serialNumber,
          l.status, l.requestedAt.toISOString(),
          l.startedAt?.toISOString() ?? '', l.expectedReturnAt?.toISOString() ?? '',
          l.returnedAt?.toISOString() ?? '',
        ])
      )
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="prets_${Date.now()}.csv"`,
        },
      })
    }

    return NextResponse.json({ error: 'Type invalide. Valeurs: users|inventory|attendance|loans' }, { status: 400 })

  } catch (error) {
    console.error('[Export] Error:', error)
    return NextResponse.json({ error: 'Erreur lors de l\'export' }, { status: 500 })
  }
}
