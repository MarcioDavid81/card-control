import { Suspense } from "react"
import { getCards } from "@/lib/actions"
import { CardsContent } from "@/components/cards-content"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { PageTitle } from "@/components/page-title"

export default async function CardsPage() {
  return (
    <div className="flex-1 space-y-4 p-4 pt-6 min-w-0 overflow-x-auto">
      <PageTitle title="Cartões" />
      <Suspense fallback={<CardsSkeleton />}>
        <CardsData />
      </Suspense>
    </div>
  )
}

async function CardsData() {
  const cards = await getCards()
  return <CardsContent cards={cards} />
}

function CardsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="p-6">
            <Skeleton className="h-4 w-[100px] mb-2" />
            <Skeleton className="h-8 w-[120px] mb-4" />
            <Skeleton className="h-20 w-full" />
          </Card>
        ))}
      </div>
    </div>
  )
}