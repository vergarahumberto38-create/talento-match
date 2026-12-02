# TalentoMatch

Aplicación para conectar candidatos y empresas mediante filtros de skills, experiencia y modalidad.

## Arquitectura

- React 19 + TypeScript
- Vite
- Zod para validación de dominio
- Supabase/PostgreSQL como persistencia remota
- localStorage como fallback offline/demo
- ESLint y TypeScript estricto

## Uso local

```powershell
npm install
npm run dev
```

Sin variables de Supabase, la aplicación funciona en modo demo y guarda perfiles en el navegador.

## Configurar Supabase

1. Crea un proyecto en Supabase.
2. Ejecuta `supabase/migrations/001_create_candidates.sql`.
3. Copia `.env.example` a `.env.local`.
4. Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
5. Ejecuta `npm run dev`.
