import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Plus, Code2, LayoutGrid, GalleryHorizontal, LayoutList } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/dashboard/Header'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Widget } from '@/types/database'

const widgetTypeIcons: Record<Widget['type'], React.ComponentType<{ className?: string }>> = {
  wall: LayoutGrid,
  carousel: GalleryHorizontal,
  grid: LayoutList,
  badge: Code2,
  popup: Code2,
  floating: Code2,
}

const widgetTypeLabels: Record<Widget['type'], string> = {
  wall: 'Wall',
  carousel: 'Carousel',
  grid: 'Grid',
  badge: 'Badge',
  popup: 'Popup',
  floating: 'Floating',
}

export default async function WidgetsPage() {
  const supabase = await createClient()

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

  // Fetch widgets for this workspace
  const { data: widgets } = await supabase
    .from('widgets')
    .select('*')
    .eq('workspace_id', workspace.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <Header
        title="Widgets"
        description="Create embeddable widgets to display testimonials on your website."
      >
        <Button asChild>
          <Link href="/dashboard/widgets/new">
            <Plus className="mr-2 h-4 w-4" />
            New Widget
          </Link>
        </Button>
      </Header>

      {widgets && widgets.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {(widgets as Widget[]).map((widget) => {
            const Icon = widgetTypeIcons[widget.type]
            return (
              <Card key={widget.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {widget.name}
                      </CardTitle>
                      <CardDescription>
                        {widgetTypeLabels[widget.type]} Widget
                      </CardDescription>
                    </div>
                    <Badge variant={widget.is_active ? 'default' : 'secondary'}>
                      {widget.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                    {widget.show_ratings && <Badge variant="outline">Ratings</Badge>}
                    {widget.show_avatars && <Badge variant="outline">Avatars</Badge>}
                    {widget.show_company && <Badge variant="outline">Company</Badge>}
                    {widget.only_featured && <Badge variant="outline">Featured Only</Badge>}
                    {widget.max_testimonials && (
                      <Badge variant="outline">Max {widget.max_testimonials}</Badge>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1" asChild>
                      <Link href={`/dashboard/widgets/${widget.id}/embed`}>
                        <Code2 className="mr-2 h-4 w-4" />
                        Get Embed Code
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="py-16">
          <CardContent className="flex flex-col items-center justify-center text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <Code2 className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No widgets yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Create your first widget to start displaying testimonials on your website.
            </p>
            <Button asChild>
              <Link href="/dashboard/widgets/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Widget
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
