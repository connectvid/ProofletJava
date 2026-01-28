import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { CopyButton } from '@/components/ui/copy-button'
import type { Widget } from '@/types/database'

interface EmbedPageProps {
  params: Promise<{
    widgetId: string
  }>
}

export default async function EmbedPage({ params }: EmbedPageProps) {
  const { widgetId } = await params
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

  // Fetch widget
  const { data: widget } = await supabase
    .from('widgets')
    .select('*')
    .eq('id', widgetId)
    .eq('workspace_id', workspace.id)
    .single()

  if (!widget) {
    notFound()
  }

  const typedWidget = widget as Widget

  // Generate embed URLs
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const embedUrl = `${baseUrl}/embed/${widgetId}`

  const iframeCode = `<iframe
  src="${embedUrl}"
  width="100%"
  height="600"
  frameborder="0"
  style="border: none; width: 100%; min-height: 600px;"
  title="${typedWidget.name}"
></iframe>`

  const scriptCode = `<script src="${baseUrl}/embed.js" data-widget-id="${widgetId}"></script>
<div id="testimonial-hub-widget-${widgetId}"></div>`

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/widgets">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Embed {typedWidget.name}
          </h1>
          <p className="text-muted-foreground">
            Copy the embed code to display this widget on your website.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Iframe Embed Code */}
        <Card>
          <CardHeader>
            <CardTitle>Iframe Embed Code</CardTitle>
            <CardDescription>
              Use this code to embed the widget in an iframe. Best for simple integration.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-sm">
                <code>{iframeCode}</code>
              </pre>
            </div>
            <CopyButton text={iframeCode}>Copy Iframe Code</CopyButton>
          </CardContent>
        </Card>

        {/* Script Embed Code */}
        <Card>
          <CardHeader>
            <CardTitle>Script Embed Code</CardTitle>
            <CardDescription>
              Use this code for more control over styling and behavior.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-sm">
                <code>{scriptCode}</code>
              </pre>
            </div>
            <CopyButton text={scriptCode}>Copy Script Code</CopyButton>
          </CardContent>
        </Card>

        {/* Direct Link */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Direct Link</CardTitle>
            <CardDescription>
              Share this link directly or use it to preview your widget.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex-1 p-3 bg-muted rounded-lg overflow-x-auto">
                <code className="text-sm">{embedUrl}</code>
              </div>
              <CopyButton text={embedUrl}>Copy Link</CopyButton>
              <Button variant="outline" asChild>
                <a href={embedUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Preview
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Widget Preview</CardTitle>
            <CardDescription>
              This is how your widget will appear when embedded.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-hidden bg-background">
              <iframe
                src={embedUrl}
                width="100%"
                height="500"
                style={{ border: 'none', minHeight: '500px' }}
                title={`Preview: ${typedWidget.name}`}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
