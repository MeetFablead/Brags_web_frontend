import { cn } from '@/lib/cn'
import { Minus, Plus } from 'lucide-react'

interface QuantityStepperProps {
  value: number
  onChange: (next: number) => void
  label?: string
  size?: 'sm' | 'md'
}

/** Pill-shaped `- / +` quantity stepper shared by listing detail and basket views. */
export function QuantityStepper({
  value,
  onChange,
  label = 'Quantity',
  size = 'md',
}: QuantityStepperProps) {
  const isSmall = size === 'sm'

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'flex items-center rounded-full border border-slate-300 bg-white',
        isSmall ? 'h-9 px-1' : 'h-11 px-1.5',
      )}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        aria-label={`Decrease ${label.toLowerCase()}`}
        className={cn(
          'grid place-items-center rounded-full text-slate-600 transition hover:bg-slate-100 disabled:pointer-events-none disabled:opacity-35',
          isSmall ? 'h-7 w-7' : 'h-8 w-8',
        )}
      >
        <Minus className={isSmall ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
      </button>

      <span
        className={cn(
          'text-center font-semibold text-slate-800 tabular-nums',
          isSmall ? 'min-w-6 text-[13px]' : 'min-w-8 text-[14px]',
        )}
      >
        {value}
      </span>

      <button
        type="button"
        onClick={() => onChange(value + 1)}
        aria-label={`Increase ${label.toLowerCase()}`}
        className={cn(
          'grid place-items-center rounded-full text-slate-600 transition hover:bg-slate-100',
          isSmall ? 'h-7 w-7' : 'h-8 w-8',
        )}
      >
        <Plus className={isSmall ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
      </button>
    </div>
  )
}
