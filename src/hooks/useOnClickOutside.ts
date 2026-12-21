import { useEffect, type RefObject } from 'react'

/**
 * Calls `handler` when a pointer press lands outside `ref`, or when Escape is
 * pressed. Listens on pointerdown so the panel closes before a click resolves.
 */
export function useOnClickOutside(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  handler: () => void,
) {
  useEffect(() => {
    if (!active) return

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (target && !ref.current?.contains(target)) handler()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handler()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [ref, active, handler])
}
