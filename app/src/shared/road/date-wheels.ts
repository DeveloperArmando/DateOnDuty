import type { WheelOption } from './Wheel'
import { formatDate } from './shift-view'

/** Meses 1–12 con el patrón de date-fns indicado ("MMM" o "MMMM"). */
export function monthOptions(pattern: string): WheelOption[] {
  return Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: formatDate(`2027-${String(i + 1).padStart(2, '0')}-01`, pattern),
  }))
}

/** Diez años atrás y veinte adelante; se alarga si el año pedido queda fuera. */
export function yearOptions(selected: number): WheelOption[] {
  const now = new Date().getFullYear()
  const from = Math.min(now - 10, selected)
  const to = Math.max(now + 20, selected)
  return Array.from({ length: to - from + 1 }, (_, i) => ({
    value: from + i,
    label: String(from + i),
  }))
}
