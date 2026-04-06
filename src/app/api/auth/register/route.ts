import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import { prisma } from '@/lib/prisma'
import { registerFullSchema } from '@/lib/validations/auth'

export async function POST(request: NextRequest) {
  try {
    // Vérifier le content-type
    const contentType = request.headers.get('content-type')
    if (!contentType?.includes('application/json')) {
      return NextResponse.json(
        { error: 'Content-Type doit être application/json' },
        { status: 400 }
      )
    }

    // Parser le body avec validation
    let body
    try {
      body = await request.json()
      console.log('Données reçues:', body)
    } catch (parseError) {
      return NextResponse.json(
        { error: 'JSON invalide' },
        { status: 400 }
      )
    }
    
    // Validation des données
    try {
      const validatedData = registerFullSchema.parse(body)
      console.log('Données validées:', validatedData)
      
      // Vérifier si l'email existe déjà
      const existingUser = await prisma.user.findUnique({
        where: { email: validatedData.email }
      })
      
      if (existingUser) {
        return NextResponse.json(
          { error: 'Cet email est déjà utilisé' },
          { status: 400 }
        )
      }
      
      // Hacher le mot de passe
      const saltRounds = 12
      const hashedPassword = await bcrypt.hash(validatedData.password, saltRounds)
      console.log('Mot de passe haché avec succès')
      
      // Générer un QR code unique avec crypto.randomUUID()
      const qrCode = crypto.randomUUID()
      console.log('QR Code généré:', qrCode)
      
      // Créer l'utilisateur avec tous les champs requis
      const userData = {
        name: validatedData.name,
        email: validatedData.email,
        phone: validatedData.phone || null,
        gender: validatedData.gender,
        role: validatedData.role,
        password: hashedPassword,
        qrCode: qrCode,
        status: 'PENDING' as const
      }
      
      console.log('Données utilisateur à insérer:', userData)
      
      const user = await prisma.user.create({
        data: userData,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          gender: true,
          role: true,
          qrCode: true,
          status: true,
          createdAt: true
        }
      })
      
      console.log('Utilisateur créé avec succès:', user)
      
      return NextResponse.json({
        message: 'Inscription réussie',
        user
      })
      
    } catch (validationError) {
      console.error('Erreur de validation:', validationError)
      if (validationError instanceof Error && validationError.name === 'ZodError') {
        return NextResponse.json(
          { error: 'Données invalides', details: validationError.message },
          { status: 400 }
        )
      }
      throw validationError
    }
    
  } catch (error: any) {
    console.error('Erreur Prisma détaillée:', error)
    
    // Gestion des erreurs Prisma
    if (error instanceof Error) {
      if (error.message.includes('Unique constraint')) {
        return NextResponse.json(
          { error: 'Cet email est déjà utilisé' },
          { status: 400 }
        )
      }
      
      if (error.message.includes('Database')) {
        return NextResponse.json(
          { error: 'Erreur de base de données' },
          { status: 500 }
        )
      }
    }
    
    return NextResponse.json(
      { message: error.message || 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
