import Link from 'next/link'
import { MessageSquareQuote } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  showText?: boolean
}

export function Logo({ className, showText = true }: LogoProps) {
  return (
    <Link href="/dashboard" className={cn("flex items-center gap-2", className)}>
      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-primary-foreground">
        <MessageSquareQuote className="w-5 h-5" />
      </div>
      {showText && (
        <span className="font-bold text-lg">TestimonialHub</span>
      )}
    </Link>
  )
}
