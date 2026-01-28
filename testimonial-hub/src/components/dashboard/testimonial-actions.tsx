'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Star,
  Trash2,
  Loader2,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Testimonial } from '@/types/database'

interface TestimonialActionsProps {
  testimonial: Testimonial
}

export function TestimonialActions({ testimonial }: TestimonialActionsProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [loadingAction, setLoadingAction] = useState<string | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const supabase = createClient()

  const handleApprove = async () => {
    setIsLoading(true)
    setLoadingAction('approve')

    try {
      const { error } = await supabase
        .from('testimonials')
        .update({
          status: 'approved',
          approved_at: new Date().toISOString(),
        })
        .eq('id', testimonial.id)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error('Error approving testimonial:', error)
    } finally {
      setIsLoading(false)
      setLoadingAction(null)
    }
  }

  const handleReject = async () => {
    setIsLoading(true)
    setLoadingAction('reject')

    try {
      const { error } = await supabase
        .from('testimonials')
        .update({
          status: 'rejected',
          approved_at: null,
        })
        .eq('id', testimonial.id)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error('Error rejecting testimonial:', error)
    } finally {
      setIsLoading(false)
      setLoadingAction(null)
    }
  }

  const handleToggleFeatured = async () => {
    setIsLoading(true)
    setLoadingAction('feature')

    try {
      const { error } = await supabase
        .from('testimonials')
        .update({
          is_featured: !testimonial.is_featured,
        })
        .eq('id', testimonial.id)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error('Error toggling featured status:', error)
    } finally {
      setIsLoading(false)
      setLoadingAction(null)
    }
  }

  const handleDelete = async () => {
    setIsLoading(true)
    setLoadingAction('delete')

    try {
      const { error } = await supabase
        .from('testimonials')
        .delete()
        .eq('id', testimonial.id)

      if (error) throw error

      setShowDeleteDialog(false)
      router.refresh()
    } catch (error) {
      console.error('Error deleting testimonial:', error)
    } finally {
      setIsLoading(false)
      setLoadingAction(null)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MoreHorizontal className="h-4 w-4" />
            )}
            <span className="sr-only">Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {testimonial.status !== 'approved' && (
            <DropdownMenuItem
              onClick={handleApprove}
              disabled={isLoading}
              className="text-green-600 focus:text-green-600"
            >
              {loadingAction === 'approve' ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle className="mr-2 h-4 w-4" />
              )}
              Approve
            </DropdownMenuItem>
          )}

          {testimonial.status !== 'rejected' && (
            <DropdownMenuItem
              onClick={handleReject}
              disabled={isLoading}
              className="text-orange-600 focus:text-orange-600"
            >
              {loadingAction === 'reject' ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <XCircle className="mr-2 h-4 w-4" />
              )}
              Reject
            </DropdownMenuItem>
          )}

          <DropdownMenuItem
            onClick={handleToggleFeatured}
            disabled={isLoading}
            className="text-yellow-600 focus:text-yellow-600"
          >
            {loadingAction === 'feature' ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Star className={`mr-2 h-4 w-4 ${testimonial.is_featured ? 'fill-current' : ''}`} />
            )}
            {testimonial.is_featured ? 'Remove Featured' : 'Mark as Featured'}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => setShowDeleteDialog(true)}
            disabled={isLoading}
            variant="destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Delete confirmation dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Testimonial</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this testimonial from{' '}
              <span className="font-medium">{testimonial.customer_name}</span>? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isLoading}
            >
              {loadingAction === 'delete' ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
