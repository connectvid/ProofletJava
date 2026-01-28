import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { WallWidget } from '@/components/widgets/wall-widget'
import { CarouselWidget } from '@/components/widgets/carousel-widget'
import { GridWidget } from '@/components/widgets/grid-widget'
import type { Widget, Testimonial } from '@/types/database'

interface EmbedPageProps {
  params: Promise<{
    widgetId: string
  }>
}

export default async function PublicEmbedPage({ params }: EmbedPageProps) {
  const { widgetId } = await params
  const supabase = await createClient()

  // Fetch widget
  const { data: widget } = await supabase
    .from('widgets')
    .select('*')
    .eq('id', widgetId)
    .eq('is_active', true)
    .single()

  if (!widget) {
    notFound()
  }

  const typedWidget = widget as Widget

  // Build query for testimonials
  let query = supabase
    .from('testimonials')
    .select('*')
    .eq('workspace_id', typedWidget.workspace_id)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })

  // Apply widget filters
  if (typedWidget.only_featured) {
    query = query.eq('is_featured', true)
  }

  if (typedWidget.only_video) {
    query = query.eq('type', 'video')
  }

  if (typedWidget.filter_min_rating !== null) {
    query = query.gte('rating', typedWidget.filter_min_rating)
  }

  if (typedWidget.filter_types && typedWidget.filter_types.length > 0) {
    query = query.in('type', typedWidget.filter_types)
  }

  if (typedWidget.filter_tags && typedWidget.filter_tags.length > 0) {
    query = query.overlaps('tags', typedWidget.filter_tags)
  }

  // Apply max testimonials limit
  if (typedWidget.max_testimonials) {
    query = query.limit(typedWidget.max_testimonials)
  }

  const { data: testimonials } = await query

  const typedTestimonials = (testimonials || []) as Testimonial[]

  // Render appropriate widget based on type
  const renderWidget = () => {
    switch (typedWidget.type) {
      case 'wall':
        return (
          <WallWidget
            testimonials={typedTestimonials}
            widget={typedWidget}
          />
        )
      case 'carousel':
        return (
          <CarouselWidget
            testimonials={typedTestimonials}
            widget={typedWidget}
          />
        )
      case 'grid':
        return (
          <GridWidget
            testimonials={typedTestimonials}
            widget={typedWidget}
          />
        )
      default:
        // Fallback to grid for unsupported types
        return (
          <GridWidget
            testimonials={typedTestimonials}
            widget={typedWidget}
          />
        )
    }
  }

  return (
    <div className="min-h-screen">
      {renderWidget()}
    </div>
  )
}

// Metadata for embed page
export async function generateMetadata({ params }: EmbedPageProps) {
  const { widgetId } = await params
  const supabase = await createClient()

  const { data: widget } = await supabase
    .from('widgets')
    .select('name')
    .eq('id', widgetId)
    .single()

  return {
    title: widget?.name || 'Testimonials Widget',
    description: 'Embedded testimonials widget',
    robots: 'noindex, nofollow',
  }
}
