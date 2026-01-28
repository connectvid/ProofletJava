# TestimonialHub PRD (Product Requirements Document)
## A 10x Better Testimonial & Social Proof Platform

**Version:** 1.0
**Date:** January 27, 2026
**Author:** Zawwad (Product Manager)
**For:** Claude Code Implementation

---

# EXECUTIVE SUMMARY

## Product Vision
Build a testimonial collection and display platform that is 10x better than Senja.io and Feedspace.io by solving their core pain points: slow widget performance, poor video recording experience, lack of agency tools, and missing AI features.

## Tech Stack
- **Frontend:** Next.js 14+ (App Router)
- **Backend:** Supabase (Auth, Database, Storage, Realtime)
- **Styling:** Tailwind CSS + shadcn/ui
- **Video:** MediaRecorder API + RecordRTC library
- **Deployment:** Vercel

## Target Users
- Solo creators and freelancers
- Small agencies
- SaaS companies
- Service businesses

---

# IMPLEMENTATION PHASES

> **IMPORTANT FOR CLAUDE CODE:** Each phase is broken into small, sequential tasks. Complete each task fully before moving to the next. Each task should take 15-60 minutes. Do NOT skip ahead.

---

# PHASE 1: PROJECT FOUNDATION
**Goal:** Set up the project with proper architecture

## Task 1.1: Initialize Next.js Project
```bash
# Run these commands
npx create-next-app@latest testimonial-hub --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd testimonial-hub
```

**Expected outcome:** Fresh Next.js project with TypeScript, Tailwind, App Router

---

## Task 1.2: Install Core Dependencies
```bash
npm install @supabase/supabase-js @supabase/ssr
npm install lucide-react class-variance-authority clsx tailwind-merge
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-slot
npm install @radix-ui/react-tabs @radix-ui/react-toast @radix-ui/react-avatar
npm install @radix-ui/react-switch @radix-ui/react-label @radix-ui/react-select
npm install framer-motion
npm install zod react-hook-form @hookform/resolvers
npm install uuid
npm install -D @types/uuid
```

**Expected outcome:** All dependencies installed in package.json

---

## Task 1.3: Initialize shadcn/ui
```bash
npx shadcn@latest init
```

When prompted, select:
- Style: Default
- Base color: Slate
- CSS variables: Yes

Then add components:
```bash
npx shadcn@latest add button card input textarea label select switch tabs toast avatar dialog dropdown-menu badge separator skeleton
```

**Expected outcome:** shadcn/ui configured with components in src/components/ui/

---

## Task 1.4: Create Project Folder Structure

Create this exact folder structure:
```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── signup/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── testimonials/
│   │   │   └── page.tsx
│   │   ├── forms/
│   │   │   ├── [formId]/
│   │   │   │   └── page.tsx
│   │   │   └── page.tsx
│   │   ├── widgets/
│   │   │   └── page.tsx
│   │   ├── settings/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── collect/
│   │   └── [formId]/
│   │       └── page.tsx
│   ├── api/
│   │   ├── testimonials/
│   │   │   └── route.ts
│   │   ├── upload/
│   │   │   └── route.ts
│   │   └── webhooks/
│   │       └── route.ts
│   ├── embed/
│   │   └── [widgetId]/
│   │       └── route.ts
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── ui/           # shadcn components (auto-generated)
│   ├── forms/
│   │   ├── TestimonialForm.tsx
│   │   ├── VideoRecorder.tsx
│   │   └── TextInput.tsx
│   ├── dashboard/
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   ├── TestimonialCard.tsx
│   │   └── StatsCards.tsx
│   ├── widgets/
│   │   ├── WallOfLove.tsx
│   │   ├── Carousel.tsx
│   │   ├── Grid.tsx
│   │   └── Badge.tsx
│   └── shared/
│       ├── Logo.tsx
│       └── LoadingSpinner.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   ├── utils.ts
│   └── constants.ts
├── hooks/
│   ├── useTestimonials.ts
│   ├── useVideoRecorder.ts
│   └── useAuth.ts
└── types/
    └── index.ts
```

**Expected outcome:** All folders and empty files created

---

## Task 1.5: Set Up Environment Variables

Create `.env.local` file:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Create `.env.example` file (same but with placeholder values):
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Expected outcome:** Environment files created

---

## Task 1.6: Create Supabase Client Utilities

**File: `src/lib/supabase/client.ts`**
```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

**File: `src/lib/supabase/server.ts`**
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}
```

**File: `src/lib/supabase/middleware.ts`**
```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Do not run code between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (
    !user &&
    !request.nextUrl.pathname.startsWith('/login') &&
    !request.nextUrl.pathname.startsWith('/signup') &&
    !request.nextUrl.pathname.startsWith('/collect') &&
    !request.nextUrl.pathname.startsWith('/embed') &&
    request.nextUrl.pathname !== '/'
  ) {
    // no user, redirect to login
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
```

**File: `src/middleware.ts`** (in src root, not in lib)
```typescript
import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

**Expected outcome:** Supabase client utilities ready for use

---

## Task 1.7: Create TypeScript Types

**File: `src/types/index.ts`**
```typescript
export interface User {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  created_at: string
}

export interface Workspace {
  id: string
  name: string
  slug: string
  owner_id: string
  logo_url: string | null
  primary_color: string
  created_at: string
}

export interface CollectionForm {
  id: string
  workspace_id: string
  name: string
  slug: string
  welcome_title: string
  welcome_message: string
  questions: FormQuestion[]
  collect_video: boolean
  collect_text: boolean
  collect_audio: boolean
  collect_rating: boolean
  max_video_duration: number // in seconds
  thank_you_title: string
  thank_you_message: string
  is_active: boolean
  custom_branding: boolean
  logo_url: string | null
  primary_color: string
  created_at: string
}

export interface FormQuestion {
  id: string
  text: string
  type: 'text' | 'rating' | 'select'
  required: boolean
  options?: string[] // for select type
}

export interface Testimonial {
  id: string
  workspace_id: string
  form_id: string
  type: 'video' | 'text' | 'audio'
  status: 'pending' | 'approved' | 'rejected'
  
  // Submitter info
  name: string
  email: string
  title: string | null
  company: string | null
  avatar_url: string | null
  website_url: string | null
  social_url: string | null
  
  // Content
  text_content: string | null
  video_url: string | null
  video_thumbnail_url: string | null
  audio_url: string | null
  rating: number | null
  
  // Metadata
  tags: string[]
  source: 'form' | 'import' | 'manual'
  import_source: string | null // e.g., 'twitter', 'g2', 'capterra'
  import_url: string | null
  
  // Analytics
  views_count: number
  
  created_at: string
  approved_at: string | null
}

export interface Widget {
  id: string
  workspace_id: string
  name: string
  type: 'wall' | 'carousel' | 'grid' | 'badge' | 'popup' | 'floating'
  
  // Configuration
  config: WidgetConfig
  
  // Testimonial filters
  filter_tags: string[]
  filter_types: ('video' | 'text' | 'audio')[]
  filter_min_rating: number | null
  max_testimonials: number | null
  
  // Styling
  theme: 'light' | 'dark' | 'auto'
  primary_color: string
  background_color: string
  border_radius: number
  show_avatars: boolean
  show_ratings: boolean
  show_dates: boolean
  show_company: boolean
  
  created_at: string
}

export interface WidgetConfig {
  // Wall of Love specific
  columns?: number
  
  // Carousel specific
  autoplay?: boolean
  autoplay_speed?: number
  show_navigation?: boolean
  
  // Badge specific
  badge_text?: string
  
  // Popup specific
  trigger?: 'scroll' | 'time' | 'exit'
  trigger_value?: number
  
  // Floating specific
  position?: 'bottom-left' | 'bottom-right'
}

export interface WebhookEndpoint {
  id: string
  workspace_id: string
  url: string
  events: WebhookEvent[]
  is_active: boolean
  secret: string
  created_at: string
}

export type WebhookEvent = 
  | 'testimonial.created'
  | 'testimonial.approved'
  | 'testimonial.rejected'

export interface ApiResponse<T> {
  data: T | null
  error: string | null
}
```

**Expected outcome:** All TypeScript types defined

---

## Task 1.8: Create Utility Functions

**File: `src/lib/utils.ts`**
```typescript
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(date))
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date()
  const then = new Date(date)
  const diffInSeconds = Math.floor((now.getTime() - then.getTime()) / 1000)
  
  if (diffInSeconds < 60) return 'just now'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
  
  return formatDate(date)
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '...'
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
```

**File: `src/lib/constants.ts`**
```typescript
export const APP_NAME = 'TestimonialHub'

export const MAX_VIDEO_DURATION = 180 // 3 minutes in seconds
export const MAX_VIDEO_SIZE = 100 * 1024 * 1024 // 100MB

export const DEFAULT_FORM_QUESTIONS: { text: string; type: 'text' | 'rating' }[] = [
  { text: 'What do you love most about our product/service?', type: 'text' },
  { text: 'How has our product/service helped you achieve your goals?', type: 'text' },
  { text: 'How would you rate your overall experience?', type: 'rating' },
]

export const WIDGET_THEMES = {
  light: {
    background: '#ffffff',
    text: '#1f2937',
    border: '#e5e7eb',
  },
  dark: {
    background: '#1f2937',
    text: '#f9fafb',
    border: '#374151',
  },
} as const

export const IMPORT_SOURCES = [
  { id: 'twitter', name: 'Twitter/X', icon: 'twitter' },
  { id: 'linkedin', name: 'LinkedIn', icon: 'linkedin' },
  { id: 'g2', name: 'G2', icon: 'star' },
  { id: 'capterra', name: 'Capterra', icon: 'star' },
  { id: 'trustpilot', name: 'Trustpilot', icon: 'star' },
  { id: 'google', name: 'Google Reviews', icon: 'google' },
  { id: 'producthunt', name: 'Product Hunt', icon: 'producthunt' },
] as const

export const RATING_LABELS = ['Terrible', 'Poor', 'Okay', 'Good', 'Amazing'] as const
```

**Expected outcome:** Utility functions and constants ready

---

## Task 1.9: Set Up Supabase Database Schema

Go to Supabase Dashboard → SQL Editor and run this SQL:

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users table (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Workspaces table
create table public.workspaces (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text not null unique,
  owner_id uuid references public.profiles(id) on delete cascade not null,
  logo_url text,
  primary_color text default '#6366f1',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Collection Forms table
create table public.collection_forms (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  name text not null,
  slug text not null,
  welcome_title text default 'Share Your Experience',
  welcome_message text default 'We''d love to hear about your experience!',
  questions jsonb default '[]'::jsonb,
  collect_video boolean default true,
  collect_text boolean default true,
  collect_audio boolean default false,
  collect_rating boolean default true,
  max_video_duration integer default 180,
  thank_you_title text default 'Thank You!',
  thank_you_message text default 'Your testimonial has been submitted successfully.',
  is_active boolean default true,
  custom_branding boolean default false,
  logo_url text,
  primary_color text default '#6366f1',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(workspace_id, slug)
);

-- Testimonials table
create table public.testimonials (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  form_id uuid references public.collection_forms(id) on delete set null,
  type text not null check (type in ('video', 'text', 'audio')),
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  
  -- Submitter info
  name text not null,
  email text not null,
  title text,
  company text,
  avatar_url text,
  website_url text,
  social_url text,
  
  -- Content
  text_content text,
  video_url text,
  video_thumbnail_url text,
  audio_url text,
  rating integer check (rating >= 1 and rating <= 5),
  
  -- Metadata
  tags text[] default '{}',
  source text default 'form' check (source in ('form', 'import', 'manual')),
  import_source text,
  import_url text,
  
  -- Analytics
  views_count integer default 0,
  
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  approved_at timestamp with time zone
);

-- Widgets table
create table public.widgets (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  name text not null,
  type text not null check (type in ('wall', 'carousel', 'grid', 'badge', 'popup', 'floating')),
  
  -- Configuration
  config jsonb default '{}'::jsonb,
  
  -- Testimonial filters
  filter_tags text[] default '{}',
  filter_types text[] default '{"video", "text"}',
  filter_min_rating integer,
  max_testimonials integer,
  
  -- Styling
  theme text default 'light' check (theme in ('light', 'dark', 'auto')),
  primary_color text default '#6366f1',
  background_color text default '#ffffff',
  border_radius integer default 12,
  show_avatars boolean default true,
  show_ratings boolean default true,
  show_dates boolean default true,
  show_company boolean default true,
  
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Webhook Endpoints table
create table public.webhook_endpoints (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  url text not null,
  events text[] default '{}',
  is_active boolean default true,
  secret text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create indexes for better performance
create index testimonials_workspace_id_idx on public.testimonials(workspace_id);
create index testimonials_status_idx on public.testimonials(status);
create index testimonials_created_at_idx on public.testimonials(created_at desc);
create index collection_forms_workspace_id_idx on public.collection_forms(workspace_id);
create index widgets_workspace_id_idx on public.widgets(workspace_id);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.collection_forms enable row level security;
alter table public.testimonials enable row level security;
alter table public.widgets enable row level security;
alter table public.webhook_endpoints enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Workspaces policies
create policy "Users can view own workspaces"
  on public.workspaces for select
  using (auth.uid() = owner_id);

create policy "Users can create workspaces"
  on public.workspaces for insert
  with check (auth.uid() = owner_id);

create policy "Users can update own workspaces"
  on public.workspaces for update
  using (auth.uid() = owner_id);

create policy "Users can delete own workspaces"
  on public.workspaces for delete
  using (auth.uid() = owner_id);

-- Collection Forms policies
create policy "Users can view own forms"
  on public.collection_forms for select
  using (
    workspace_id in (
      select id from public.workspaces where owner_id = auth.uid()
    )
  );

create policy "Anyone can view active forms"
  on public.collection_forms for select
  using (is_active = true);

create policy "Users can create forms"
  on public.collection_forms for insert
  with check (
    workspace_id in (
      select id from public.workspaces where owner_id = auth.uid()
    )
  );

create policy "Users can update own forms"
  on public.collection_forms for update
  using (
    workspace_id in (
      select id from public.workspaces where owner_id = auth.uid()
    )
  );

create policy "Users can delete own forms"
  on public.collection_forms for delete
  using (
    workspace_id in (
      select id from public.workspaces where owner_id = auth.uid()
    )
  );

-- Testimonials policies
create policy "Users can view own testimonials"
  on public.testimonials for select
  using (
    workspace_id in (
      select id from public.workspaces where owner_id = auth.uid()
    )
  );

create policy "Anyone can view approved testimonials for public widgets"
  on public.testimonials for select
  using (status = 'approved');

create policy "Anyone can create testimonials"
  on public.testimonials for insert
  with check (true);

create policy "Users can update own testimonials"
  on public.testimonials for update
  using (
    workspace_id in (
      select id from public.workspaces where owner_id = auth.uid()
    )
  );

create policy "Users can delete own testimonials"
  on public.testimonials for delete
  using (
    workspace_id in (
      select id from public.workspaces where owner_id = auth.uid()
    )
  );

-- Widgets policies
create policy "Users can view own widgets"
  on public.widgets for select
  using (
    workspace_id in (
      select id from public.workspaces where owner_id = auth.uid()
    )
  );

create policy "Anyone can view widgets"
  on public.widgets for select
  using (true);

create policy "Users can create widgets"
  on public.widgets for insert
  with check (
    workspace_id in (
      select id from public.workspaces where owner_id = auth.uid()
    )
  );

create policy "Users can update own widgets"
  on public.widgets for update
  using (
    workspace_id in (
      select id from public.workspaces where owner_id = auth.uid()
    )
  );

create policy "Users can delete own widgets"
  on public.widgets for delete
  using (
    workspace_id in (
      select id from public.workspaces where owner_id = auth.uid()
    )
  );

-- Webhook Endpoints policies
create policy "Users can manage own webhooks"
  on public.webhook_endpoints for all
  using (
    workspace_id in (
      select id from public.workspaces where owner_id = auth.uid()
    )
  );

-- Function to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Function to create default workspace on profile creation
create or replace function public.handle_new_profile()
returns trigger as $$
begin
  insert into public.workspaces (name, slug, owner_id)
  values (
    'My Workspace',
    'workspace-' || substr(new.id::text, 1, 8),
    new.id
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create default workspace
create trigger on_profile_created
  after insert on public.profiles
  for each row execute procedure public.handle_new_profile();
```

**Expected outcome:** All database tables, indexes, RLS policies, and triggers created

---

## Task 1.10: Set Up Supabase Storage Buckets

Go to Supabase Dashboard → Storage and create these buckets:

1. **videos** bucket:
   - Public: Yes
   - File size limit: 100MB
   - Allowed MIME types: video/*

2. **thumbnails** bucket:
   - Public: Yes
   - File size limit: 5MB
   - Allowed MIME types: image/*

3. **avatars** bucket:
   - Public: Yes
   - File size limit: 2MB
   - Allowed MIME types: image/*

4. **logos** bucket:
   - Public: Yes
   - File size limit: 2MB
   - Allowed MIME types: image/*

Then in SQL Editor, add storage policies:
```sql
-- Videos bucket policies
create policy "Anyone can upload videos"
  on storage.objects for insert
  with check (bucket_id = 'videos');

create policy "Anyone can view videos"
  on storage.objects for select
  using (bucket_id = 'videos');

-- Thumbnails bucket policies
create policy "Anyone can upload thumbnails"
  on storage.objects for insert
  with check (bucket_id = 'thumbnails');

create policy "Anyone can view thumbnails"
  on storage.objects for select
  using (bucket_id = 'thumbnails');

-- Avatars bucket policies
create policy "Anyone can upload avatars"
  on storage.objects for insert
  with check (bucket_id = 'avatars');

create policy "Anyone can view avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

-- Logos bucket policies
create policy "Authenticated users can upload logos"
  on storage.objects for insert
  with check (bucket_id = 'logos' and auth.role() = 'authenticated');

create policy "Anyone can view logos"
  on storage.objects for select
  using (bucket_id = 'logos');
```

**Expected outcome:** Storage buckets configured with proper policies

---

# PHASE 1 COMPLETE ✓
**Checkpoint:** At this point you should have:
- Next.js project initialized
- All dependencies installed
- shadcn/ui configured
- Folder structure created
- Supabase clients set up
- Types defined
- Database schema deployed
- Storage buckets configured

**Next:** Proceed to Phase 2 - Authentication

---

# PHASE 2: AUTHENTICATION
**Goal:** User sign up, login, and session management

## Task 2.1: Create Auth Layout

**File: `src/app/(auth)/layout.tsx`**
```typescript
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  )
}
```

---

## Task 2.2: Create Login Page

**File: `src/app/(auth)/login/page.tsx`**
```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      toast({
        title: 'Welcome back!',
        description: 'You have successfully logged in.',
      })

      router.push('/dashboard')
      router.refresh()
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to log in',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
        <CardDescription>
          Enter your email and password to sign in
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleLogin}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Sign In
          </Button>
          <p className="text-sm text-muted-foreground text-center">
            Don't have an account?{' '}
            <Link href="/signup" className="text-primary hover:underline">
              Sign up
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
```

---

## Task 2.3: Create Signup Page

**File: `src/app/(auth)/signup/page.tsx`**
```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Loader2 } from 'lucide-react'

export default function SignupPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      })

      if (error) throw error

      toast({
        title: 'Account created!',
        description: 'Please check your email to verify your account.',
      })

      router.push('/dashboard')
      router.refresh()
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create account',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
        <CardDescription>
          Enter your details to get started
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSignup}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              type="text"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              disabled={isLoading}
            />
            <p className="text-xs text-muted-foreground">
              Must be at least 6 characters
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Account
          </Button>
          <p className="text-sm text-muted-foreground text-center">
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
```

---

## Task 2.4: Create useAuth Hook

**File: `src/hooks/useAuth.ts`**
```typescript
'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    // Get initial session
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      setLoading(false)
    }

    getSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return {
    user,
    loading,
    signOut,
  }
}
```

---

## Task 2.5: Create Toast Hook (if not already provided by shadcn)

**File: `src/hooks/use-toast.ts`**

If shadcn didn't create this, add it. Otherwise skip this task.

```typescript
// Check if src/hooks/use-toast.ts exists from shadcn installation
// If not, run: npx shadcn@latest add toast
// This will create the hook automatically
```

---

# PHASE 2 COMPLETE ✓
**Checkpoint:** At this point you should have:
- Auth layout
- Login page
- Signup page
- useAuth hook

**Next:** Proceed to Phase 3 - Dashboard Layout

---

# PHASE 3: DASHBOARD LAYOUT
**Goal:** Create the main dashboard shell with sidebar navigation

## Task 3.1: Create Logo Component

**File: `src/components/shared/Logo.tsx`**
```typescript
import Link from 'next/link'
import { MessageSquareQuote } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  showText?: boolean
}

export function Logo({ className, showText = true }: LogoProps) {
  return (
    <Link href="/dashboard" className={cn("flex items-center gap-2", className)}>
      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-primary-foreground">
        <MessageSquareQuote className="w-5 h-5" />
      </div>
      {showText && (
        <span className="font-bold text-lg">TestimonialHub</span>
      )}
    </Link>
  )
}
```

---

## Task 3.2: Create Loading Spinner

**File: `src/components/shared/LoadingSpinner.tsx`**
```typescript
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LoadingSpinnerProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function LoadingSpinner({ className, size = 'md' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  }

  return (
    <Loader2 className={cn("animate-spin", sizeClasses[size], className)} />
  )
}

export function FullPageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <LoadingSpinner size="lg" />
    </div>
  )
}
```

---

## Task 3.3: Create Dashboard Sidebar

**File: `src/components/dashboard/Sidebar.tsx`**
```typescript
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Logo } from '@/components/shared/Logo'
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  Layout,
  Settings,
  LogOut,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'

const navItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Testimonials',
    href: '/testimonials',
    icon: MessageSquare,
  },
  {
    title: 'Collection Forms',
    href: '/forms',
    icon: FileText,
  },
  {
    title: 'Widgets',
    href: '/widgets',
    icon: Layout,
  },
  {
    title: 'Settings',
    href: '/settings',
    icon: Settings,
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const { signOut } = useAuth()

  return (
    <aside className="flex flex-col w-64 border-r bg-card h-screen sticky top-0">
      <div className="p-6">
        <Logo />
      </div>
      
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.title}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground"
          onClick={signOut}
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </Button>
      </div>
    </aside>
  )
}
```

---

## Task 3.4: Create Dashboard Header

**File: `src/components/dashboard/Header.tsx`**
```typescript
'use client'

import { useAuth } from '@/hooks/useAuth'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { getInitials } from '@/lib/utils'
import { Settings, LogOut, User } from 'lucide-react'
import Link from 'next/link'

interface HeaderProps {
  title: string
  description?: string
}

export function Header({ title, description }: HeaderProps) {
  const { user, signOut } = useAuth()

  return (
    <header className="flex items-center justify-between pb-6 border-b">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-muted-foreground mt-1">{description}</p>
        )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.user_metadata?.avatar_url} />
              <AvatarFallback>
                {getInitials(user?.user_metadata?.full_name || user?.email || 'U')}
              </AvatarFallback>
            </Avatar>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-medium">
                {user?.user_metadata?.full_name || 'User'}
              </p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/settings" className="cursor-pointer">
              <User className="mr-2 h-4 w-4" />
              Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings" className="cursor-pointer">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={signOut} className="cursor-pointer text-destructive">
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
```

---

## Task 3.5: Create Dashboard Layout

**File: `src/app/(dashboard)/layout.tsx`**
```typescript
import { Sidebar } from '@/components/dashboard/Sidebar'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-8 overflow-auto">
        {children}
      </main>
    </div>
  )
}
```

---

## Task 3.6: Create Stats Cards Component

**File: `src/components/dashboard/StatsCards.tsx`**
```typescript
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MessageSquare, Video, Star, Eye } from 'lucide-react'

interface StatsCardsProps {
  totalTestimonials: number
  videoTestimonials: number
  averageRating: number
  totalViews: number
}

export function StatsCards({
  totalTestimonials,
  videoTestimonials,
  averageRating,
  totalViews,
}: StatsCardsProps) {
  const stats = [
    {
      title: 'Total Testimonials',
      value: totalTestimonials,
      icon: MessageSquare,
      description: 'All time',
    },
    {
      title: 'Video Testimonials',
      value: videoTestimonials,
      icon: Video,
      description: 'Collected',
    },
    {
      title: 'Average Rating',
      value: averageRating.toFixed(1),
      icon: Star,
      description: 'Out of 5',
    },
    {
      title: 'Total Views',
      value: totalViews.toLocaleString(),
      icon: Eye,
      description: 'Widget views',
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {stat.title}
            </CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
```

---

## Task 3.7: Create Dashboard Page

**File: `src/app/(dashboard)/dashboard/page.tsx`**
```typescript
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/dashboard/Header'
import { StatsCards } from '@/components/dashboard/StatsCards'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus, ArrowRight } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  // Get user's workspace
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: workspace } = await supabase
    .from('workspaces')
    .select('*')
    .eq('owner_id', user?.id)
    .single()

  // Get stats
  const { count: totalTestimonials } = await supabase
    .from('testimonials')
    .select('*', { count: 'exact', head: true })
    .eq('workspace_id', workspace?.id)

  const { count: videoTestimonials } = await supabase
    .from('testimonials')
    .select('*', { count: 'exact', head: true })
    .eq('workspace_id', workspace?.id)
    .eq('type', 'video')

  const { data: ratingsData } = await supabase
    .from('testimonials')
    .select('rating')
    .eq('workspace_id', workspace?.id)
    .not('rating', 'is', null)

  const averageRating = ratingsData?.length
    ? ratingsData.reduce((sum, t) => sum + (t.rating || 0), 0) / ratingsData.length
    : 0

  const { data: viewsData } = await supabase
    .from('testimonials')
    .select('views_count')
    .eq('workspace_id', workspace?.id)

  const totalViews = viewsData?.reduce((sum, t) => sum + t.views_count, 0) || 0

  // Get recent testimonials
  const { data: recentTestimonials } = await supabase
    .from('testimonials')
    .select('*')
    .eq('workspace_id', workspace?.id)
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div className="space-y-8">
      <Header
        title="Dashboard"
        description="Welcome back! Here's an overview of your testimonials."
      />

      <StatsCards
        totalTestimonials={totalTestimonials || 0}
        videoTestimonials={videoTestimonials || 0}
        averageRating={averageRating}
        totalViews={totalViews}
      />

      <div className="grid gap-4 md:grid-cols-2">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Get started with common tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/forms/new">
              <Button className="w-full justify-start" variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Create Collection Form
              </Button>
            </Link>
            <Link href="/widgets/new">
              <Button className="w-full justify-start" variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Create Widget
              </Button>
            </Link>
            <Link href="/testimonials">
              <Button className="w-full justify-start" variant="outline">
                <ArrowRight className="mr-2 h-4 w-4" />
                View All Testimonials
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Recent Testimonials */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Testimonials</CardTitle>
            <CardDescription>Latest submissions</CardDescription>
          </CardHeader>
          <CardContent>
            {recentTestimonials && recentTestimonials.length > 0 ? (
              <div className="space-y-4">
                {recentTestimonials.map((testimonial) => (
                  <div
                    key={testimonial.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {testimonial.text_content || 'Video testimonial'}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      testimonial.status === 'approved' 
                        ? 'bg-green-100 text-green-700'
                        : testimonial.status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {testimonial.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No testimonials yet. Create a form to start collecting!
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
```

---

# PHASE 3 COMPLETE ✓
**Checkpoint:** At this point you should have:
- Logo component
- Loading spinner
- Dashboard sidebar with navigation
- Dashboard header with user menu
- Stats cards component
- Dashboard page with overview

**Next:** Proceed to Phase 4 - Testimonial Collection Forms

---

# PHASE 4: COLLECTION FORMS
**Goal:** Create forms to collect testimonials from customers

## Task 4.1: Create Forms List Page

**File: `src/app/(dashboard)/forms/page.tsx`**
```typescript
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/dashboard/Header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Plus, ExternalLink, Copy, Settings } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default async function FormsPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: workspace } = await supabase
    .from('workspaces')
    .select('*')
    .eq('owner_id', user?.id)
    .single()

  const { data: forms } = await supabase
    .from('collection_forms')
    .select('*')
    .eq('workspace_id', workspace?.id)
    .order('created_at', { ascending: false })

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <Header
          title="Collection Forms"
          description="Create and manage forms to collect testimonials"
        />
        <Link href="/forms/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Form
          </Button>
        </Link>
      </div>

      {forms && forms.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {forms.map((form) => (
            <Card key={form.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{form.name}</CardTitle>
                  <Badge variant={form.is_active ? 'default' : 'secondary'}>
                    {form.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <CardDescription>
                  Created {formatDate(form.created_at)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="truncate">
                    {appUrl}/collect/{form.id}
                  </span>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {form.collect_video && <Badge variant="outline">Video</Badge>}
                  {form.collect_text && <Badge variant="outline">Text</Badge>}
                  {form.collect_rating && <Badge variant="outline">Rating</Badge>}
                </div>
                <div className="flex gap-2">
                  <Link href={`/forms/${form.id}`} className="flex-1">
                    <Button variant="outline" className="w-full">
                      <Settings className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                  </Link>
                  <Link href={`/collect/${form.id}`} target="_blank" className="flex-1">
                    <Button variant="outline" className="w-full">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Preview
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">
              No collection forms yet
            </p>
            <Link href="/forms/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Form
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
```

---

## Task 4.2: Create Form Editor Page

**File: `src/app/(dashboard)/forms/[formId]/page.tsx`**
```typescript
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Header } from '@/components/dashboard/Header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { Loader2, Save, Trash2 } from 'lucide-react'
import type { CollectionForm } from '@/types'

export default function FormEditorPage({ params }: { params: { formId: string } }) {
  const [form, setForm] = useState<CollectionForm | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  const isNew = params.formId === 'new'

  useEffect(() => {
    if (!isNew) {
      loadForm()
    } else {
      // Initialize new form with defaults
      setForm({
        id: '',
        workspace_id: '',
        name: 'New Form',
        slug: 'new-form',
        welcome_title: 'Share Your Experience',
        welcome_message: "We'd love to hear about your experience with our product!",
        questions: [
          { id: '1', text: 'What do you love most about our product?', type: 'text', required: true },
        ],
        collect_video: true,
        collect_text: true,
        collect_audio: false,
        collect_rating: true,
        max_video_duration: 120,
        thank_you_title: 'Thank You!',
        thank_you_message: 'Your testimonial has been submitted successfully.',
        is_active: true,
        custom_branding: false,
        logo_url: null,
        primary_color: '#6366f1',
        created_at: new Date().toISOString(),
      })
      setIsLoading(false)
    }
  }, [params.formId, isNew])

  const loadForm = async () => {
    const { data, error } = await supabase
      .from('collection_forms')
      .select('*')
      .eq('id', params.formId)
      .single()

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to load form',
        variant: 'destructive',
      })
      router.push('/forms')
      return
    }

    setForm(data)
    setIsLoading(false)
  }

  const handleSave = async () => {
    if (!form) return
    setIsSaving(true)

    try {
      if (isNew) {
        // Get workspace
        const { data: { user } } = await supabase.auth.getUser()
        const { data: workspace } = await supabase
          .from('workspaces')
          .select('id')
          .eq('owner_id', user?.id)
          .single()

        const { error } = await supabase
          .from('collection_forms')
          .insert({
            ...form,
            workspace_id: workspace?.id,
            slug: form.name.toLowerCase().replace(/\s+/g, '-'),
          })

        if (error) throw error

        toast({
          title: 'Form created!',
          description: 'Your collection form has been created.',
        })
        router.push('/forms')
      } else {
        const { error } = await supabase
          .from('collection_forms')
          .update(form)
          .eq('id', params.formId)

        if (error) throw error

        toast({
          title: 'Saved!',
          description: 'Your changes have been saved.',
        })
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save form',
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this form?')) return

    const { error } = await supabase
      .from('collection_forms')
      .delete()
      .eq('id', params.formId)

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete form',
        variant: 'destructive',
      })
      return
    }

    toast({
      title: 'Deleted',
      description: 'Form has been deleted.',
    })
    router.push('/forms')
  }

  if (isLoading || !form) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <Header
          title={isNew ? 'Create Form' : 'Edit Form'}
          description={isNew ? 'Set up a new collection form' : 'Customize your collection form'}
        />
        <div className="flex gap-2">
          {!isNew && (
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          )}
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Save className="mr-2 h-4 w-4" />
            {isNew ? 'Create Form' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="welcome">Welcome Screen</TabsTrigger>
          <TabsTrigger value="collection">Collection Options</TabsTrigger>
          <TabsTrigger value="thankyou">Thank You Screen</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Basic form information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Form Name</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Product Feedback"
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Active</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow new submissions
                  </p>
                </div>
                <Switch
                  checked={form.is_active}
                  onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="welcome">
          <Card>
            <CardHeader>
              <CardTitle>Welcome Screen</CardTitle>
              <CardDescription>
                The first thing customers see when opening your form
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="welcome_title">Title</Label>
                <Input
                  id="welcome_title"
                  value={form.welcome_title}
                  onChange={(e) => setForm({ ...form, welcome_title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="welcome_message">Message</Label>
                <Textarea
                  id="welcome_message"
                  value={form.welcome_message}
                  onChange={(e) => setForm({ ...form, welcome_message: e.target.value })}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="collection">
          <Card>
            <CardHeader>
              <CardTitle>Collection Options</CardTitle>
              <CardDescription>
                Choose what types of testimonials to collect
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Video Testimonials</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow customers to record video
                  </p>
                </div>
                <Switch
                  checked={form.collect_video}
                  onCheckedChange={(checked) => setForm({ ...form, collect_video: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Text Testimonials</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow customers to write text
                  </p>
                </div>
                <Switch
                  checked={form.collect_text}
                  onCheckedChange={(checked) => setForm({ ...form, collect_text: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Rating</Label>
                  <p className="text-sm text-muted-foreground">
                    Ask for a 1-5 star rating
                  </p>
                </div>
                <Switch
                  checked={form.collect_rating}
                  onCheckedChange={(checked) => setForm({ ...form, collect_rating: checked })}
                />
              </div>
              {form.collect_video && (
                <div className="space-y-2">
                  <Label htmlFor="max_duration">Max Video Duration (seconds)</Label>
                  <Input
                    id="max_duration"
                    type="number"
                    min={30}
                    max={300}
                    value={form.max_video_duration}
                    onChange={(e) => setForm({ ...form, max_video_duration: parseInt(e.target.value) })}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="thankyou">
          <Card>
            <CardHeader>
              <CardTitle>Thank You Screen</CardTitle>
              <CardDescription>
                Shown after successful submission
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="thankyou_title">Title</Label>
                <Input
                  id="thankyou_title"
                  value={form.thank_you_title}
                  onChange={(e) => setForm({ ...form, thank_you_title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="thankyou_message">Message</Label>
                <Textarea
                  id="thankyou_message"
                  value={form.thank_you_message}
                  onChange={(e) => setForm({ ...form, thank_you_message: e.target.value })}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
```

---

# PHASE 4 COMPLETE ✓

**Continue to Phase 5 in next message due to length...**

---

# REMAINING PHASES OVERVIEW

Due to document length, the following phases will continue in subsequent tasks:

## Phase 5: Public Collection Page (with Video Recorder)
- Video recorder component using MediaRecorder API
- Public form page for customers
- File upload to Supabase Storage
- Testimonial submission API

## Phase 6: Testimonials Management
- Testimonials list page with filters
- Testimonial detail/edit page
- Approve/reject functionality
- Tags management

## Phase 7: Embeddable Widgets
- Wall of Love widget
- Carousel widget
- Grid widget
- Embed code generator
- Widget preview

## Phase 8: API & Webhooks
- REST API for testimonials
- Webhook delivery system
- API key management

## Phase 9: Landing Page
- Marketing homepage
- Pricing section
- Feature showcase

## Phase 10: Polish & Optimization
- Loading states
- Error boundaries
- Performance optimization
- SEO

---

# IMPLEMENTATION NOTES FOR CLAUDE CODE

1. **Execute tasks sequentially** - Complete each task before moving to the next
2. **Test after each phase** - Run `npm run dev` and verify functionality
3. **Commit frequently** - After each phase, commit changes to git
4. **Handle errors gracefully** - Add try/catch blocks and user-friendly error messages
5. **Follow the file paths exactly** - Create files in the specified locations
6. **Keep code clean** - Follow TypeScript best practices

---

# DESIGN PRINCIPLES

Based on competitor analysis, follow these design principles:

1. **Clean, minimal aesthetic** - White backgrounds, subtle shadows, generous spacing
2. **Professional color palette** - Primary: Indigo (#6366f1), avoid overly playful colors
3. **Consistent typography** - Inter or system fonts, clear hierarchy
4. **Smooth animations** - Subtle transitions using Framer Motion
5. **Mobile-first** - Fully responsive from day one
6. **Fast loading** - Optimize widgets for Core Web Vitals

---

**END OF PHASE 1-4 PRD**

*Continue to PRD Part 2 for Phases 5-10*
