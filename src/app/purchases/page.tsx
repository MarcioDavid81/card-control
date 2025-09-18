import { Suspense } from "react"
import { getPurchases, getCards } from "@/lib/actions"
import { PurchasesContent } from "@/components/purchases-content"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { PageTitle } from "@/components/page-title"

export default function PurchasesPage() {
  return (
    <div className="flex-1 space-y-4 p-4 pt-6 min-w-0 overflow-x-auto">
      <PageTitle title="Compras" />
      <Suspense fallback={<PurchasesSkeleton />}>
        <PurchasesData />
      </Suspense>
    </div>
  )
}

async function PurchasesData() {
  const [purchases, cards] = await Promise.all([
    getPurchases(),
    getCards()
  ])
  
  return <PurchasesContent purchases={purchases} cards={cards} />
}

function PurchasesSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-6">
            <Skeleton className="h-4 w-[100px] mb-2" />
            <Skeleton className="h-8 w-[120px]" />
          </Card>
        ))}
      </div>
      
      <Card className="p-6">
        <Skeleton className="h-6 w-[200px] mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}