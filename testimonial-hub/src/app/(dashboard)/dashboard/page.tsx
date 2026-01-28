import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Plus, FileText, Code2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/dashboard/Header'
import { StatsCards } from '@/components/dashboard/StatsCards'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { formatRelativeTime, getInitials, truncateText } from '@/lib/utils'
import type { Testimonial } from '@/types'

export default async function DashboardPage() {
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
    // Handle case where workspace doesn't exist yet
    redirect('/onboarding')
  }

  // Fetch stats
  const [
    { count: totalTestimonials },
    { count: videoTestimonials },
    { data: ratings },
    { count: totalViews },
    { data: recentTestimonials },
    { data: forms },
  ] = await Promise.all([
    // Total testimonials
    supabase
      .from('testimonials')
      .select('*', { count: 'exact', head: true })
      .eq('workspace_id', workspace.id)
      .eq('status', 'approved'),
    // Video testimonials
    supabase
      .from('testimonials')
      .select('*', { count: 'exact', head: true })
      .eq('workspace_id', workspace.id)
      .eq('type', 'video')
      .eq('status', 'approved'),
    // Average rating
    supabase
      .from('testimonials')
      .select('rating')
      .eq('workspace_id', workspace.id)
      .eq('status', 'approved')
      .not('rating', 'is', null),
    // Total views
    supabase
      .from('testimonials')
      .select('views_count')
      .eq('workspace_id', workspace.id),
    // Recent testimonials
    supabase
      .from('testimonials')
      .select('*')
      .eq('workspace_id', workspace.id)
      .order('created_at', { ascending: false })
      .limit(5),
    // Collection forms count
    supabase
      .from('collection_forms')
      .select('*')
      .eq('workspace_id', workspace.id)
      .eq('is_active', true),
  ])

  // Calculate average rating
  const avgRating =
    ratings && ratings.length > 0
      ? ratings.reduce((acc, r) => acc + (r.rating || 0), 0) / ratings.length
      : 0

  // Calculate total views
  const views =
    totalViews && Array.isArray(totalViews)
      ? 0
      : 0

  return (
    <div className="space-y-8">
      <Header
        title="Dashboard"
        description={`Welcome back! Here's an overview of ${workspace.name}.`}
      >
        <Button asChild>
          <Link href="/forms/new">
            <Plus className="mr-2 h-4 w-4" />
            New Form
          </Link>
        </Button>
      </Header>

      <StatsCards
        totalTestimonials={totalTestimonials || 0}
        videoTestimonials={videoTestimonials || 0}
        averageRating={avgRating}
        totalViews={views}
      />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Testimonials */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Testimonials</CardTitle>
            <CardDescription>
              Latest testimonials from your customers
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentTestimonials && recentTestimonials.length > 0 ? (
              <div className="space-y-4">
                {recentTestimonials.map((testimonial: Testimonial) => (
                  <div
                    key={testimonial.id}
                    className="flex items-start gap-4 p-3 rounded-lg border bg-card"
                  >
                    <Avatar>
                      <AvatarImage
                        src={testimonial.avatar_url || undefined}
                        alt={testimonial.name}
                      />
                      <AvatarFallback>
                        {getInitials(testimonial.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium leading-none">
                          {testimonial.name}
                        </p>
                        <Badge
                          variant={
                            testimonial.status === 'approved'
                              ? 'default'
                              : testimonial.status === 'pending'
                              ? 'secondary'
                              : 'destructive'
                          }
                        >
                          {testimonial.status}
                        </Badge>
                      </div>
                      {testimonial.text_content && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {truncateText(testimonial.text_content, 100)}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {formatRelativeTime(testimonial.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/testimonials">View All Testimonials</Link>
                </Button>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-muted-foreground mb-4">
                  No testimonials yet. Create a form to start collecting!
                </p>
                <Button asChild>
                  <Link href="/forms/new">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Form
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks to manage your testimonials
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link
              href="/forms/new"
              className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-accent transition-colors"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Create Collection Form</p>
                <p className="text-sm text-muted-foreground">
                  Set up a new form to collect testimonials
                </p>
              </div>
            </Link>

            <Link
              href="/widgets/new"
              className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-accent transition-colors"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
                <Code2 className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Create Widget</p>
                <p className="text-sm text-muted-foreground">
                  Display testimonials on your website
                </p>
              </div>
            </Link>

            {forms && forms.length > 0 && (
              <div className="pt-4 border-t">
                <p className="text-sm font-medium mb-3">Active Forms</p>
                <div className="space-y-2">
                  {forms.slice(0, 3).map((form) => (
                    <Link
                      key={form.id}
                      href={`/forms/${form.id}`}
                      className="flex items-center justify-between p-2 rounded-lg hover:bg-accent transition-colors"
                    >
                      <span className="text-sm">{form.name}</span>
                      <Badge variant="outline">Active</Badge>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
