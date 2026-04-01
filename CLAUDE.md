# CLAUDE.md — Subtrack

## Qué es esto
App para trackear suscripciones digitales con detección automática desde cartolas bancarias chilenas en PDF.

## Stack
- Next.js 14 con App Router y TypeScript
- Tailwind CSS
- Supabase (auth + postgres + storage) — usar siempre @supabase/ssr, nunca el cliente legacy
- Anthropic SDK (@anthropic-ai/sdk) para parsear PDFs
- Deploy en Vercel

## Estructura de carpetas
src/
  app/
    (auth)/
      login/
      signup/
    (dashboard)/
      dashboard/
        import/
        add/
    api/
      analyze-cartola/
  components/
    ui/          — componentes genéricos (botones, inputs, badges)
    subs/        — componentes específicos de suscripciones
  lib/
    supabase/    — cliente, server, middleware
    anthropic/   — cliente y prompts
    utils/       — helpers generales
  types/
    index.ts     — todos los tipos TypeScript del proyecto

## Variables de entorno
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
ANTHROPIC_API_KEY

## Base de datos

Tabla subscriptions:
id, user_id, name, price (decimal), currency (default USD),
cycle (monthly/annual/weekly), category, status (active/paused/trial),
renewal_date, color_bg, color_text, created_at

Tabla imports:
id, user_id, filename, subs_detected (int), imported_at

## Convenciones

### General
- Siempre TypeScript estricto, sin any
- Componentes en PascalCase, archivos en kebab-case
- Todos los textos de UI en español
- Manejo explícito de errores en cada función async

### Supabase
- Usar @supabase/ssr siempre, nunca @supabase/auth-helpers ni el cliente legacy
- Cliente del lado del servidor: createServerClient en server components y API routes
- Cliente del lado del cliente: createBrowserClient solo en client components
- Row Level Security (RLS) activado en todas las tablas
- Políticas RLS: cada usuario solo ve y modifica sus propios datos

### API routes
- Siempre validar que el usuario esté autenticado antes de procesar
- Devolver errores con status codes apropiados y mensaje descriptivo
- El route de analyze-cartola acepta POST con { pdf: string (base64) }

### Estilos
- Tailwind puro, sin CSS custom salvo casos excepcionales
- Diseño limpio y minimalista, sin gradientes ni sombras pesadas
- Paleta de colores para íconos de suscripciones (asignar por índice):
  [{bg:'#EEEDFE',text:'#3C3489'},{bg:'#E1F5EE',text:'#085041'},
   {bg:'#FAECE7',text:'#993C1D'},{bg:'#E6F1FB',text:'#0C447C'},
   {bg:'#FAEEDA',text:'#633806'},{bg:'#EAF3DE',text:'#27500A'},
   {bg:'#FBEAF0',text:'#72243E'},{bg:'#FCEBEB',text:'#791F1F'}]

### Anthropic
- Modelo siempre: claude-sonnet-4-20250514
- max_tokens: 1024
- El system prompt para parseo de cartolas está en src/lib/anthropic/prompts.ts

## Orden de construcción
1. Setup del proyecto y dependencias
2. Configuración de Supabase (clientes, middleware, tipos)
3. Auth (login, signup, callback, rutas protegidas)
4. SQL para crear las tablas con RLS
5. Dashboard con CRUD de suscripciones
6. Flujo de importación de cartola
7. Config de deploy en Vercel (vercel.json si es necesario)

## Al terminar cada módulo
Confirmar que la app corre sin errores con `npm run dev` antes de continuar al siguiente.