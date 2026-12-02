import { z } from 'zod'

export const AREAS = ['Tecnología', 'Diseño', 'Marketing', 'Ventas', 'Administración', 'Finanzas', 'Ingeniería', 'Salud', 'Educación', 'Atención al cliente'] as const
export const EDUCATION = ['Bachiller', 'Técnico', 'Pregrado', 'Posgrado'] as const
export const MODALITIES = ['Remoto', 'Híbrido', 'Presencial'] as const

export const videoSchema = z.object({
  title: z.string().trim().max(100).default(''),
  url: z.url().refine((url) => url.startsWith('https://'), 'El enlace debe comenzar con https://'),
})

export const candidateSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(3, 'Ingresa tu nombre completo').max(100),
  email: z.email('Correo electrónico inválido'),
  title: z.string().trim().min(3, 'Ingresa tu cargo o profesión').max(100),
  area: z.enum(AREAS),
  city: z.string().trim().max(100).default(''),
  experience: z.number().int().min(0).max(60),
  education: z.enum(EDUCATION),
  modality: z.enum(MODALITIES),
  salary: z.number().int().min(0).max(100000),
  bio: z.string().trim().max(1000).default(''),
  skills: z.array(z.string().trim().min(1).max(50)).min(1, 'Añade al menos una skill').max(30),
  videos: z.array(videoSchema).max(10).default([]),
})

export type Candidate = z.infer<typeof candidateSchema>

export const SEED_CANDIDATES: Candidate[] = [
  { id: '1', name: 'Laura Gómez', email: 'laura@ejemplo.com', title: 'Desarrolladora Frontend', area: 'Tecnología', city: 'Barranquilla', experience: 4, education: 'Pregrado', modality: 'Remoto', salary: 1800, bio: 'Construyo interfaces rápidas y accesibles con React y TypeScript.', skills: ['React', 'TypeScript', 'CSS', 'Git'], videos: [{ title: 'Demo de dashboard', url: 'https://www.youtube.com' }] },
  { id: '2', name: 'Andrés Pérez', email: 'andres@ejemplo.com', title: 'Ingeniero de Datos', area: 'Tecnología', city: 'Bogotá', experience: 7, education: 'Posgrado', modality: 'Híbrido', salary: 3200, bio: 'Pipelines de datos en la nube y modelos predictivos para retail.', skills: ['Python', 'SQL', 'AWS', 'Power BI'], videos: [] },
  { id: '3', name: 'Valentina Ruiz', email: 'vale@ejemplo.com', title: 'Diseñadora UX/UI', area: 'Diseño', city: 'Medellín', experience: 5, education: 'Pregrado', modality: 'Remoto', salary: 2200, bio: 'Investigación con usuarios, prototipos y sistemas de diseño.', skills: ['Figma', 'Investigación UX', 'Prototipado', 'CSS'], videos: [{ title: 'Caso de app', url: 'https://vimeo.com' }] },
  { id: '4', name: 'Camilo Torres', email: 'camilo@ejemplo.com', title: 'Ejecutivo de Ventas B2B', area: 'Ventas', city: 'Barranquilla', experience: 6, education: 'Pregrado', modality: 'Presencial', salary: 1500, bio: 'Cierre de cuentas corporativas y manejo de CRM.', skills: ['Negociación', 'CRM', 'Prospección', 'Excel'], videos: [] },
  { id: '5', name: 'Daniela Mora', email: 'dani@ejemplo.com', title: 'Community Manager', area: 'Marketing', city: 'Cali', experience: 2, education: 'Técnico', modality: 'Remoto', salary: 900, bio: 'Contenido para redes, video corto y analítica social.', skills: ['Redes sociales', 'Edición de video', 'Copywriting', 'Canva'], videos: [] },
  { id: '6', name: 'Jorge Salcedo', email: 'jorge@ejemplo.com', title: 'Contador Público', area: 'Finanzas', city: 'Barranquilla', experience: 10, education: 'Posgrado', modality: 'Híbrido', salary: 2600, bio: 'Cierres contables, impuestos y auditoría para pymes.', skills: ['Contabilidad', 'Excel', 'NIIF', 'Impuestos'], videos: [] },
]
