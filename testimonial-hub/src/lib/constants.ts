export const APP_NAME = 'TestimonialHub'

export const MAX_VIDEO_DURATION = 180
export const MAX_VIDEO_SIZE = 100 * 1024 * 1024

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
