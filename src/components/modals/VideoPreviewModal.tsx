import { VideoPlayer } from '@/components/catalogue/VideoPlayer'
import { useIsAppViewport } from '@/hooks/useIsAppViewport'
import { Modal } from '@/components/modals/Modal'
import { Play } from 'lucide-react'
import { Link } from 'react-router-dom'

interface VideoPreviewModalProps {
  open: boolean
  onClose: () => void
  title: string
  posterUrl: string
  videoUrl?: string
  businessName?: string
  listingUrl?: string | null
}

/** Plays a listing's video when `videoUrl` is present, or shows a preview fallback. */
export function VideoPreviewModal({
  open,
  onClose,
  title,
  posterUrl,
  videoUrl,
  businessName,
  listingUrl,
}: VideoPreviewModalProps) {
  const isApp = useIsAppViewport()

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="space-y-3">
        {videoUrl ? (
          isApp ? (
            /* The app's player: ±10s skip, which no native control set has. */
            <VideoPlayer
              src={videoUrl}
              poster={posterUrl}
              title={title}
              autoPlay
              className="aspect-video w-full"
            />
          ) : (
            <video
              src={videoUrl}
              poster={posterUrl}
              controls
              autoPlay
              playsInline
              className="aspect-video w-full rounded-xl bg-black object-contain"
            />
          )
        ) : (
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
            <img src={posterUrl} alt={title} className="h-full w-full object-cover opacity-60" />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/35 p-4 text-center text-white">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-white/20 backdrop-blur-sm">
                <Play className="h-5 w-5 translate-x-px fill-current" aria-hidden="true" />
              </span>
              <p className="text-[13px] font-semibold">Video preview unavailable</p>
              <p className="max-w-xs text-[11px] text-white/75">
                This demo listing does not have a video stream attached yet.
              </p>
            </div>
          </div>
        )}

        {(businessName || listingUrl) && (
          <div className="flex items-center justify-between gap-3 pt-1">
            {businessName ? <p className="text-[12px] text-slate-500">{businessName}</p> : <span />}
            {listingUrl && (
              <Link
                to={listingUrl}
                onClick={onClose}
                className="bg-navy-700 hover:bg-navy-800 rounded-full px-4 py-1.5 text-[12px] font-semibold text-white transition"
              >
                View product
              </Link>
            )}
          </div>
        )}
      </div>
    </Modal>
  )
}
