import { PageTitle } from "./page-title"

export function SiteHeader() {
  return (
    <header className="flex-1 space-y-4 p-4 pt-6 min-w-0 overflow-x-auto">
      <PageTitle title="Dashboard" />
    </header>
  )
}
