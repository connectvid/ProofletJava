import { MessageSquare, Video, Star, Eye } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface StatsCardsProps {
  totalTestimonials: number
  videoTestimonials: number
  averageRating: number
  totalViews: number
}

export function StatsCards({
  totalTestimonials,
  videoTestimonials,
  averageRating,
  totalViews,
}: StatsCardsProps) {
  const stats = [
    {
      title: 'Total Testimonials',
      value: totalTestimonials.toLocaleString(),
      icon: MessageSquare,
      description: 'All collected testimonials',
    },
    {
      title: 'Video Testimonials',
      value: videoTestimonials.toLocaleString(),
      icon: Video,
      description: 'Video testimonials collected',
    },
    {
      title: 'Average Rating',
      value: averageRating.toFixed(1),
      icon: Star,
      description: 'Average customer rating',
    },
    {
      title: 'Total Views',
      value: totalViews.toLocaleString(),
      icon: Eye,
      description: 'Widget views this month',
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
