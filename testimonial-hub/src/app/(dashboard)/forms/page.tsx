import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit, ExternalLink, FileText, Video, MessageSquare, Star } from 'lucide-react'
import { CollectionForm } from '@/types'

export default async function FormsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  let forms: CollectionForm[] = []

  if (user) {
    const { data } = await supabase
      .from('collection_forms')
      .select('*')
      .order('created_at', { ascending: false })

    forms = (data as CollectionForm[]) || []
  }

  const getCollectionUrl = (form: CollectionForm) => {
    return `/collect/${form.slug || form.id}`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Collection Forms</h1>
          <p className="text-muted-foreground">
            Create and manage forms to collect testimonials from your customers.
          </p>
        </div>
        <Button asChild>
          <Link href="/forms/new">
            <Plus className="mr-2 h-4 w-4" />
            New Form
          </Link>
        </Button>
      </div>

      {/* Forms Grid */}
      {forms.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {forms.map((form) => (
            <Card key={form.id} className="relative">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      {form.name}
                    </CardTitle>
                    <CardDescription className="text-xs truncate max-w-[200px]">
                      {getCollectionUrl(form)}
                    </CardDescription>
                  </div>
                  <Badge variant={form.is_active ? 'default' : 'secondary'}>
                    {form.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Enabled Types */}
                <div className="flex flex-wrap gap-2">
                  {form.collect_video && (
                    <Badge variant="outline" className="gap-1">
                      <Video className="h-3 w-3" />
                      Video
                    </Badge>
                  )}
                  {form.collect_text && (
                    <Badge variant="outline" className="gap-1">
                      <MessageSquare className="h-3 w-3" />
                      Text
                    </Badge>
                  )}
                  {form.collect_rating && (
                    <Badge variant="outline" className="gap-1">
                      <Star className="h-3 w-3" />
                      Rating
                    </Badge>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" asChild>
                    <Link href={`/forms/${form.id}`}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1" asChild>
                    <Link href={getCollectionUrl(form)} target="_blank">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Preview
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        /* Empty State */
        <Card className="py-16">
          <CardContent className="flex flex-col items-center justify-center text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No collection forms yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Create your first collection form to start gathering testimonials from your customers.
            </p>
            <Button asChild>
              <Link href="/forms/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Form
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
