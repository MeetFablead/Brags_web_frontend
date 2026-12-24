import { VideoPreviewModal } from '@/components/modals/VideoPreviewModal'
import { cn } from '@/lib/cn'
import type { GalleryItem } from '@/types/catalogue'
import { Play } from 'lucide-react'
import { useState } from 'react'

export function ListingGallery({ gallery, title }: { gallery: GalleryItem[]; title: string }) {
  const [selectedId, setSelectedId] = useState(gallery[0]?.id)
  const [videoOpen, setVideoOpen] = useState(false)
  const selected = gallery.find((item) => item.id === selectedId) ?? gallery[0]

  return (
    <div>
      {/* Main image */}
      <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-100">
        {selected.posterVideoUrl ? (
          // No still came back for this item; its first frame stands in.
          <video
            src={`${selected.posterVideoUrl}#t=0.1`}
            preload="metadata"
            muted
            playsInline
            aria-label={title}
            className="h-full w-full object-cover"
          />
        ) : (
          <img src={selected.imageUrl} alt={title} className="h-full w-full object-cover" />
        )}

        {selected.isVideo && (
          <button
            type="button"
            onClick={() => setVideoOpen(true)}
            aria-label={`Play video for ${title}`}
            className="absolute inset-0 grid place-items-center"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full bg-black/60 text-white transition hover:bg-black/75">
              <Play className="h-6 w-6 translate-x-0.5 fill-current" aria-hidden="true" />
            </span>
          </button>
        )}
      </div>

      {/* Thumbnails */}
      <ul className="mt-3 flex gap-2.5">
        {gallery.map((item, index) => {
          const isSelected = item.id === selected.id

          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setSelectedId(item.id)}
                aria-label={
                  item.isVideo ? `Show video of ${title}` : `Show image ${index + 1} of ${title}`
                }
                aria-current={isSelected}
                className={cn(
                  'relative block h-16 w-16 overflow-hidden rounded-lg bg-slate-100 transition',
                  isSelected
                    ? 'ring-navy-800 ring-2 ring-offset-1'
                    : 'ring-1 ring-slate-200 hover:ring-slate-300',
                )}
              >
                {item.posterVideoUrl ? (
                  <video
                    src={`${item.posterVideoUrl}#t=0.1`}
                    preload="metadata"
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={item.imageUrl}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                )}

                {item.isVideo && (
                  <span className="absolute inset-0 grid place-items-center bg-black/25">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-black/70 text-white">
                      <Play className="h-3 w-3 translate-x-px fill-current" aria-hidden="true" />
                    </span>
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      <VideoPreviewModal
        open={videoOpen}
        onClose={() => setVideoOpen(false)}
        title={title}
        posterUrl={selected.imageUrl}
        videoUrl={selected.videoUrl}
      />
    </div>
  )
}
