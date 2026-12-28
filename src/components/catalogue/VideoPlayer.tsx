import { cn } from '@/lib/cn'
import { Maximize, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

/** How far the skip buttons jump, in seconds. */
const SKIP_SECONDS = 10

/** `0:07`, or `1:02:07` once the runtime passes an hour. */
function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const whole = Math.floor(seconds)
  const h = Math.floor(whole / 3600)
  const m = Math.floor((whole % 3600) / 60)
  const sec = whole % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`
}

interface VideoPlayerProps {
  src: string
  poster?: string
  title: string
  className?: string
  autoPlay?: boolean
}

/**
 * The listing video player.
 *
 * Custom controls rather than the browser's, because the design calls for
 * \u00b110s skip buttons, which no built-in control set offers. The underlying
 * element keeps `controls` off and is driven entirely from here.
 *
 * Seeking depends on the server answering byte ranges: `stream_url` does
 * (`206 Partial Content`), a plain `video_url` may not, in which case the
 * scrubber will refuse to move. See `playbackUrl` for which URL is chosen.
 */
export function VideoPlayer({ src, poster, title, className, autoPlay }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)

  // A fresh source is a fresh video: reset the readout rather than leaving the
  // previous one's elapsed time on screen until the first `timeupdate`.
  useEffect(() => {
    setCurrent(0)
    setDuration(0)
    setPlaying(false)
  }, [src])

  const seekBy = (delta: number) => {
    const video = videoRef.current
    if (!video || !Number.isFinite(video.duration)) return
    video.currentTime = Math.min(Math.max(video.currentTime + delta, 0), video.duration)
  }

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) void video.play()
    else video.pause()
  }

  const toggleFullscreen = () => {
    const node = containerRef.current
    if (!node) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void node.requestFullscreen?.()
  }

  return (
    <div
      ref={containerRef}
      className={cn('relative overflow-hidden rounded-xl bg-black', className)}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        playsInline
        autoPlay={autoPlay}
        preload="metadata"
        aria-label={title}
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration)
          setMuted(e.currentTarget.muted)
        }}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        className="h-full max-h-[70vh] w-full cursor-pointer bg-black object-contain"
      />

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pt-8 pb-3">
        {/* Scrubber. `step` is fine-grained so a drag is not quantised to
            whole seconds on a short clip. */}
        <input
          type="range"
          min={0}
          max={Number.isFinite(duration) && duration > 0 ? duration : 0}
          step={0.1}
          value={current}
          onChange={(e) => {
            const video = videoRef.current
            if (!video) return
            video.currentTime = Number(e.target.value)
            setCurrent(Number(e.target.value))
          }}
          aria-label={`Seek ${title}`}
          className="accent-accent-500 h-1 w-full cursor-pointer appearance-none rounded-full bg-white/30"
        />

        <div className="mt-2 flex items-center gap-2 text-white">
          <ControlButton onClick={togglePlay} label={playing ? 'Pause' : 'Play'}>
            {playing ? (
              <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 translate-x-px fill-current" aria-hidden="true" />
            )}
          </ControlButton>

          <ControlButton
            onClick={() => seekBy(-SKIP_SECONDS)}
            label={`Back ${SKIP_SECONDS} seconds`}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </ControlButton>

          <ControlButton
            onClick={() => seekBy(SKIP_SECONDS)}
            label={`Forward ${SKIP_SECONDS} seconds`}
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
          </ControlButton>

          <span className="ml-1 text-[11px] font-semibold tabular-nums">
            {formatTime(current)} / {formatTime(duration)}
          </span>

          <span className="flex-1" />

          <ControlButton
            onClick={() => {
              const video = videoRef.current
              if (video) video.muted = !video.muted
            }}
            label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </ControlButton>

          <ControlButton onClick={toggleFullscreen} label="Fullscreen">
            <Maximize className="h-4 w-4" aria-hidden="true" />
          </ControlButton>
        </div>
      </div>
    </div>
  )
}

function ControlButton({
  onClick,
  label,
  children,
}: {
  onClick: () => void
  label: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid h-8 w-8 shrink-0 place-items-center rounded-full transition hover:bg-white/20"
    >
      {children}
    </button>
  )
}
