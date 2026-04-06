import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

declare global {
  // Prevent multiple Prisma instances in development hot-reload
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined
}

export const prisma =
  global.__prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  global.__prisma = prisma
}

/**
 * Creates or verifies the default admin account from .env variables.
 * Called once on server startup.
 */
export async function ensureDefaultAdmin(): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_PASSWORD

  if (!adminEmail || !adminPassword) {
    console.warn('[Prisma] ADMIN_EMAIL ou ADMIN_PASSWORD non défini dans .env')
    return
  }

  try {
    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminEmail },
    })

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(adminPassword, 12)
      const admin = await prisma.user.create({
        data: {
          name: 'Administrateur',
          email: adminEmail,
          password: hashedPassword,
          role: 'ADMIN',
          status: 'ACTIVE',
          gender: 'HOMME',
          qrCode: `ADMIN-${crypto.randomUUID()}`,
        },
      })
      console.log(`[Prisma] ✅ Admin créé : ${admin.email}`)
    } else {
      console.log(`[Prisma] ℹ️  Admin existe déjà : ${existingAdmin.email}`)
    }
  } catch (error) {
    console.error('[Prisma] ❌ Erreur création admin :', error)
  }
}

// Run once on module load (server-side only)
ensureDefaultAdmin().catch(console.error)