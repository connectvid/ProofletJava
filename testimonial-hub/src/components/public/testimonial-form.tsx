'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { VideoRecorder } from '@/components/public/video-recorder'
import type { CollectionForm, Workspace } from '@/types/database'
import { Video, MessageSquare, Star, ChevronRight, ChevronLeft, CheckCircle, Loader2 } from 'lucide-react'

type FormStep = 'welcome' | 'type-select' | 'video' | 'text' | 'details' | 'submitted'
type TestimonialType = 'video' | 'text'

interface TestimonialFormProps {
  form: CollectionForm
  workspace: Workspace
}

export function TestimonialForm({ form, workspace }: TestimonialFormProps) {
  const [step, setStep] = useState<FormStep>('welcome')
  const [testimonialType, setTestimonialType] = useState<TestimonialType | null>(null)
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null)
  const [textContent, setTextContent] = useState('')
  const [rating, setRating] = useState<number>(0)
  const [hoveredRating, setHoveredRating] = useState<number>(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Customer details
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerTitle, setCustomerTitle] = useState('')
  const [customerCompany, setCustomerCompany] = useState('')

  const supabase = createClient()

  // Get primary color for styling
  const primaryColor = form.custom_branding && form.primary_color
    ? form.primary_color
    : workspace.primary_color || '#6366f1'

  // Handle video recording complete
  const handleVideoRecordingComplete = (blob: Blob) => {
    setVideoBlob(blob)
  }

  // Navigate to next step
  const goToNext = () => {
    if (step === 'welcome') {
      setStep('type-select')
    } else if (step === 'type-select' && testimonialType) {
      setStep(testimonialType)
    } else if (step === 'video' && videoBlob) {
      setStep('details')
    } else if (step === 'text' && textContent.trim()) {
      setStep('details')
    }
  }

  // Navigate to previous step
  const goBack = () => {
    if (step === 'type-select') {
      setStep('welcome')
    } else if (step === 'video' || step === 'text') {
      setStep('type-select')
    } else if (step === 'details') {
      setStep(testimonialType || 'type-select')
    }
  }

  // Select testimonial type
  const selectType = (type: TestimonialType) => {
    setTestimonialType(type)
  }

  // Submit testimonial
  const handleSubmit = async () => {
    if (!customerName.trim()) {
      setError('Please enter your name')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      let videoUrl: string | null = null

      // Upload video if present
      if (testimonialType === 'video' && videoBlob) {
        const fileName = `${workspace.id}/${form.id}/${Date.now()}-${crypto.randomUUID()}.webm`

        const { error: uploadError } = await supabase.storage
          .from('videos')
          .upload(fileName, videoBlob, {
            contentType: 'video/webm',
            cacheControl: '3600'
          })

        if (uploadError) {
          throw new Error(`Failed to upload video: ${uploadError.message}`)
        }

        const { data: { publicUrl } } = supabase.storage
          .from('videos')
          .getPublicUrl(fileName)

        videoUrl = publicUrl
      }

      // Insert testimonial
      const { error: insertError } = await supabase
        .from('testimonials')
        .insert({
          workspace_id: workspace.id,
          form_id: form.id,
          type: testimonialType,
          status: 'pending',
          customer_name: customerName.trim(),
          customer_email: customerEmail.trim() || null,
          customer_title: customerTitle.trim() || null,
          customer_company: customerCompany.trim() || null,
          content: testimonialType === 'text' ? textContent.trim() : null,
          video_url: videoUrl,
          rating: form.collect_rating && rating > 0 ? rating : null,
          source: 'form',
          tags: [],
          is_featured: false,
          views_count: 0
        })

      if (insertError) {
        throw new Error(`Failed to submit testimonial: ${insertError.message}`)
      }

      setStep('submitted')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Star rating component
  const StarRating = () => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => setRating(star)}
          onMouseEnter={() => setHoveredRating(star)}
          onMouseLeave={() => setHoveredRating(0)}
          className="p-1 transition-transform hover:scale-110"
        >
          <Star
            className={`w-8 h-8 transition-colors ${
              star <= (hoveredRating || rating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        </button>
      ))}
    </div>
  )

  // Render welcome step
  const renderWelcome = () => (
    <Card>
      <CardHeader className="text-center">
        {(form.custom_branding && form.logo_url) || workspace.logo_url ? (
          <div className="flex justify-center mb-4">
            <img
              src={form.custom_branding && form.logo_url ? form.logo_url : workspace.logo_url!}
              alt={workspace.name}
              className="h-12 object-contain"
            />
          </div>
        ) : null}
        <CardTitle className="text-2xl">{form.welcome_title}</CardTitle>
        <CardDescription className="text-base mt-2">
          {form.welcome_message}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center">
        <Button
          onClick={goToNext}
          size="lg"
          style={{ backgroundColor: primaryColor }}
          className="gap-2"
        >
          Get Started
          <ChevronRight className="w-4 h-4" />
        </Button>
      </CardContent>
    </Card>
  )

  // Render type selection step
  const renderTypeSelect = () => (
    <Card>
      <CardHeader>
        <CardTitle>How would you like to share your experience?</CardTitle>
        <CardDescription>Choose the format that works best for you</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4">
          {form.collect_video && (
            <button
              onClick={() => selectType('video')}
              className={`flex items-center gap-4 p-4 border-2 rounded-lg transition-all text-left ${
                testimonialType === 'video'
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              style={testimonialType === 'video' ? { borderColor: primaryColor } : undefined}
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${primaryColor}20` }}
              >
                <Video className="w-6 h-6" style={{ color: primaryColor }} />
              </div>
              <div>
                <p className="font-medium">Record a Video</p>
                <p className="text-sm text-gray-500">
                  Share your story face-to-face (up to {form.max_video_duration} seconds)
                </p>
              </div>
            </button>
          )}

          {form.collect_text && (
            <button
              onClick={() => selectType('text')}
              className={`flex items-center gap-4 p-4 border-2 rounded-lg transition-all text-left ${
                testimonialType === 'text'
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              style={testimonialType === 'text' ? { borderColor: primaryColor } : undefined}
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${primaryColor}20` }}
              >
                <MessageSquare className="w-6 h-6" style={{ color: primaryColor }} />
              </div>
              <div>
                <p className="font-medium">Write a Review</p>
                <p className="text-sm text-gray-500">
                  Share your thoughts in writing
                </p>
              </div>
            </button>
          )}
        </div>

        <div className="flex items-center justify-between pt-4">
          <Button variant="ghost" onClick={goBack}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button
            onClick={goToNext}
            disabled={!testimonialType}
            style={{ backgroundColor: primaryColor }}
          >
            Continue
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )

  // Render video recording step
  const renderVideo = () => (
    <Card>
      <CardHeader>
        <CardTitle>Record Your Testimonial</CardTitle>
        <CardDescription>
          {form.questions && form.questions.length > 0
            ? form.questions[0].text
            : 'Share your experience with us'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <VideoRecorder
          maxDuration={form.max_video_duration}
          onRecordingComplete={handleVideoRecordingComplete}
        />

        {form.collect_rating && (
          <div className="pt-4">
            <Label className="mb-2 block">How would you rate your experience?</Label>
            <StarRating />
          </div>
        )}

        <div className="flex items-center justify-between pt-4">
          <Button variant="ghost" onClick={goBack}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button
            onClick={goToNext}
            disabled={!videoBlob}
            style={{ backgroundColor: primaryColor }}
          >
            Continue
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )

  // Render text input step
  const renderText = () => (
    <Card>
      <CardHeader>
        <CardTitle>Write Your Testimonial</CardTitle>
        <CardDescription>
          {form.questions && form.questions.length > 0
            ? form.questions[0].text
            : 'Share your experience with us'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            placeholder="Tell us about your experience..."
            rows={6}
            className="resize-none"
          />
          <p className="text-xs text-gray-500 mt-1">
            {textContent.length} characters
          </p>
        </div>

        {form.collect_rating && (
          <div className="pt-2">
            <Label className="mb-2 block">How would you rate your experience?</Label>
            <StarRating />
          </div>
        )}

        <div className="flex items-center justify-between pt-4">
          <Button variant="ghost" onClick={goBack}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button
            onClick={goToNext}
            disabled={!textContent.trim()}
            style={{ backgroundColor: primaryColor }}
          >
            Continue
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )

  // Render details step
  const renderDetails = () => (
    <Card>
      <CardHeader>
        <CardTitle>Almost Done!</CardTitle>
        <CardDescription>
          Tell us a bit about yourself
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="John Doe"
              required
            />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="john@example.com"
            />
          </div>

          <div>
            <Label htmlFor="title">Job Title</Label>
            <Input
              id="title"
              value={customerTitle}
              onChange={(e) => setCustomerTitle(e.target.value)}
              placeholder="CEO"
            />
          </div>

          <div>
            <Label htmlFor="company">Company</Label>
            <Input
              id="company"
              value={customerCompany}
              onChange={(e) => setCustomerCompany(e.target.value)}
              placeholder="Acme Inc."
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-4">
          <Button variant="ghost" onClick={goBack} disabled={isSubmitting}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !customerName.trim()}
            style={{ backgroundColor: primaryColor }}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                Submit
                <ChevronRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )

  // Render submitted step
  const renderSubmitted = () => (
    <Card>
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${primaryColor}20` }}
          >
            <CheckCircle className="w-8 h-8" style={{ color: primaryColor }} />
          </div>
        </div>
        <CardTitle className="text-2xl">{form.thank_you_title}</CardTitle>
        <CardDescription className="text-base mt-2">
          {form.thank_you_message}
        </CardDescription>
      </CardHeader>
    </Card>
  )

  // Render current step
  const renderStep = () => {
    switch (step) {
      case 'welcome':
        return renderWelcome()
      case 'type-select':
        return renderTypeSelect()
      case 'video':
        return renderVideo()
      case 'text':
        return renderText()
      case 'details':
        return renderDetails()
      case 'submitted':
        return renderSubmitted()
      default:
        return renderWelcome()
    }
  }

  // Step indicator
  const getStepNumber = () => {
    switch (step) {
      case 'welcome':
        return 1
      case 'type-select':
        return 2
      case 'video':
      case 'text':
        return 3
      case 'details':
        return 4
      case 'submitted':
        return 5
      default:
        return 1
    }
  }

  const totalSteps = 4

  return (
    <div className="space-y-6">
      {/* Progress indicator (hide on submitted) */}
      {step !== 'submitted' && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: totalSteps }).map((_, index) => (
            <div
              key={index}
              className={`h-2 rounded-full transition-all ${
                index < getStepNumber() ? 'w-8' : 'w-2'
              }`}
              style={{
                backgroundColor: index < getStepNumber() ? primaryColor : '#e5e7eb'
              }}
            />
          ))}
        </div>
      )}

      {/* Current step */}
      {renderStep()}

      {/* Footer */}
      <p className="text-center text-xs text-gray-400">
        Powered by TestimonialHub
      </p>
    </div>
  )
}
