import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'
import type { IconType } from 'react-icons'

interface FormFieldProps {
  label: string
  icon: IconType
  placeholder: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'tel' | 'password'
  /** Adds the show/hide eye toggle. Implied by `type="password"`. */
  reveal?: boolean
  required?: boolean
  minLength?: number
  autoComplete?: string
  inputMode?: 'text' | 'email' | 'tel' | 'numeric'
  hint?: string
  invalid?: boolean
}

/**
 * The labelled input used across every authentication screen: leading icon,
 * and a show/hide toggle on password fields.
 */
export function FormField({
  label,
  icon: Icon,
  placeholder,
  value,
  onChange,
  type = 'text',
  reveal,
  required,
  minLength,
  autoComplete,
  inputMode,
  hint,
  invalid,
}: FormFieldProps) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const togglable = reveal ?? type === 'password'
  const inputType = togglable && visible ? 'text' : type

  return (
    <div>
      <label htmlFor={id} className="text-[13px] font-semibold text-slate-700">
        {label}
      </label>

      <div
        className={`focus-within:border-accent-500 mt-1.5 flex h-12 items-center rounded-xl border bg-white pr-2 pl-3.5 transition ${
          invalid ? 'border-red-400' : 'border-slate-300'
        }`}
      >
        <Icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />

        <input
          id={id}
          type={inputType}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          inputMode={inputMode}
          aria-invalid={invalid}
          className="min-w-0 flex-1 bg-transparent px-3 text-[14px] text-slate-800 outline-none placeholder:text-slate-400"
        />

        {togglable && (
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            aria-pressed={visible}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:text-slate-600"
          >
            {visible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {hint && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
    </div>
  )
}
