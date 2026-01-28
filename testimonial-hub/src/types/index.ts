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
  form_id: string
  type: 'video' | 'text' | 'audio'
  status: 'pending' | 'approved' | 'rejected'

  name: string
  email: string
  title: string | null
  company: string | null
  avatar_url: string | null
  website_url: string | null
  social_url: string | null

  text_content: string | null
  video_url: string | null
  video_thumbnail_url: string | null
  audio_url: string | null
  rating: number | null

  tags: string[]
  source: 'form' | 'import' | 'manual'
  import_source: string | null
  import_url: string | null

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
