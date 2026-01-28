'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ArrowLeft, Save, Trash2, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { CollectionForm } from '@/types'

type FormData = {
  name: string
  is_active: boolean
  welcome_title: string
  welcome_message: string
  collect_video: boolean
  collect_text: boolean
  collect_rating: boolean
  max_video_duration: number
  thank_you_title: string
  thank_you_message: string
}

const defaultFormData: FormData = {
  name: '',
  is_active: true,
  welcome_title: 'Share Your Experience',
  welcome_message: 'We would love to hear about your experience with our product or service.',
  collect_video: true,
  collect_text: true,
  collect_rating: true,
  max_video_duration: 120,
  thank_you_title: 'Thank You!',
  thank_you_message: 'We appreciate you taking the time to share your feedback with us.',
}

export default function FormEditorPage() {
  const router = useRouter()
  const params = useParams()
  const formId = params.formId as string
  const isNewForm = formId === 'new'

  const [loading, setLoading] = useState(!isNewForm)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [formData, setFormData] = useState<FormData>(defaultFormData)

  const supabase = createClient()

  useEffect(() => {
    if (!isNewForm) {
      loadForm()
    }
  }, [formId])

  const loadForm = async () => {
    try {
      const { data, error } = await supabase
        .from('collection_forms')
        .select('*')
        .eq('id', formId)
        .single()

      if (error) throw error

      if (data) {
        const form = data as CollectionForm
        setFormData({
          name: form.name,
          is_active: form.is_active,
          welcome_title: form.welcome_title,
          welcome_message: form.welcome_message,
          collect_video: form.collect_video,
          collect_text: form.collect_text,
          collect_rating: form.collect_rating,
          max_video_duration: form.max_video_duration,
          thank_you_title: form.thank_you_title,
          thank_you_message: form.thank_you_message,
        })
      }
    } catch (error) {
      console.error('Error loading form:', error)
      toast.error('Failed to load form')
      router.push('/forms')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: keyof FormData, value: string | boolean | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  }

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error('Please enter a form name')
      return
    }

    setSaving(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        toast.error('You must be logged in')
        return
      }

      if (isNewForm) {
        // Create new form
        const { data, error } = await supabase
          .from('collection_forms')
          .insert({
            ...formData,
            slug: generateSlug(formData.name),
            workspace_id: user.id, // Using user.id as workspace_id for now
            questions: [],
            collect_audio: false,
            custom_branding: false,
            logo_url: null,
            primary_color: '#6366f1',
          })
          .select()
          .single()

        if (error) throw error

        toast.success('Form created successfully')
        router.push(`/forms/${data.id}`)
      } else {
        // Update existing form
        const { error } = await supabase
          .from('collection_forms')
          .update({
            ...formData,
            slug: generateSlug(formData.name),
          })
          .eq('id', formId)

        if (error) throw error

        toast.success('Form saved successfully')
      }
    } catch (error) {
      console.error('Error saving form:', error)
      toast.error('Failed to save form')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this form? This action cannot be undone.')) {
      return
    }

    setDeleting(true)

    try {
      const { error } = await supabase
        .from('collection_forms')
        .delete()
        .eq('id', formId)

      if (error) throw error

      toast.success('Form deleted successfully')
      router.push('/forms')
    } catch (error) {
      console.error('Error deleting form:', error)
      toast.error('Failed to delete form')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/forms">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isNewForm ? 'Create New Form' : 'Edit Form'}
            </h1>
            <p className="text-muted-foreground">
              {isNewForm
                ? 'Configure your testimonial collection form'
                : 'Update your form settings and options'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isNewForm && (
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="mr-2 h-4 w-4" />
              )}
              Delete
            </Button>
          )}
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {isNewForm ? 'Create Form' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* Form Editor Tabs */}
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="welcome">Welcome Screen</TabsTrigger>
          <TabsTrigger value="collection">Collection Options</TabsTrigger>
          <TabsTrigger value="thankyou">Thank You Screen</TabsTrigger>
        </TabsList>

        {/* General Tab */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>
                Basic information about your collection form.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Form Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Customer Feedback Form"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  This name is for your reference only and won&apos;t be shown to customers.
                </p>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="is_active">Form Active</Label>
                  <p className="text-sm text-muted-foreground">
                    When disabled, customers won&apos;t be able to submit testimonials.
                  </p>
                </div>
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => handleChange('is_active', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Welcome Screen Tab */}
        <TabsContent value="welcome">
          <Card>
            <CardHeader>
              <CardTitle>Welcome Screen</CardTitle>
              <CardDescription>
                Customize the message customers see when they open your form.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="welcome_title">Title</Label>
                <Input
                  id="welcome_title"
                  placeholder="e.g., Share Your Experience"
                  value={formData.welcome_title}
                  onChange={(e) => handleChange('welcome_title', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="welcome_message">Message</Label>
                <Textarea
                  id="welcome_message"
                  placeholder="e.g., We would love to hear about your experience..."
                  value={formData.welcome_message}
                  onChange={(e) => handleChange('welcome_message', e.target.value)}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Collection Options Tab */}
        <TabsContent value="collection">
          <Card>
            <CardHeader>
              <CardTitle>Collection Options</CardTitle>
              <CardDescription>
                Choose what types of testimonials you want to collect.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="collect_video">Video Testimonials</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow customers to record video testimonials.
                  </p>
                </div>
                <Switch
                  id="collect_video"
                  checked={formData.collect_video}
                  onCheckedChange={(checked) => handleChange('collect_video', checked)}
                />
              </div>

              {formData.collect_video && (
                <div className="space-y-2 ml-4 pl-4 border-l">
                  <Label htmlFor="max_video_duration">Max Video Duration (seconds)</Label>
                  <Input
                    id="max_video_duration"
                    type="number"
                    min={30}
                    max={300}
                    value={formData.max_video_duration}
                    onChange={(e) => handleChange('max_video_duration', parseInt(e.target.value) || 120)}
                    className="w-32"
                  />
                  <p className="text-xs text-muted-foreground">
                    Set the maximum length for video recordings (30-300 seconds).
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="collect_text">Text Testimonials</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow customers to write text testimonials.
                  </p>
                </div>
                <Switch
                  id="collect_text"
                  checked={formData.collect_text}
                  onCheckedChange={(checked) => handleChange('collect_text', checked)}
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="collect_rating">Star Rating</Label>
                  <p className="text-sm text-muted-foreground">
                    Ask customers to provide a star rating.
                  </p>
                </div>
                <Switch
                  id="collect_rating"
                  checked={formData.collect_rating}
                  onCheckedChange={(checked) => handleChange('collect_rating', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Thank You Screen Tab */}
        <TabsContent value="thankyou">
          <Card>
            <CardHeader>
              <CardTitle>Thank You Screen</CardTitle>
              <CardDescription>
                Customize the message customers see after submitting their testimonial.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="thank_you_title">Title</Label>
                <Input
                  id="thank_you_title"
                  placeholder="e.g., Thank You!"
                  value={formData.thank_you_title}
                  onChange={(e) => handleChange('thank_you_title', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="thank_you_message">Message</Label>
                <Textarea
                  id="thank_you_message"
                  placeholder="e.g., We appreciate you taking the time..."
                  value={formData.thank_you_message}
                  onChange={(e) => handleChange('thank_you_message', e.target.value)}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
