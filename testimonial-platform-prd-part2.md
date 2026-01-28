# TestimonialHub PRD v1.0 - Part 2
## Phases 5-10: Public Forms, Video Recording, Management, Widgets

**This continues from Part 1 (Phases 1-4). Ensure Part 1 is complete before starting.**

---

# PHASE 5: PUBLIC TESTIMONIAL COLLECTION FORM
**Estimated time: 60-90 minutes**

## Step 5.1: Create Public Form Route

Create `src/app/t/[workspaceSlug]/[formSlug]/page.tsx`:

```tsx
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
```

### Checklist:
- [ ] File created
- [ ] Route works at `/t/{workspace-slug}/{form-slug}`

---

## Step 5.2: Create Components Directory

```bash
mkdir -p src/components/public
```

---

## Step 5.3: Create Testimonial Form Component

Create `src/components/public/testimonial-form.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Star, Video, MessageSquare, Loader2, Check } from 'lucide-react'
import type { CollectionForm, Workspace } from '@/types/database'
import { VideoRecorder } from './video-recorder'

interface Props {
  form: CollectionForm
  workspace: Workspace
}

type Step = 'welcome' | 'type-select' | 'video' | 'text' | 'details' | 'submitted'

export function TestimonialForm({ form, workspace }: Props) {
  const [step, setStep] = useState<Step>('welcome')
  const [testimonialType, setTestimonialType] = useState<'video' | 'text'>('text')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const [formData, setFormData] = useState({
    content: '',
    rating: 5,
    customerName: '',
    customerEmail: '',
    customerTitle: '',
    customerCompany: '',
    videoBlob: null as Blob | null,
  })

  const handleVideoRecorded = (blob: Blob) => {
    setFormData({ ...formData, videoBlob: blob })
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      let videoUrl = ''

      if (formData.videoBlob) {
        const fileName = `${workspace.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.webm`
        const { error: uploadError } = await supabase.storage
          .from('videos')
          .upload(fileName, formData.videoBlob)
        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage.from('videos').getPublicUrl(fileName)
        videoUrl = publicUrl
      }

      const { error: insertError } = await supabase.from('testimonials').insert({
        workspace_id: workspace.id,
        form_id: form.id,
        type: testimonialType,
        content: testimonialType === 'text' ? formData.content : null,
        video_url: videoUrl || null,
        rating: form.collect_rating ? formData.rating : null,
        customer_name: formData.customerName,
        customer_email: formData.customerEmail || null,
        customer_title: formData.customerTitle || null,
        customer_company: formData.customerCompany || null,
        status: 'pending',
      })

      if (insertError) throw insertError
      setStep('submitted')
    } catch (err) {
      console.error('Error:', err)
      alert('Failed to submit. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // WELCOME STEP
  if (step === 'welcome') {
    return (
      <Card className="shadow-lg">
        {form.logo_url && (
          <div className="flex justify-center pt-6">
            <img src={form.logo_url} alt={workspace.name} className="h-12 object-contain" />
          </div>
        )}
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{form.welcome_title}</CardTitle>
          <CardDescription className="text-base mt-2">{form.welcome_message}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button className="w-full" size="lg" onClick={() => setStep('type-select')} style={{ backgroundColor: form.primary_color }}>
            Get Started
          </Button>
        </CardContent>
      </Card>
    )
  }

  // TYPE SELECT STEP
  if (step === 'type-select') {
    return (
      <Card className="shadow-lg">
        <CardHeader className="text-center">
          <CardTitle>How would you like to share?</CardTitle>
          <CardDescription>Choose your preferred format</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {form.collect_video && (
            <button onClick={() => { setTestimonialType('video'); setStep('video') }}
              className="w-full p-4 border-2 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-all flex items-center gap-4 text-left">
              <div className="p-3 bg-purple-100 rounded-lg"><Video className="h-6 w-6 text-purple-600" /></div>
              <div>
                <h3 className="font-semibold text-gray-900">Record a Video</h3>
                <p className="text-sm text-gray-500">Share your experience on camera</p>
              </div>
            </button>
          )}
          {form.collect_text && (
            <button onClick={() => { setTestimonialType('text'); setStep('text') }}
              className="w-full p-4 border-2 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-all flex items-center gap-4 text-left">
              <div className="p-3 bg-blue-100 rounded-lg"><MessageSquare className="h-6 w-6 text-blue-600" /></div>
              <div>
                <h3 className="font-semibold text-gray-900">Write a Review</h3>
                <p className="text-sm text-gray-500">Type out your thoughts</p>
              </div>
            </button>
          )}
          <Button variant="ghost" className="w-full mt-4" onClick={() => setStep('welcome')}>← Back</Button>
        </CardContent>
      </Card>
    )
  }

  // VIDEO STEP
  if (step === 'video') {
    return (
      <Card className="shadow-lg">
        <CardHeader className="text-center">
          <CardTitle>Record Your Video</CardTitle>
          <CardDescription>Max: {Math.floor(form.max_video_duration / 60)}:{(form.max_video_duration % 60).toString().padStart(2, '0')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <VideoRecorder maxDuration={form.max_video_duration} onRecordingComplete={handleVideoRecorded} />
          {formData.videoBlob && (
            <Button className="w-full" size="lg" onClick={() => setStep('details')} style={{ backgroundColor: form.primary_color }}>Continue →</Button>
          )}
          <Button variant="ghost" className="w-full" onClick={() => { setFormData({ ...formData, videoBlob: null }); setStep('type-select') }}>← Back</Button>
        </CardContent>
      </Card>
    )
  }

  // TEXT STEP
  if (step === 'text') {
    return (
      <Card className="shadow-lg">
        <CardHeader className="text-center">
          <CardTitle>Share Your Experience</CardTitle>
          <CardDescription>Tell us what you think</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {form.collect_rating && (
            <div className="space-y-2">
              <Label>Your Rating</Label>
              <div className="flex gap-1 justify-center py-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} type="button" onClick={() => setFormData({ ...formData, rating: star })} className="p-1 hover:scale-110 transition-transform">
                    <Star className={`h-10 w-10 ${star <= formData.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="content">Your Testimonial *</Label>
            <Textarea id="content" placeholder="What did you love about working with us?" value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })} rows={5} className="resize-none" required />
          </div>
          <Button className="w-full" size="lg" onClick={() => setStep('details')} disabled={!formData.content.trim() || formData.content.length < 10} style={{ backgroundColor: form.primary_color }}>Continue →</Button>
          <Button variant="ghost" className="w-full" onClick={() => setStep('type-select')}>← Back</Button>
        </CardContent>
      </Card>
    )
  }

  // DETAILS STEP
  if (step === 'details') {
    return (
      <Card className="shadow-lg">
        <CardHeader className="text-center">
          <CardTitle>Almost Done!</CardTitle>
          <CardDescription>Tell us about yourself</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Your Name *</Label>
            <Input id="name" placeholder="John Doe" value={formData.customerName} onChange={(e) => setFormData({ ...formData, customerName: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email (optional)</Label>
            <Input id="email" type="email" placeholder="john@example.com" value={formData.customerEmail} onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Job Title</Label>
              <Input id="title" placeholder="CEO" value={formData.customerTitle} onChange={(e) => setFormData({ ...formData, customerTitle: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <Input id="company" placeholder="Acme Inc." value={formData.customerCompany} onChange={(e) => setFormData({ ...formData, customerCompany: e.target.value })} />
            </div>
          </div>
          <Button className="w-full" size="lg" onClick={handleSubmit} disabled={loading || !formData.customerName.trim()} style={{ backgroundColor: form.primary_color }}>
            {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Submitting...</> : 'Submit Testimonial'}
          </Button>
          <Button variant="ghost" className="w-full" onClick={() => setStep(testimonialType === 'video' ? 'video' : 'text')} disabled={loading}>← Back</Button>
        </CardContent>
      </Card>
    )
  }

  // SUBMITTED STEP
  if (step === 'submitted') {
    return (
      <Card className="shadow-lg">
        <CardContent className="py-12 text-center">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <Check className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{form.thank_you_title}</h2>
          <p className="text-gray-600">{form.thank_you_message}</p>
        </CardContent>
      </Card>
    )
  }

  return null
}
```

### Checklist:
- [ ] Multi-step form works
- [ ] Form submission saves to database

---

## Step 5.4: Create Video Recorder Component

Create `src/components/public/video-recorder.tsx`:

```tsx
'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Camera, StopCircle, RotateCcw, Play, Pause, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface Props {
  maxDuration: number
  onRecordingComplete: (blob: Blob) => void
}

type Status = 'idle' | 'requesting' | 'ready' | 'recording' | 'recorded' | 'playing' | 'error'

export function VideoRecorder({ maxDuration, onRecordingComplete }: Props) {
  const [status, setStatus] = useState<Status>('idle')
  const [recordedTime, setRecordedTime] = useState(0)
  const [error, setError] = useState<string | null>(null)
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const cleanup = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null }
  }, [])

  useEffect(() => cleanup, [cleanup])

  const requestPermission = async () => {
    setStatus('requesting')
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: { echoCancellation: true, noiseSuppression: true }
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.muted = true
        await videoRef.current.play()
      }
      setStatus('ready')
    } catch (err: any) {
      setStatus('error')
      setError(err.name === 'NotAllowedError' ? 'Camera access denied. Enable in browser settings.' : 'Failed to access camera.')
    }
  }

  const startRecording = () => {
    if (!streamRef.current) return
    chunksRef.current = []
    setRecordedTime(0)

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm'
    const mediaRecorder = new MediaRecorder(streamRef.current, { mimeType })

    mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data) }
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' })
      onRecordingComplete(blob)
      if (videoRef.current) {
        videoRef.current.srcObject = null
        videoRef.current.src = URL.createObjectURL(blob)
        videoRef.current.muted = false
      }
      setStatus('recorded')
    }

    mediaRecorderRef.current = mediaRecorder
    mediaRecorder.start(1000)
    setStatus('recording')

    timerRef.current = setInterval(() => {
      setRecordedTime(prev => {
        if (prev >= maxDuration - 1) { stopRecording(); return maxDuration }
        return prev + 1
      })
    }, 1000)
  }

  const stopRecording = () => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop()
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null }
  }

  const resetRecording = async () => {
    cleanup()
    setRecordedTime(0)
    setError(null)
    if (videoRef.current) { videoRef.current.src = ''; videoRef.current.srcObject = null }
    setStatus('idle')
    await requestPermission()
  }

  const formatTime = (s: number) => `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`

  if (status === 'idle' || status === 'requesting') {
    return (
      <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
        <div className="text-center p-6">
          <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Allow camera access to record</p>
          <Button onClick={requestPermission} disabled={status === 'requesting'}>
            {status === 'requesting' ? 'Requesting...' : 'Enable Camera'}
          </Button>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="space-y-4">
        <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>
        <Button onClick={requestPermission} variant="outline"><RotateCcw className="h-4 w-4 mr-2" />Try Again</Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
        <video ref={videoRef} className="w-full h-full object-cover" playsInline onEnded={() => setStatus('recorded')} />
        {status === 'recording' && (
          <>
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse" /><span className="text-sm">REC</span>
            </div>
            <div className="absolute top-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm">{formatTime(recordedTime)} / {formatTime(maxDuration)}</div>
          </>
        )}
        {(status === 'recorded' || status === 'playing') && (
          <div className="absolute top-4 left-4 bg-green-600 text-white px-3 py-1 rounded-full text-sm">✓ Recorded</div>
        )}
      </div>
      <div className="flex justify-center gap-3">
        {status === 'ready' && <Button onClick={startRecording} className="bg-red-600 hover:bg-red-700"><Camera className="h-4 w-4 mr-2" />Start Recording</Button>}
        {status === 'recording' && <Button onClick={stopRecording} variant="destructive"><StopCircle className="h-4 w-4 mr-2" />Stop</Button>}
        {status === 'recorded' && (
          <>
            <Button onClick={() => { videoRef.current?.play(); setStatus('playing') }} variant="outline"><Play className="h-4 w-4 mr-2" />Preview</Button>
            <Button onClick={resetRecording} variant="outline"><RotateCcw className="h-4 w-4 mr-2" />Re-record</Button>
          </>
        )}
        {status === 'playing' && (
          <>
            <Button onClick={() => { videoRef.current?.pause(); setStatus('recorded') }} variant="outline"><Pause className="h-4 w-4 mr-2" />Pause</Button>
            <Button onClick={resetRecording} variant="outline"><RotateCcw className="h-4 w-4 mr-2" />Re-record</Button>
          </>
        )}
      </div>
    </div>
  )
}
```

### Checklist:
- [ ] Camera permission works
- [ ] Recording starts/stops
- [ ] Timer displays
- [ ] Preview playback works
- [ ] Re-record works

---

# PHASE 6: TESTIMONIAL MANAGEMENT
**Estimated time: 45-60 minutes**

## Step 6.1: Create Testimonials List Page

Create `src/app/dashboard/testimonials/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Star, Video, MessageSquare } from 'lucide-react'
import { TestimonialActions } from '@/components/dashboard/testimonial-actions'
import { formatDistanceToNow } from 'date-fns'

export default async function TestimonialsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: workspace } = await supabase.from('workspaces').select('*').eq('owner_id', user?.id).single()
  if (!workspace) return null

  const { data: testimonials } = await supabase
    .from('testimonials')
    .select('*, collection_forms(name)')
    .eq('workspace_id', workspace.id)
    .order('created_at', { ascending: false })

  const pendingCount = testimonials?.filter(t => t.status === 'pending').length || 0
  const approvedCount = testimonials?.filter(t => t.status === 'approved').length || 0

  const TestimonialCard = ({ testimonial }: { testimonial: any }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={testimonial.customer_avatar_url} />
            <AvatarFallback className="bg-indigo-100 text-indigo-700">{testimonial.customer_name?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900">{testimonial.customer_name}</h3>
                  {testimonial.type === 'video' ? (
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full flex items-center gap-1"><Video className="h-3 w-3" />Video</span>
                  ) : (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full flex items-center gap-1"><MessageSquare className="h-3 w-3" />Text</span>
                  )}
                </div>
                {(testimonial.customer_title || testimonial.customer_company) && (
                  <p className="text-sm text-gray-500">{testimonial.customer_title}{testimonial.customer_title && testimonial.customer_company && ' at '}{testimonial.customer_company}</p>
                )}
              </div>
              <TestimonialActions testimonial={testimonial} />
            </div>
            {testimonial.rating && (
              <div className="flex gap-0.5 mb-3">
                {[1,2,3,4,5].map(s => <Star key={s} className={`h-4 w-4 ${s <= testimonial.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />)}
              </div>
            )}
            {testimonial.type === 'video' && testimonial.video_url ? (
              <video src={testimonial.video_url} className="w-full max-w-lg rounded-lg bg-black mt-2 mb-2" controls preload="metadata" />
            ) : testimonial.content ? (
              <p className="text-gray-700 mb-3 line-clamp-4">{testimonial.content}</p>
            ) : null}
            <div className="flex items-center flex-wrap gap-2 pt-2 border-t border-gray-100">
              <Badge variant="outline" className={testimonial.status === 'approved' ? 'bg-green-50 text-green-700' : testimonial.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'}>
                {testimonial.status.charAt(0).toUpperCase() + testimonial.status.slice(1)}
              </Badge>
              {testimonial.is_featured && <Badge variant="secondary" className="bg-indigo-100 text-indigo-700">⭐ Featured</Badge>}
              <span className="text-xs text-gray-400 ml-auto">{formatDistanceToNow(new Date(testimonial.created_at), { addSuffix: true })}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Testimonials</h2>
        <p className="text-gray-600">Review and manage testimonials</p>
      </div>
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All ({testimonials?.length || 0})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({pendingCount})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({approvedCount})</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="space-y-4">
          {testimonials?.length ? testimonials.map(t => <TestimonialCard key={t.id} testimonial={t} />) : <Card><CardContent className="py-12 text-center text-gray-500">No testimonials yet</CardContent></Card>}
        </TabsContent>
        <TabsContent value="pending" className="space-y-4">
          {testimonials?.filter(t => t.status === 'pending').map(t => <TestimonialCard key={t.id} testimonial={t} />)}
        </TabsContent>
        <TabsContent value="approved" className="space-y-4">
          {testimonials?.filter(t => t.status === 'approved').map(t => <TestimonialCard key={t.id} testimonial={t} />)}
        </TabsContent>
      </Tabs>
    </div>
  )
}
```

---

## Step 6.2: Create Testimonial Actions Component

Create `src/components/dashboard/testimonial-actions.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Check, X, Star, Trash2, Loader2 } from 'lucide-react'
import type { Testimonial } from '@/types/database'

export function TestimonialActions({ testimonial }: { testimonial: Testimonial }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const updateStatus = async (status: string) => {
    setLoading(true)
    await supabase.from('testimonials').update({ status }).eq('id', testimonial.id)
    router.refresh()
    setLoading(false)
  }

  const toggleFeatured = async () => {
    setLoading(true)
    await supabase.from('testimonials').update({ is_featured: !testimonial.is_featured }).eq('id', testimonial.id)
    router.refresh()
    setLoading(false)
  }

  const deleteTestimonial = async () => {
    if (!confirm('Delete this testimonial?')) return
    setLoading(true)
    await supabase.from('testimonials').delete().eq('id', testimonial.id)
    router.refresh()
    setLoading(false)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {testimonial.status !== 'approved' && <DropdownMenuItem onClick={() => updateStatus('approved')}><Check className="h-4 w-4 mr-2 text-green-600" />Approve</DropdownMenuItem>}
        {testimonial.status !== 'rejected' && <DropdownMenuItem onClick={() => updateStatus('rejected')}><X className="h-4 w-4 mr-2 text-red-600" />Reject</DropdownMenuItem>}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={toggleFeatured}><Star className={`h-4 w-4 mr-2 ${testimonial.is_featured ? 'fill-yellow-400 text-yellow-400' : ''}`} />{testimonial.is_featured ? 'Remove Featured' : 'Mark Featured'}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={deleteTestimonial} className="text-red-600"><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
```

---

# PHASE 7: EMBEDDABLE WIDGETS
**Estimated time: 90-120 minutes**

## Step 7.1: Create Widgets List Page

Create `src/app/dashboard/widgets/page.tsx`:

```tsx
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, Code, Eye, LayoutGrid } from 'lucide-react'

export default async function WidgetsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: workspace } = await supabase.from('workspaces').select('*').eq('owner_id', user?.id).single()
  if (!workspace) return null

  const { data: widgets } = await supabase.from('widgets').select('*').eq('workspace_id', workspace.id).order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Widgets</h2>
          <p className="text-gray-600">Create embeddable widgets</p>
        </div>
        <Link href="/dashboard/widgets/new"><Button><Plus className="h-4 w-4 mr-2" />Create Widget</Button></Link>
      </div>
      {widgets?.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {widgets.map(widget => (
            <Card key={widget.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 rounded-lg"><LayoutGrid className="h-5 w-5 text-indigo-600" /></div>
                    <div><CardTitle className="text-lg">{widget.name}</CardTitle><CardDescription>{widget.type}</CardDescription></div>
                  </div>
                  <Badge variant={widget.is_active ? 'default' : 'secondary'}>{widget.is_active ? 'Active' : 'Inactive'}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Link href={`/dashboard/widgets/${widget.id}`} className="flex-1"><Button variant="outline" className="w-full" size="sm"><Eye className="h-4 w-4 mr-1" />Edit</Button></Link>
                  <Link href={`/dashboard/widgets/${widget.id}/embed`} className="flex-1"><Button variant="outline" className="w-full" size="sm"><Code className="h-4 w-4 mr-1" />Embed</Button></Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="py-12 text-center"><Code className="h-8 w-8 text-gray-400 mx-auto mb-4" /><p className="text-gray-500 mb-4">No widgets yet</p><Link href="/dashboard/widgets/new"><Button><Plus className="h-4 w-4 mr-2" />Create Widget</Button></Link></CardContent></Card>
      )}
    </div>
  )
}
```

---

## Step 7.2: Create New Widget Page

Create `src/app/dashboard/widgets/new/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Loader2, ArrowLeft, LayoutGrid, Rows3, Grid3X3 } from 'lucide-react'

const widgetTypes = [
  { id: 'wall', name: 'Wall of Love', icon: LayoutGrid },
  { id: 'carousel', name: 'Carousel', icon: Rows3 },
  { id: 'grid', name: 'Grid', icon: Grid3X3 },
]

export default function NewWidgetPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const [formData, setFormData] = useState({
    name: '', type: 'wall', showRating: true, showAvatar: true, showCompany: true, maxItems: 10, onlyFeatured: false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const { data: workspace } = await supabase.from('workspaces').select('id').eq('owner_id', user?.id).single()
      if (!workspace) throw new Error('No workspace')

      await supabase.from('widgets').insert({
        workspace_id: workspace.id, name: formData.name, type: formData.type as any,
        config: { showRating: formData.showRating, showAvatar: formData.showAvatar, showCompany: formData.showCompany, maxItems: formData.maxItems },
        only_featured: formData.onlyFeatured, is_active: true,
      })
      router.push('/dashboard/widgets')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Failed to create widget')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/widgets"><Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4 mr-2" />Back</Button></Link>
        <div><h2 className="text-2xl font-bold text-gray-900">Create Widget</h2></div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && <div className="p-4 bg-red-50 text-red-600 rounded-lg">{error}</div>}
        <Card><CardHeader><CardTitle>Widget Name</CardTitle></CardHeader><CardContent><Input placeholder="Homepage Testimonials" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required /></CardContent></Card>
        <Card>
          <CardHeader><CardTitle>Widget Type</CardTitle><CardDescription>Choose display style</CardDescription></CardHeader>
          <CardContent>
            <RadioGroup value={formData.type} onValueChange={v => setFormData({...formData, type: v})} className="grid grid-cols-3 gap-4">
              {widgetTypes.map(t => (
                <div key={t.id}><RadioGroupItem value={t.id} id={t.id} className="peer sr-only" />
                  <Label htmlFor={t.id} className="flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer peer-data-[state=checked]:border-indigo-500 peer-data-[state=checked]:bg-indigo-50 hover:bg-gray-50">
                    <t.icon className="h-8 w-8 text-gray-500 mb-2" /><span className="font-medium text-sm">{t.name}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Display Options</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between"><Label>Show Rating</Label><Switch checked={formData.showRating} onCheckedChange={c => setFormData({...formData, showRating: c})} /></div>
            <div className="flex items-center justify-between"><Label>Show Avatar</Label><Switch checked={formData.showAvatar} onCheckedChange={c => setFormData({...formData, showAvatar: c})} /></div>
            <div className="flex items-center justify-between"><Label>Show Company</Label><Switch checked={formData.showCompany} onCheckedChange={c => setFormData({...formData, showCompany: c})} /></div>
            <div className="flex items-center justify-between"><Label>Only Featured</Label><Switch checked={formData.onlyFeatured} onCheckedChange={c => setFormData({...formData, onlyFeatured: c})} /></div>
            <div className="space-y-2"><Label>Max Items</Label><Input type="number" min={1} max={50} value={formData.maxItems} onChange={e => setFormData({...formData, maxItems: parseInt(e.target.value) || 10})} className="w-24" /></div>
          </CardContent>
        </Card>
        <div className="flex justify-end gap-4">
          <Link href="/dashboard/widgets"><Button variant="outline" type="button">Cancel</Button></Link>
          <Button type="submit" disabled={loading || !formData.name.trim()}>{loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Create Widget</Button>
        </div>
      </form>
    </div>
  )
}
```

---

## Step 7.3: Create Widget Embed Code Page

Create `src/app/dashboard/widgets/[widgetId]/embed/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { CopyButton } from '@/components/ui/copy-button'

export default async function WidgetEmbedPage({ params }: { params: Promise<{ widgetId: string }> }) {
  const { widgetId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: workspace } = await supabase.from('workspaces').select('*').eq('owner_id', user?.id).single()
  if (!workspace) notFound()

  const { data: widget } = await supabase.from('widgets').select('*').eq('id', widgetId).eq('workspace_id', workspace.id).single()
  if (!widget) notFound()

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const iframeCode = `<iframe src="${appUrl}/embed/${widgetId}" width="100%" height="600" frameborder="0" style="border: none;"></iframe>`

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/widgets"><Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4 mr-2" />Back</Button></Link>
        <div><h2 className="text-2xl font-bold text-gray-900">Embed {widget.name}</h2></div>
      </div>
      <Card>
        <CardHeader><CardTitle>Embed Code</CardTitle><CardDescription>Copy and paste into your website</CardDescription></CardHeader>
        <CardContent><div className="relative"><pre className="p-4 bg-gray-900 text-gray-100 rounded-lg overflow-x-auto text-sm">{iframeCode}</pre><CopyButton text={iframeCode} className="absolute top-3 right-3" /></div></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Direct Link</CardTitle></CardHeader>
        <CardContent><div className="flex items-center gap-2"><code className="flex-1 p-3 bg-gray-100 rounded-lg text-sm truncate">{appUrl}/embed/{widgetId}</code><CopyButton text={`${appUrl}/embed/${widgetId}`} /><a href={`${appUrl}/embed/${widgetId}`} target="_blank"><Button variant="outline" size="sm"><ExternalLink className="h-4 w-4" /></Button></a></div></CardContent>
      </Card>
      <Card><CardHeader><CardTitle>Preview</CardTitle></CardHeader><CardContent className="p-0"><div className="border-t"><iframe src={`${appUrl}/embed/${widgetId}`} width="100%" height="500" frameBorder="0" className="rounded-b-lg" /></div></CardContent></Card>
    </div>
  )
}
```

---

## Step 7.4: Create Copy Button Component

Create `src/components/ui/copy-button.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <Button variant="secondary" size="sm" onClick={handleCopy} className={cn('min-w-[80px]', className)}>
      {copied ? <><Check className="h-4 w-4 mr-1" />Copied!</> : <><Copy className="h-4 w-4 mr-1" />Copy</>}
    </Button>
  )
}
```

---

## Step 7.5: Create Widget Embed Page (Public)

Create `src/app/embed/[widgetId]/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { WallWidget } from '@/components/widgets/wall-widget'
import { CarouselWidget } from '@/components/widgets/carousel-widget'
import { GridWidget } from '@/components/widgets/grid-widget'

export default async function EmbedPage({ params }: { params: Promise<{ widgetId: string }> }) {
  const { widgetId } = await params
  const supabase = await createClient()

  const { data: widget } = await supabase.from('widgets').select('*').eq('id', widgetId).eq('is_active', true).single()
  if (!widget) notFound()

  let query = supabase.from('testimonials').select('*').eq('workspace_id', widget.workspace_id).eq('status', 'approved').order('created_at', { ascending: false })
  if (widget.only_featured) query = query.eq('is_featured', true)
  if (widget.only_video) query = query.eq('type', 'video')
  const config = widget.config as any
  if (config?.maxItems) query = query.limit(config.maxItems)

  const { data: testimonials } = await query
  if (!testimonials?.length) return <div className="min-h-[200px] flex items-center justify-center text-gray-500">No testimonials</div>

  const WidgetComponent = { wall: WallWidget, carousel: CarouselWidget, grid: GridWidget }[widget.type] || WallWidget
  return <div className="p-4 bg-white min-h-screen"><WidgetComponent testimonials={testimonials} config={config} /></div>
}
```

---

## Step 7.6: Create Widget Components

Create `src/components/widgets/wall-widget.tsx`:

```tsx
import { Star, Quote } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Testimonial } from '@/types/database'

export function WallWidget({ testimonials, config }: { testimonials: Testimonial[]; config: any }) {
  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
      {testimonials.map(t => (
        <div key={t.id} className="break-inside-avoid bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <Quote className="h-6 w-6 text-indigo-200 mb-3" />
          {config?.showRating && t.rating && (
            <div className="flex gap-0.5 mb-3">{[1,2,3,4,5].map(s => <Star key={s} className={`h-4 w-4 ${s <= t.rating! ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />)}</div>
          )}
          {t.type === 'video' && t.video_url ? <video src={t.video_url} className="w-full rounded-lg mb-4" controls preload="metadata" /> : <p className="text-gray-700 mb-4">{t.content}</p>}
          <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
            {config?.showAvatar && <Avatar className="h-10 w-10"><AvatarImage src={t.customer_avatar_url || undefined} /><AvatarFallback className="bg-indigo-100 text-indigo-700">{t.customer_name.charAt(0).toUpperCase()}</AvatarFallback></Avatar>}
            <div><p className="font-medium text-gray-900 text-sm">{t.customer_name}</p>{config?.showCompany && (t.customer_title || t.customer_company) && <p className="text-xs text-gray-500">{t.customer_title}{t.customer_title && t.customer_company && ' at '}{t.customer_company}</p>}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
```

Create `src/components/widgets/carousel-widget.tsx`:

```tsx
'use client'
import { useState } from 'react'
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import type { Testimonial } from '@/types/database'

export function CarouselWidget({ testimonials, config }: { testimonials: Testimonial[]; config: any }) {
  const [idx, setIdx] = useState(0)
  const t = testimonials[idx]
  return (
    <div className="relative max-w-2xl mx-auto">
      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
        <Quote className="h-10 w-10 text-indigo-200 mb-4 mx-auto" />
        {config?.showRating && t.rating && <div className="flex gap-1 justify-center mb-4">{[1,2,3,4,5].map(s => <Star key={s} className={`h-5 w-5 ${s <= t.rating! ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />)}</div>}
        <p className="text-gray-700 text-center text-lg mb-6 italic">"{t.content}"</p>
        <div className="flex flex-col items-center">
          {config?.showAvatar && <Avatar className="h-14 w-14 mb-3"><AvatarImage src={t.customer_avatar_url || undefined} /><AvatarFallback className="bg-indigo-100 text-indigo-700 text-lg">{t.customer_name.charAt(0).toUpperCase()}</AvatarFallback></Avatar>}
          <p className="font-semibold text-gray-900">{t.customer_name}</p>
          {config?.showCompany && (t.customer_title || t.customer_company) && <p className="text-sm text-gray-500">{t.customer_title}{t.customer_title && t.customer_company && ' at '}{t.customer_company}</p>}
        </div>
      </div>
      {testimonials.length > 1 && (
        <>
          <Button variant="outline" size="icon" className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 rounded-full shadow-lg bg-white" onClick={() => setIdx((idx - 1 + testimonials.length) % testimonials.length)}><ChevronLeft className="h-5 w-5" /></Button>
          <Button variant="outline" size="icon" className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 rounded-full shadow-lg bg-white" onClick={() => setIdx((idx + 1) % testimonials.length)}><ChevronRight className="h-5 w-5" /></Button>
          <div className="flex justify-center gap-2 mt-4">{testimonials.map((_, i) => <button key={i} onClick={() => setIdx(i)} className={`w-2 h-2 rounded-full ${i === idx ? 'bg-indigo-600' : 'bg-gray-300'}`} />)}</div>
        </>
      )}
    </div>
  )
}
```

Create `src/components/widgets/grid-widget.tsx`:

```tsx
import { Star, Quote } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Testimonial } from '@/types/database'

export function GridWidget({ testimonials, config }: { testimonials: Testimonial[]; config: any }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {testimonials.map(t => (
        <div key={t.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex flex-col">
          <Quote className="h-6 w-6 text-indigo-200 mb-3" />
          {config?.showRating && t.rating && <div className="flex gap-0.5 mb-3">{[1,2,3,4,5].map(s => <Star key={s} className={`h-4 w-4 ${s <= t.rating! ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />)}</div>}
          <p className="text-gray-700 mb-4 line-clamp-4 flex-grow">{t.content}</p>
          <div className="flex items-center gap-3 pt-3 border-t border-gray-100 mt-auto">
            {config?.showAvatar && <Avatar className="h-10 w-10"><AvatarImage src={t.customer_avatar_url || undefined} /><AvatarFallback className="bg-indigo-100 text-indigo-700">{t.customer_name.charAt(0).toUpperCase()}</AvatarFallback></Avatar>}
            <div><p className="font-medium text-gray-900 text-sm">{t.customer_name}</p>{config?.showCompany && t.customer_title && <p className="text-xs text-gray-500">{t.customer_title}</p>}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
```

---

# PHASE 8: LANDING PAGE
**Estimated time: 30 minutes**

Replace `src/app/page.tsx` with a marketing landing page with hero, features, and CTA sections. Include navigation with login/signup links.

---

# PHASE 9: WIDGET API
**Estimated time: 15 minutes**

Create `src/app/api/widgets/[widgetId]/route.ts` with CORS headers for external embedding.

---

# PHASE 10: TESTING & DEPLOYMENT
**Estimated time: 30-45 minutes**

1. Install dependencies: `npm install date-fns`
2. Test all flows: auth, forms, testimonials, widgets
3. Build: `npm run build`
4. Deploy to Vercel with environment variables

---

# SUMMARY

| Phase | Description | Time |
|-------|-------------|------|
| 5 | Public Collection Form | 60-90 min |
| 6 | Testimonial Management | 45-60 min |
| 7 | Embeddable Widgets | 90-120 min |
| 8 | Landing Page | 30 min |
| 9 | Widget API | 15 min |
| 10 | Testing & Deployment | 30-45 min |

**Total: 4.5-6 hours**

---

*End of PRD Part 2*
