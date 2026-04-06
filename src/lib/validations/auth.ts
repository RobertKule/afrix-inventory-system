import { z } from 'zod'

export const registerStep1Schema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  phone: z.string().min(8, 'Le téléphone doit contenir au moins 8 chiffres'),
  gender: z.enum(['HOMME', 'FEMME', 'AUTRE'])
})

export const registerStep2Schema = z.object({
  role: z.enum(['STAFF', 'ETUDIANT', 'STAGIAIRE']),
  password: z.string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"]
})

export const registerFullSchema = registerStep1Schema.merge(registerStep2Schema)

export type RegisterStep1 = z.infer<typeof registerStep1Schema>
export type RegisterStep2 = z.infer<typeof registerStep2Schema>
export type RegisterFull = z.infer<typeof registerFullSchema>
