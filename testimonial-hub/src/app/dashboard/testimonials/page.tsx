import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { Video, FileText, Star, Sparkles, Play, MoreHorizontal } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/dashboard/Header'
import { TestimonialActions } from '@/components/dashboard/testimonial-actions'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { getInitials, truncateText } from '@/lib/utils'
import type { Testimonial, CollectionForm } from '@/types/database'

// Type for testimonial with form relation
type TestimonialWithForm = Testimonial & {
  collection_forms: Pick<CollectionForm, 'id' | 'name'> | null
}

// Rating stars component
function RatingStars({ rating }: { rating: number | null }) {
  if (rating === null) return null

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${
            star <= rating
              ? 'fill-yellow-400 text-yellow-400'
              : 'fill-muted text-muted'
          }`}
        />
      ))}
    </div>
  )
}

// Status badge component
function StatusBadge({ status }: { status: Testimonial['status'] }) {
  const variants = {
    pending: 'secondary',
    approved: 'default',
    rejected: 'destructive',
  } as const

  return (
    <Badge variant={variants[status]}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  )
}

// Type badge component
function TypeBadge({ type }: { type: Testimonial['type'] }) {
  const icons = {
    video: Video,
    text: FileText,
    audio: FileText,
  }
  const Icon = icons[type]

  return (
    <Badge variant="outline" className="gap-1">
      <Icon className="h-3 w-3" />
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </Badge>
  )
}

// Testimonial card component
function TestimonialCard({ testimonial }: { testimonial: TestimonialWithForm }) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="p-6">
          {/* Header with avatar and info */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <Avatar size="lg">
                <AvatarImage
                  src={testimonial.customer_avatar_url || undefined}
                  alt={testimonial.customer_name}
                />
                <AvatarFallback>
                  {getInitials(testimonial.customer_name)}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{testimonial.customer_name}</h3>
                  {testimonial.is_featured && (
                    <Badge variant="outline" className="gap-1 text-yellow-600 border-yellow-300 bg-yellow-50">
                      <Sparkles className="h-3 w-3" />
                      Featured
                    </Badge>
                  )}
                </div>
                {(testimonial.customer_title || testimonial.customer_company) && (
                  <p className="text-sm text-muted-foreground">
                    {testimonial.customer_title}
                    {testimonial.customer_title && testimonial.customer_company && ' at '}
                    {testimonial.customer_company}
                  </p>
                )}
                {testimonial.customer_email && (
                  <p className="text-xs text-muted-foreground">
                    {testimonial.customer_email}
                  </p>
                )}
              </div>
            </div>

            {/* Actions dropdown */}
            <TestimonialActions testimonial={testimonial} />
          </div>

          {/* Badges row */}
          <div className="flex items-center gap-2 mt-4">
            <TypeBadge type={testimonial.type} />
            <StatusBadge status={testimonial.status} />
            {testimonial.rating !== null && (
              <RatingStars rating={testimonial.rating} />
            )}
          </div>

          {/* Content preview */}
          <div className="mt-4">
            {testimonial.type === 'video' && testimonial.video_url ? (
              <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                {testimonial.video_thumbnail_url ? (
                  <img
                    src={testimonial.video_thumbnail_url}
                    alt="Video thumbnail"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-muted">
                    <Video className="h-12 w-12 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex items-center justify-center w-16 h-16 rounded-full bg-black/50 text-white">
                    <Play className="h-8 w-8 ml-1" />
                  </div>
                </div>
              </div>
            ) : testimonial.content ? (
              <p className="text-sm text-muted-foreground line-clamp-4">
                {truncateText(testimonial.content, 300)}
              </p>
            ) : null}
          </div>

          {/* Footer with metadata */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>
                {formatDistanceToNow(new Date(testimonial.created_at), { addSuffix: true })}
              </span>
              {testimonial.collection_forms && (
                <span>
                  via <span className="font-medium">{testimonial.collection_forms.name}</span>
                </span>
              )}
              {testimonial.source !== 'form' && (
                <Badge variant="outline" className="text-xs">
                  {testimonial.source}
                </Badge>
              )}
            </div>
            <div className="text-xs text-muted-foreground">
              {testimonial.views_count} views
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Empty state component
function EmptyState({ filter }: { filter: string }) {
  const messages = {
    all: "You don't have any testimonials yet.",
    pending: "No pending testimonials to review.",
    approved: "No approved testimonials yet.",
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
        <FileText className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="font-semibold mb-2">No testimonials</h3>
      <p className="text-muted-foreground mb-4">
        {messages[filter as keyof typeof messages] || messages.all}
      </p>
      <Button asChild>
        <Link href="/forms/new">Create a Collection Form</Link>
      </Button>
    </div>
  )
}

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get workspace for current user
  const { data: workspace } = await supabase
    .from('workspaces')
    .select('*')
    .eq('owner_id', user.id)
    .single()

  if (!workspace) {
    redirect('/onboarding')
  }

  // Fetch all testimonials with collection_forms relation
  const { data: testimonials, error } = await supabase
    .from('testimonials')
    .select(`
      *,
      collection_forms:form_id (
        id,
        name
      )
    `)
    .eq('workspace_id', workspace.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching testimonials:', error)
  }

  const allTestimonials = (testimonials || []) as TestimonialWithForm[]
  const pendingTestimonials = allTestimonials.filter((t) => t.status === 'pending')
  const approvedTestimonials = allTestimonials.filter((t) => t.status === 'approved')

  const activeTab = params.tab || 'all'

  return (
    <div className="space-y-8">
      <Header
        title="Testimonials"
        description="View and manage all your testimonials"
      />

      <Tabs defaultValue={activeTab} className="w-full">
        <TabsList>
          <TabsTrigger value="all">
            All ({allTestimonials.length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({pendingTestimonials.length})
          </TabsTrigger>
          <TabsTrigger value="approved">
            Approved ({approvedTestimonials.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          {allTestimonials.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {allTestimonials.map((testimonial) => (
                <TestimonialCard key={testimonial.id} testimonial={testimonial} />
              ))}
            </div>
          ) : (
            <EmptyState filter="all" />
          )}
        </TabsContent>

        <TabsContent value="pending" className="mt-6">
          {pendingTestimonials.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {pendingTestimonials.map((testimonial) => (
                <TestimonialCard key={testimonial.id} testimonial={testimonial} />
              ))}
            </div>
          ) : (
            <EmptyState filter="pending" />
          )}
        </TabsContent>

        <TabsContent value="approved" className="mt-6">
          {approvedTestimonials.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {approvedTestimonials.map((testimonial) => (
                <TestimonialCard key={testimonial.id} testimonial={testimonial} />
              ))}
            </div>
          ) : (
            <EmptyState filter="approved" />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
