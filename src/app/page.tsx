import { Suspense } from "react"
import { getBills, getCards, getPurchases } from "@/lib/actions"
import { DashboardContent } from "@/components/dashboard-content"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { PageTitle } from "@/components/page-title"

export default async function Home() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <PageTitle title="Dashboard" />
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardData />
      </Suspense>
    </div>
  )
}

async function DashboardData() {
  const [bills, cards, purchases] = await Promise.all([
    getBills(),
    getCards(),
    getPurchases()
  ])

  return <DashboardContent bills={bills} cards={cards} purchases={purchases} />
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-6">
            <Skeleton className="h-4 w-[100px] mb-2" />
            <Skeleton className="h-8 w-[120px]" />
          </Card>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 p-6">
          <Skeleton className="h-[300px] w-full" />
        </Card>
        <Card className="col-span-3 p-6">
          <Skeleton className="h-[300px] w-full" />
        </Card>
      </div>
    </div>
  )
}
