import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import type { WidgetConfig } from '@/types/database'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ widgetId: string }> }
) {
  const { widgetId } = await params
  const supabase = await createClient()

  const { data: widget } = await supabase
    .from('widgets')
    .select('*')
    .eq('id', widgetId)
    .eq('is_active', true)
    .single()

  if (!widget) {
    return NextResponse.json({ error: 'Widget not found' }, { status: 404 })
  }

  let query = supabase
    .from('testimonials')
    .select('*')
    .eq('workspace_id', widget.workspace_id)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })

  if (widget.only_featured) query = query.eq('is_featured', true)
  const config = widget.config as WidgetConfig
  if (config?.maxItems) query = query.limit(config.maxItems)

  const { data: testimonials } = await query

  const response = NextResponse.json({ widget, testimonials })
  response.headers.set('Access-Control-Allow-Origin', '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type')
  return response
}

export async function OPTIONS() {
  const response = new NextResponse(null, { status: 204 })
  response.headers.set('Access-Control-Allow-Origin', '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type')
  return response
}
