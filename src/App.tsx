import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { AREAS, EDUCATION, MODALITIES, candidateSchema, type Candidate } from './domain/candidate'
import { createCandidateRepository } from './data/candidateRepository'

const repository = createCandidateRepository()

interface Filters {
  query: string
  area: string
  experience: number
  education: string
  modality: string
  city: string
  salary: number
  withVideo: boolean
  skills: string[]
  requireAll: boolean
}

const emptyFilters: Filters = { query: '', area: '', experience: 0, education: '', modality: '', city: '', salary: 0, withVideo: false, skills: [], requireAll: false }

function App() {
  const [view, setView] = useState<'company' | 'candidate'>('company')
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [filters, setFilters] = useState(emptyFilters)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [status, setStatus] = useState(repository.isRemote() ? 'Conectado a Supabase' : 'Modo demo local')

  useEffect(() => {
    repository.list().then(setCandidates).catch(() => setError('No se pudo cargar la lista de candidatos'))
  }, [])

  const skillOptions = useMemo(() => [...new Set(candidates.flatMap((candidate) => candidate.skills))].sort(), [candidates])

  const results = useMemo(() => candidates.map((candidate) => {
    const matches = filters.skills.filter((skill) => candidate.skills.some((item) => item.toLowerCase() === skill.toLowerCase())).length
    return { candidate, matches }
  }).filter(({ candidate, matches }) => {
    const text = `${candidate.name} ${candidate.title} ${candidate.bio} ${candidate.skills.join(' ')}`.toLowerCase()
    if (filters.query && !text.includes(filters.query.toLowerCase())) return false
    if (filters.area && candidate.area !== filters.area) return false
    if (candidate.experience < filters.experience) return false
    if (filters.education && candidate.education !== filters.education) return false
    if (filters.modality && candidate.modality !== filters.modality) return false
    if (filters.city && !candidate.city.toLowerCase().includes(filters.city.toLowerCase())) return false
    if (filters.salary && candidate.salary > filters.salary) return false
    if (filters.withVideo && candidate.videos.length === 0) return false
    if (filters.skills.length && (filters.requireAll ? matches < filters.skills.length : matches === 0)) return false
    return true
  }).sort((a, b) => b.matches - a.matches || b.candidate.experience - a.candidate.experience), [candidates, filters])

  function toggleSkill(skill: string) {
    setFilters((current) => ({ ...current, skills: current.skills.includes(skill) ? current.skills.filter((item) => item !== skill) : [...current.skills, skill] }))
  }

  function resetFilters() {
    setFilters(emptyFilters)
  }

  async function saveProfile(candidate: Candidate) {
    setError('')
    try {
      const saved = await repository.save(candidate)
      setCandidates((current) => [saved, ...current.filter((item) => item.id !== saved.id)])
      setNotice('Perfil publicado correctamente')
      setStatus(repository.isRemote() ? 'Perfil guardado en Supabase' : 'Perfil guardado en este navegador')
      setView('company')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo guardar el perfil')
    }
  }

  async function removeProfile(id: string) {
    try {
      await repository.remove(id)
      setCandidates((current) => current.filter((candidate) => candidate.id !== id))
      setNotice('Perfil eliminado')
    } catch {
      setError('No se pudo eliminar el perfil')
    }
  }

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [notice])

  return (
    <>
      <header>
        <h1>TalentoMatch</h1>
        <span className="status">{status}</span>
        <nav aria-label="Tipo de usuario">
          <button className={view === 'company' ? 'on' : ''} onClick={() => setView('company')}>Soy empresa</button>
          <button className={view === 'candidate' ? 'on' : ''} onClick={() => setView('candidate')}>Soy candidato</button>
        </nav>
      </header>

      {view === 'company' ? (
        <main>
          <aside>
            <div className="panel filter-panel">
              <h2>Filtrar candidatos</h2>
              <Field label="Buscar por nombre, cargo o palabra clave">
                <input value={filters.query} onChange={(event) => setFilters({ ...filters, query: event.target.value })} placeholder="Ej. desarrollador React" />
              </Field>
              <Field label="Área">
                <select value={filters.area} onChange={(event) => setFilters({ ...filters, area: event.target.value })}>
                  <option value="">Todas las áreas</option>{AREAS.map((area) => <option key={area}>{area}</option>)}
                </select>
              </Field>
              <Field label="Skills requeridas">
                <div className="chips">{skillOptions.map((skill) => <button type="button" key={skill} className={`chip ${filters.skills.includes(skill) ? 'on' : ''}`} onClick={() => toggleSkill(skill)}>{skill}</button>)}</div>
              </Field>
              <label className="check"><input type="checkbox" checked={filters.requireAll} onChange={(event) => setFilters({ ...filters, requireAll: event.target.checked })} /> Debe tener todas las skills</label>
              <Field label="Experiencia mínima">
                <select value={filters.experience} onChange={(event) => setFilters({ ...filters, experience: Number(event.target.value) })}>
                  {[0, 1, 3, 5, 10].map((years) => <option key={years} value={years}>{years === 0 ? 'Cualquiera' : `${years} años o más`}</option>)}
                </select>
              </Field>
              <Field label="Nivel educativo">
                <select value={filters.education} onChange={(event) => setFilters({ ...filters, education: event.target.value })}>
                  <option value="">Cualquiera</option>{EDUCATION.map((education) => <option key={education}>{education}</option>)}
                </select>
              </Field>
              <Field label="Modalidad">
                <select value={filters.modality} onChange={(event) => setFilters({ ...filters, modality: event.target.value })}>
                  <option value="">Cualquiera</option>{MODALITIES.map((modality) => <option key={modality}>{modality}</option>)}
                </select>
              </Field>
              <Field label="Ciudad"><input value={filters.city} onChange={(event) => setFilters({ ...filters, city: event.target.value })} placeholder="Ej. Barranquilla" /></Field>
              <Field label="Salario máximo (USD/mes)"><input type="number" min="0" value={filters.salary || ''} onChange={(event) => setFilters({ ...filters, salary: Number(event.target.value) })} placeholder="Sin límite" /></Field>
              <label className="check"><input type="checkbox" checked={filters.withVideo} onChange={(event) => setFilters({ ...filters, withVideo: event.target.checked })} /> Solo con videos demostrativos</label>
              <button className="link" type="button" onClick={resetFilters}>Limpiar filtros</button>
            </div>
          </aside>
          <section>
            <p className="count">{results.length} {results.length === 1 ? 'candidato encontrado' : 'candidatos encontrados'}</p>
            {results.length ? results.map(({ candidate, matches }) => (
              <CandidateCard key={candidate.id} candidate={candidate} matches={matches} skillCount={filters.skills.length} onRemove={candidate.id ? () => removeProfile(candidate.id!) : undefined} />
            )) : <div className="empty panel"><b>Ningún candidato cumple estos filtros.</b><p>Amplía los criterios para ver más perfiles.</p></div>}
          </section>
        </main>
      ) : <CandidateForm onSave={saveProfile} />}
      {error && <div className="alert" role="alert">{error}</div>}
      {notice && <div className="toast" role="status">{notice}</div>}
    </>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div className="field"><label>{label}</label>{children}</div>
}

function CandidateCard({ candidate, matches, skillCount, onRemove }: { candidate: Candidate; matches: number; skillCount: number; onRemove?: () => void }) {
  return (
    <article className="card">
      <div>
        <h3>{candidate.name}</h3>
        <div className="meta">{candidate.title} · {candidate.city || 'Sin ciudad'} · {candidate.experience} {candidate.experience === 1 ? 'año' : 'años'} · {candidate.education} · {candidate.modality}</div>
        {candidate.bio && <p className="bio">{candidate.bio}</p>}
        <div className="chips">{candidate.skills.map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div>
        {candidate.videos.length > 0 && <div className="videos">{candidate.videos.map((video) => <a key={video.url} href={video.url} target="_blank" rel="noopener noreferrer">Ver video: {video.title || 'Demo'}</a>)}</div>}
      </div>
      <div className="side">
        {skillCount > 0 && <div className="meter"><b>{matches} de {skillCount} skills</b><i><span style={{ width: `${Math.round(matches / skillCount * 100)}%` }} /></i></div>}
        <div className="salary">{candidate.salary ? `USD ${candidate.salary.toLocaleString('es-CO')}/mes` : 'Salario a convenir'}</div>
        <a className="button" href={`mailto:${candidate.email}?subject=${encodeURIComponent('Oportunidad laboral')}`}>Contactar</a>
        {onRemove && <button className="link" type="button" onClick={onRemove}>Eliminar perfil</button>}
      </div>
    </article>
  )
}

function CandidateForm({ onSave }: { onSave: (candidate: Candidate) => Promise<void> }) {
  const [skills, setSkills] = useState<string[]>([])
  const [skill, setSkill] = useState('')
  const [videos, setVideos] = useState<{ title: string; url: string }[]>([])
  const [videoTitle, setVideoTitle] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState<Omit<Candidate, 'id' | 'skills' | 'videos'>>({
    name: '', email: '', title: '', area: AREAS[0], city: '', experience: 0, education: EDUCATION[2], modality: MODALITIES[0], salary: 0, bio: '',
  })

  function addSkill() {
    const value = skill.trim()
    if (value && !skills.some((item) => item.toLowerCase() === value.toLowerCase())) setSkills([...skills, value])
    setSkill('')
  }

  function addVideo() {
    if (!videoUrl.trim()) return
    setVideos([...videos, { title: videoTitle.trim(), url: videoUrl.trim() }])
    setVideoTitle('')
    setVideoUrl('')
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    const result = candidateSchema.safeParse({ ...form, skills, videos })
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? 'Revisa los datos del formulario')
      return
    }
    await onSave(result.data)
  }

  return (
    <main className="form-main">
      <form className="panel form-panel" onSubmit={submit}>
        <h2>Crea tu perfil</h2>
        <p className="intro">Las empresas te encontrarán por tus skills, experiencia y videos.</p>
        <div className="row">
          <Field label="Nombre completo *"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
          <Field label="Correo de contacto *"><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></Field>
        </div>
        <div className="row">
          <Field label="Cargo o profesión *"><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></Field>
          <Field label="Área"><select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value as typeof AREAS[number] })}>{AREAS.map((area) => <option key={area}>{area}</option>)}</select></Field>
        </div>
        <div className="row">
          <Field label="Ciudad"><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
          <Field label="Años de experiencia"><input type="number" min="0" max="60" value={form.experience} onChange={(e) => setForm({ ...form, experience: Number(e.target.value) })} /></Field>
        </div>
        <div className="row">
          <Field label="Nivel educativo"><select value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value as typeof EDUCATION[number] })}>{EDUCATION.map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Modalidad preferida"><select value={form.modality} onChange={(e) => setForm({ ...form, modality: e.target.value as typeof MODALITIES[number] })}>{MODALITIES.map((item) => <option key={item}>{item}</option>)}</select></Field>
        </div>
        <Field label="Salario esperado (USD/mes)"><input type="number" min="0" max="100000" value={form.salary || ''} onChange={(e) => setForm({ ...form, salary: Number(e.target.value) })} /></Field>
        <Field label="Cuéntanos sobre ti"><textarea value={form.bio} maxLength={1000} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></Field>
        <Field label="Skills * (presiona Enter)">
          <input value={skill} onChange={(e) => setSkill(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addSkill() } }} placeholder="Ej. Figma" />
        </Field>
        <div className="chips">{skills.map((item, index) => <button type="button" className="chip on" key={item} onClick={() => setSkills(skills.filter((_, i) => i !== index))}>{item} ×</button>)}</div>
        <Field label="Videos demostrativos (enlace https)">
          <div className="row"><input value={videoTitle} onChange={(e) => setVideoTitle(e.target.value)} placeholder="Título" /><input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://…" /></div>
        </Field>
        <button type="button" className="button secondary" onClick={addVideo}>Añadir enlace</button>
        {videos.length > 0 && <div className="video-list">{videos.map((video, index) => <div className="item" key={`${video.url}-${index}`}><span>{video.title || video.url}</span><button type="button" className="link" onClick={() => setVideos(videos.filter((_, i) => i !== index))}>Quitar</button></div>)}</div>}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button submit" type="submit">Publicar mi perfil</button>
      </form>
    </main>
  )
}

export default App
