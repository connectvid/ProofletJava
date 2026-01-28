'use client'

import * as React from 'react'
import { Star, ChevronLeft, ChevronRight } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { cn, getInitials } from '@/lib/utils'
import type { Testimonial, Widget } from '@/types/database'

interface CarouselWidgetProps {
  testimonials: Testimonial[]
  widget: Widget
  className?: string
}

export function CarouselWidget({ testimonials, widget, className }: CarouselWidgetProps) {
  const [currentIndex, setCurrentIndex] = React.useState(0)

  const {
    show_ratings,
    show_avatars,
    show_company,
    primary_color,
    background_color,
    border_radius,
    theme,
    config,
  } = widget

  const isDark = theme === 'dark'
  const autoplay = config?.autoplay ?? false
  const autoplaySpeed = config?.autoplay_speed ?? 5000
  const showNavigation = config?.show_navigation ?? true

  // Autoplay functionality
  React.useEffect(() => {
    if (!autoplay || testimonials.length <= 1) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length)
    }, autoplaySpeed)

    return () => clearInterval(interval)
  }, [autoplay, autoplaySpeed, testimonials.length])

  const goToPrev = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? testimonials.length - 1 : prev - 1
    )
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  if (testimonials.length === 0) {
    return (
      <div
        className={cn(
          'p-8 text-center',
          isDark ? 'bg-gray-900 text-gray-400' : 'bg-white text-gray-500',
          className
        )}
        style={{ backgroundColor: background_color }}
      >
        No testimonials to display.
      </div>
    )
  }

  const currentTestimonial = testimonials[currentIndex]

  return (
    <div
      className={cn(
        'relative p-8',
        isDark ? 'bg-gray-900 text-white' : 'bg-white text-gray-900',
        className
      )}
      style={{ backgroundColor: background_color }}
    >
      {/* Main Content */}
      <div
        className={cn(
          'max-w-2xl mx-auto p-8 border shadow-sm',
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        )}
        style={{ borderRadius: `${border_radius}px` }}
      >
        {/* Rating */}
        {show_ratings && currentTestimonial.rating && (
          <div className="flex justify-center gap-1 mb-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  'h-5 w-5',
                  i < currentTestimonial.rating!
                    ? 'fill-yellow-400 text-yellow-400'
                    : isDark
                    ? 'text-gray-600'
                    : 'text-gray-300'
                )}
              />
            ))}
          </div>
        )}

        {/* Content */}
        {currentTestimonial.content && (
          <blockquote
            className={cn(
              'text-lg text-center leading-relaxed mb-6',
              isDark ? 'text-gray-300' : 'text-gray-600'
            )}
          >
            &ldquo;{currentTestimonial.content}&rdquo;
          </blockquote>
        )}

        {/* Customer Info */}
        <div className="flex flex-col items-center gap-3">
          {show_avatars && (
            <Avatar size="lg">
              <AvatarImage
                src={currentTestimonial.customer_avatar_url || undefined}
                alt={currentTestimonial.customer_name}
              />
              <AvatarFallback
                className={isDark ? 'bg-gray-700 text-gray-300' : ''}
              >
                {getInitials(currentTestimonial.customer_name)}
              </AvatarFallback>
            </Avatar>
          )}
          <div className="text-center">
            <p
              className="font-semibold"
              style={{ color: primary_color }}
            >
              {currentTestimonial.customer_name}
            </p>
            {show_company && (currentTestimonial.customer_title || currentTestimonial.customer_company) && (
              <p
                className={cn(
                  'text-sm',
                  isDark ? 'text-gray-400' : 'text-gray-500'
                )}
              >
                {currentTestimonial.customer_title}
                {currentTestimonial.customer_title && currentTestimonial.customer_company && ' at '}
                {currentTestimonial.customer_company}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      {showNavigation && testimonials.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              'absolute left-2 top-1/2 -translate-y-1/2',
              isDark
                ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            )}
            onClick={goToPrev}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              'absolute right-2 top-1/2 -translate-y-1/2',
              isDark
                ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            )}
            onClick={goToNext}
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        </>
      )}

      {/* Dots Navigation */}
      {testimonials.length > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn(
                'w-2 h-2 rounded-full transition-all',
                index === currentIndex
                  ? 'w-6'
                  : isDark
                  ? 'bg-gray-600 hover:bg-gray-500'
                  : 'bg-gray-300 hover:bg-gray-400'
              )}
              style={{
                backgroundColor: index === currentIndex ? primary_color : undefined,
              }}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
