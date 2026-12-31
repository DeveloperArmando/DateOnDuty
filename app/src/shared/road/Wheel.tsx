import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

export interface WheelOption {
  value: number
  label: string
}

interface WheelProps {
  label: string
  options: WheelOption[]
  value: number
  onChange: (value: number) => void
  /** Rueda sin fin: después de la última opción vuelve la primera. */
  loop?: boolean
  /** Cambia cuando el valor se fija desde fuera (un atajo) y la rueda debe ir a él. */
  jump?: number
}

/** Vueltas que se dibujan en una rueda sin fin; al quedar quieta regresa a la de en medio. */
const TURNS = 21

// El alto se mide con decimales: redondeado, el error se acumula a lo largo de las vueltas.

/** Rueda que se gira con el dedo, con un toque o con las flechas del teclado. */
export function Wheel({ label, options, value, onChange, loop = false, jump = 0 }: WheelProps) {
  const ref = useRef<HTMLDivElement>(null)
  const latestValue = useRef(value)
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [center, setCenter] = useState(-1)

  const items = useMemo(
    () => (loop ? Array.from({ length: TURNS }, () => options).flat() : options),
    [loop, options]
  )
  const middle = loop ? options.length * Math.floor(TURNS / 2) : 0

  const position = useCallback(() => {
    const el = ref.current
    const height = el?.firstElementChild?.getBoundingClientRect().height
    if (!el || !height) return 0
    return Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / height)))
  }, [items.length])

  const scrollToIndex = useCallback((index: number, smooth = false) => {
    const el = ref.current
    const height = el?.firstElementChild?.getBoundingClientRect().height ?? 0
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el?.scrollTo({ top: index * height, behavior: smooth && !still ? 'smooth' : 'instant' })
  }, [])

  useLayoutEffect(() => {
    latestValue.current = value
  }, [value])

  const place = useCallback(() => {
    const index = options.findIndex((o) => o.value === latestValue.current)
    if (index < 0) return
    scrollToIndex(middle + index)
    setCenter(middle + index)
  }, [middle, options, scrollToIndex])

  // Un atajo cambió la fecha. Los giros de la persona no pasan por aquí.
  useLayoutEffect(place, [jump, place])

  // Al abrirse dentro de una hoja o cambiar el tamaño de la letra, la rueda se recoloca.
  useEffect(() => {
    if (!ref.current) return
    const observer = new ResizeObserver(place)
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [place])

  useEffect(() => () => clearTimeout(idleTimer.current), [])

  const handleScroll = () => {
    const index = position()
    if (index !== center) {
      setCenter(index)
      if (items[index].value !== value) onChange(items[index].value)
    }
    if (!loop) return
    clearTimeout(idleTimer.current)
    idleTimer.current = setTimeout(() => {
      const at = position()
      if (Math.abs(at - middle) > options.length * 5) {
        const same = middle + (at % options.length)
        scrollToIndex(same)
        setCenter(same)
      }
    }, 200)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    scrollToIndex(Math.max(0, Math.min(items.length - 1, position() + step)))
  }

  return (
    <div className="rd-wheel">
      <div
        ref={ref}
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuenow={value}
        aria-valuetext={options.find((o) => o.value === value)?.label}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
      >
        {items.map((option, i) => (
          <div
            key={i}
            className={i === center ? 'is-on' : undefined}
            onClick={() => scrollToIndex(i, true)}
          >
            {option.label}
          </div>
        ))}
      </div>
    </div>
  )
}
