'use client'

import * as React from 'react'
import { Star } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn, getInitials } from '@/lib/utils'
import type { Testimonial, Widget } from '@/types/database'

interface GridWidgetProps {
  testimonials: Testimonial[]
  widget: Widget
  className?: string
}

export function GridWidget({ testimonials, widget, className }: GridWidgetProps) {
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
  const columns = config?.columns ?? 3

  // Generate grid columns class based on config
  const getGridClass = () => {
    switch (columns) {
      case 1:
        return 'grid-cols-1'
      case 2:
        return 'grid-cols-1 md:grid-cols-2'
      case 4:
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      case 3:
      default:
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
    }
  }

  return (
    <div
      className={cn(
        'p-4',
        isDark ? 'bg-gray-900 text-white' : 'bg-white text-gray-900',
        className
      )}
      style={{ backgroundColor: background_color }}
    >
      <div className={cn('grid gap-4', getGridClass())}>
        {testimonials.map((testimonial) => (
          <div
            key={testimonial.id}
            className={cn(
              'p-6 border shadow-sm flex flex-col h-full',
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
                  'text-sm leading-relaxed flex-1 mb-4',
                  isDark ? 'text-gray-300' : 'text-gray-600'
                )}
              >
                &ldquo;{testimonial.content}&rdquo;
              </p>
            )}

            {/* Customer Info */}
            <div className="flex items-center gap-3 mt-auto pt-4 border-t border-inherit">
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
              <div className="min-w-0">
                <p
                  className="font-medium text-sm truncate"
                  style={{ color: primary_color }}
                >
                  {testimonial.customer_name}
                </p>
                {show_company && (testimonial.customer_title || testimonial.customer_company) && (
                  <p
                    className={cn(
                      'text-xs truncate',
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
