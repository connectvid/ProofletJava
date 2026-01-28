'use client'

import * as React from 'react'
import { Star } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn, getInitials } from '@/lib/utils'
import type { Testimonial, Widget } from '@/types/database'

interface WallWidgetProps {
  testimonials: Testimonial[]
  widget: Widget
  className?: string
}

export function WallWidget({ testimonials, widget, className }: WallWidgetProps) {
  const {
    show_ratings,
    show_avatars,
    show_company,
    primary_color,
    background_color,
    border_radius,
    theme,
  } = widget

  const isDark = theme === 'dark'

  return (
    <div
      className={cn(
        'p-4',
        isDark ? 'bg-gray-900 text-white' : 'bg-white text-gray-900',
        className
      )}
      style={{ backgroundColor: background_color }}
    >
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
        {testimonials.map((testimonial) => (
          <div
            key={testimonial.id}
            className={cn(
              'break-inside-avoid p-6 border shadow-sm',
              isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            )}
            style={{ borderRadius: `${border_radius}px` }}
          >
            {/* Rating */}
            {show_ratings && testimonial.rating && (
              <div className="flex gap-1 mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      'h-4 w-4',
                      i < testimonial.rating!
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
            {testimonial.content && (
              <p
                className={cn(
                  'text-sm leading-relaxed mb-4',
                  isDark ? 'text-gray-300' : 'text-gray-600'
                )}
              >
                &ldquo;{testimonial.content}&rdquo;
              </p>
            )}

            {/* Customer Info */}
            <div className="flex items-center gap-3">
              {show_avatars && (
                <Avatar>
                  <AvatarImage
                    src={testimonial.customer_avatar_url || undefined}
                    alt={testimonial.customer_name}
                  />
                  <AvatarFallback
                    className={isDark ? 'bg-gray-700 text-gray-300' : ''}
                  >
                    {getInitials(testimonial.customer_name)}
                  </AvatarFallback>
                </Avatar>
              )}
              <div>
                <p
                  className="font-medium text-sm"
                  style={{ color: primary_color }}
                >
                  {testimonial.customer_name}
                </p>
                {show_company && (testimonial.customer_title || testimonial.customer_company) && (
                  <p
                    className={cn(
                      'text-xs',
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    )}
                  >
                    {testimonial.customer_title}
                    {testimonial.customer_title && testimonial.customer_company && ' at '}
                    {testimonial.customer_company}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {testimonials.length === 0 && (
        <div
          className={cn(
            'text-center py-12',
            isDark ? 'text-gray-400' : 'text-gray-500'
          )}
        >
          No testimonials to display.
        </div>
      )}
    </div>
  )
}
