'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { LayoutGrid, GalleryHorizontal, LayoutList } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import type { Widget, WidgetConfig } from '@/types/database'

type WidgetType = 'wall' | 'carousel' | 'grid'

const widgetTypes: { value: WidgetType; label: string; description: string; icon: React.ComponentType<{ className?: string }> }[] = [
  {
    value: 'wall',
    label: 'Wall',
    description: 'Masonry-style wall of testimonials',
    icon: LayoutGrid,
  },
  {
    value: 'carousel',
    label: 'Carousel',
    description: 'Slideshow with navigation arrows',
    icon: GalleryHorizontal,
  },
  {
    value: 'grid',
    label: 'Grid',
    description: 'Uniform grid layout',
    icon: LayoutList,
  },
]

export default function NewWidgetPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  // Form state
  const [name, setName] = React.useState('')
  const [type, setType] = React.useState<WidgetType>('wall')
  const [showRating, setShowRating] = React.useState(true)
  const [showAvatar, setShowAvatar] = React.useState(true)
  const [showCompany, setShowCompany] = React.useState(true)
  const [onlyFeatured, setOnlyFeatured] = React.useState(false)
  const [maxItems, setMaxItems] = React.useState<number | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      const supabase = createClient()

      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('Not authenticated')
      }

      // Get workspace
      const { data: workspace } = await supabase
        .from('workspaces')
        .select('id')
        .eq('owner_id', user.id)
        .single()

      if (!workspace) {
        throw new Error('Workspace not found')
      }

      // Build widget config
      const config: WidgetConfig = {
        showRating,
        showAvatar,
        showCompany,
        maxItems: maxItems ?? undefined,
      }

      // Create widget
      const widgetData: Partial<Widget> = {
        workspace_id: workspace.id,
        name,
        type,
        config,
        show_ratings: showRating,
        show_avatars: showAvatar,
        show_company: showCompany,
        only_featured: onlyFeatured,
        max_testimonials: maxItems,
        is_active: true,
        theme: 'light',
        primary_color: '#000000',
        background_color: '#ffffff',
        border_radius: 8,
        show_dates: true,
        filter_tags: [],
        filter_types: [],
        filter_min_rating: null,
        only_video: false,
      }

      const { data: widget, error: createError } = await supabase
        .from('widgets')
        .insert(widgetData)
        .select()
        .single()

      if (createError) {
        throw createError
      }

      // Redirect to embed page
      router.push(`/dashboard/widgets/${widget.id}/embed`)
    } catch (err) {
      console.error('Error creating widget:', err)
      setError(err instanceof Error ? err.message : 'Failed to create widget')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Create New Widget</h1>
        <p className="text-muted-foreground">
          Configure your widget to display testimonials on your website.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Widget Name */}
        <Card>
          <CardHeader>
            <CardTitle>Widget Name</CardTitle>
            <CardDescription>
              Give your widget a name to identify it later.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="e.g., Homepage Testimonials"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Widget Type */}
        <Card>
          <CardHeader>
            <CardTitle>Widget Type</CardTitle>
            <CardDescription>
              Choose how your testimonials will be displayed.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={type}
              onValueChange={(value) => setType(value as WidgetType)}
              className="grid gap-4"
            >
              {widgetTypes.map((widgetType) => {
                const Icon = widgetType.icon
                return (
                  <Label
                    key={widgetType.value}
                    htmlFor={widgetType.value}
                    className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-accent transition-colors [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5"
                  >
                    <RadioGroupItem value={widgetType.value} id={widgetType.value} />
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{widgetType.label}</p>
                      <p className="text-sm text-muted-foreground">
                        {widgetType.description}
                      </p>
                    </div>
                  </Label>
                )
              })}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Display Options */}
        <Card>
          <CardHeader>
            <CardTitle>Display Options</CardTitle>
            <CardDescription>
              Customize what information is shown in your widget.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="showRating">Show Rating</Label>
                <p className="text-sm text-muted-foreground">
                  Display star ratings on testimonials
                </p>
              </div>
              <Switch
                id="showRating"
                checked={showRating}
                onCheckedChange={setShowRating}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="showAvatar">Show Avatar</Label>
                <p className="text-sm text-muted-foreground">
                  Display customer profile pictures
                </p>
              </div>
              <Switch
                id="showAvatar"
                checked={showAvatar}
                onCheckedChange={setShowAvatar}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="showCompany">Show Company</Label>
                <p className="text-sm text-muted-foreground">
                  Display customer company names
                </p>
              </div>
              <Switch
                id="showCompany"
                checked={showCompany}
                onCheckedChange={setShowCompany}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="onlyFeatured">Featured Only</Label>
                <p className="text-sm text-muted-foreground">
                  Only show testimonials marked as featured
                </p>
              </div>
              <Switch
                id="onlyFeatured"
                checked={onlyFeatured}
                onCheckedChange={setOnlyFeatured}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxItems">Max Items</Label>
              <p className="text-sm text-muted-foreground mb-2">
                Limit the number of testimonials shown (leave empty for no limit)
              </p>
              <Input
                id="maxItems"
                type="number"
                min="1"
                placeholder="No limit"
                value={maxItems ?? ''}
                onChange={(e) => setMaxItems(e.target.value ? parseInt(e.target.value) : null)}
              />
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="p-4 text-sm text-destructive bg-destructive/10 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || !name}>
            {isSubmitting ? 'Creating...' : 'Create Widget'}
          </Button>
        </div>
      </form>
    </div>
  )
}
