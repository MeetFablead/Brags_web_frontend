import { ListingDetailPanel } from '@/components/catalogue/ListingDetailPanel'
import { BackButton } from '@/components/layout/BackButton'
import { getListing } from '@/data/listingContent'
import { useParams } from 'react-router-dom'

export function ListingPage() {
  const { id } = useParams()
  const listing = getListing(id)

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 pt-4 pb-10">
      <div className="mb-4 flex items-center gap-3">
        <BackButton fallback="/search" />
        <span className="text-[13px] font-semibold text-slate-500">Back</span>
      </div>
      <ListingDetailPanel listing={listing} />
    </div>
  )
}
