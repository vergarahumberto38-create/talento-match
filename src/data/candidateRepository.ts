import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { candidateSchema, SEED_CANDIDATES, type Candidate } from '../domain/candidate'

const STORAGE_KEY = 'talento-match:candidates'
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export interface CandidateRepository {
  list(): Promise<Candidate[]>
  save(candidate: Candidate): Promise<Candidate>
  remove(id: string): Promise<void>
  isRemote(): boolean
}

function readLocal(): Candidate[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (!Array.isArray(value)) return SEED_CANDIDATES
    const valid: Candidate[] = []
    for (const item of value) {
      const result = candidateSchema.safeParse(item)
      if (result.success) valid.push(result.data)
    }
    return valid
  } catch {
    return SEED_CANDIDATES
  }
}

function writeLocal(candidates: Candidate[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(candidates))
}

export function createCandidateRepository(): CandidateRepository {
  let client: SupabaseClient | null = null
  if (url && key) client = createClient(url, key)

  if (!client) {
    return {
      isRemote: () => false,
      list: async () => readLocal(),
      save: async (candidate) => {
        const data = candidateSchema.parse(candidate)
        const saved = { ...data, id: data.id ?? crypto.randomUUID() }
        const candidates = readLocal()
        writeLocal([saved, ...candidates.filter((item) => item.id !== saved.id)])
        return saved
      },
      remove: async (id) => {
        writeLocal(readLocal().filter((candidate) => candidate.id !== id))
      },
    }
  }

  return {
    isRemote: () => true,
    list: async () => {
      const { data, error } = await client.from('candidates').select('*').order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []).map((item) => candidateSchema.parse({ ...item, experience: item.experience_years }))
    },
    save: async (candidate) => {
      const data = candidateSchema.parse(candidate)
      const { data: auth, error: authError } = await client.auth.getUser()
      if (authError || !auth.user) throw new Error('Debes iniciar sesión para publicar un perfil')
      const { data: saved, error } = await client.from('candidates').upsert({
        id: data.id,
        owner_id: auth.user.id,
        name: data.name,
        email: data.email,
        title: data.title,
        area: data.area,
        city: data.city,
        experience_years: data.experience,
        education: data.education,
        modality: data.modality,
        salary: data.salary,
        bio: data.bio,
        skills: data.skills,
        videos: data.videos,
      }).select('*').single()
      if (error) throw error
      return candidateSchema.parse({ ...saved, experience: saved.experience_years })
    },
    remove: async (id) => {
      const { error } = await client.from('candidates').delete().eq('id', id)
      if (error) throw error
    },
  }
}
