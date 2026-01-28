// Database types matching Supabase schema
// These use the actual database column names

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
  max_video_duration: number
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
  options?: string[]
}

export interface Testimonial {
  id: string
  workspace_id: string
  form_id: string | null
  type: 'video' | 'text' | 'audio'
  status: 'pending' | 'approved' | 'rejected'

  // Customer info (using database column names)
  customer_name: string
  customer_email: string | null
  customer_title: string | null
  customer_company: string | null
  customer_avatar_url: string | null

  // Content
  content: string | null
  video_url: string | null
  video_thumbnail_url: string | null
  audio_url: string | null
  rating: number | null

  // Metadata
  tags: string[]
  is_featured: boolean
  source: 'form' | 'import' | 'manual'
  import_source: string | null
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

  config: WidgetConfig

  filter_tags: string[]
  filter_types: ('video' | 'text' | 'audio')[]
  filter_min_rating: number | null
  max_testimonials: number | null
  only_featured: boolean
  only_video: boolean
  is_active: boolean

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
  columns?: number
  autoplay?: boolean
  autoplay_speed?: number
  show_navigation?: boolean
  badge_text?: string
  trigger?: 'scroll' | 'time' | 'exit'
  trigger_value?: number
  position?: 'bottom-left' | 'bottom-right'
  showRating?: boolean
  showAvatar?: boolean
  showCompany?: boolean
  maxItems?: number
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
