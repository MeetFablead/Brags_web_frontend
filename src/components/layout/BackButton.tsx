import { ArrowLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

import { cn } from '@/lib/cn'

interface BackButtonProps {
  /** Where to go when there is no page to go back to (direct link, refresh, new tab). */
  fallback?: string
  label?: string
  className?: string
}

export function BackButton({ fallback = '/', label = 'Go back', className }: BackButtonProps) {
  const navigate = useNavigate()
  const location = useLocation()

  // 'default' means this entry is the first one in this tab's history stack.
  const canGoBack = location.key !== 'default'

  return (
    <button
      type="button"
      onClick={() => {
        if (canGoBack) navigate(-1)
        else navigate(fallback)
      }}
      aria-label={label}
      title={label}
      className={cn(
        'border-tile-border text-navy-800 hover:border-accent-400 hover:bg-tile focus-visible:outline-accent-500 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-white transition focus-visible:outline-2 focus-visible:outline-offset-2',
        className,
      )}
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
    </button>
  )
}
