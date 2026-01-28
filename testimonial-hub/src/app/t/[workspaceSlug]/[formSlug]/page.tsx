import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { TestimonialForm } from '@/components/public/testimonial-form'

interface Props {
  params: Promise<{
    workspaceSlug: string
    formSlug: string
  }>
}

export default async function PublicFormPage({ params }: Props) {
  const { workspaceSlug, formSlug } = await params
  const supabase = await createClient()

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('*')
    .eq('slug', workspaceSlug)
    .single()

  if (!workspace) notFound()

  const { data: form } = await supabase
    .from('collection_forms')
    .select('*')
    .eq('workspace_id', workspace.id)
    .eq('slug', formSlug)
    .eq('is_active', true)
    .single()

  if (!form) notFound()

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <TestimonialForm form={form} workspace={workspace} />
      </div>
    </div>
  )
}
