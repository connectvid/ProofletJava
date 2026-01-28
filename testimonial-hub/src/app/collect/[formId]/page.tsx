export default function CollectPage({ params }: { params: { formId: string } }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Testimonial Collection</h1>
        <p className="text-muted-foreground">Form ID: {params.formId}</p>
        <p className="text-muted-foreground mt-4">Collection form coming in Phase 5</p>
      </div>
    </div>
  )
}
