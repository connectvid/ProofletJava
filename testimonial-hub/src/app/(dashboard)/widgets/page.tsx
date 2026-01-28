import { Header } from '@/components/dashboard/Header'

export default function WidgetsPage() {
  return (
    <div className="space-y-8">
      <Header
        title="Widgets"
        description="Create and manage embeddable widgets"
      />
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Widget builder coming in Phase 7
      </div>
    </div>
  )
}
