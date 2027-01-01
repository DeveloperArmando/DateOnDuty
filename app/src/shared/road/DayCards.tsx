import { calculateShiftStatus } from '@/core/shift-calculator/shift-calculator'
import { shiftDate } from '@/core/shift-timeline/shift-timeline'
import type { ShiftConfiguration } from '@/core/shift-calculator/types'
import { formatDate, toneOf } from './shift-view'
import { ShiftTimes } from './ShiftTimes'

interface DayCardsProps {
  config: ShiftConfiguration
  firstDate: string
  count: number
}

/** Días seguidos en tarjetas, para comprobar de un vistazo que el turno cuadra. */
export function DayCards({ config, firstDate, count }: DayCardsProps) {
  return (
    <ul className="rd-cards" style={{ gridTemplateColumns: `repeat(${count}, 1fr)` }}>
      {Array.from({ length: count }, (_, i) => {
        const date = shiftDate(firstDate, i)
        const status = calculateShiftStatus(config, date)
        return (
          <li key={date} className={`rd-${toneOf(status)}`}>
            <span className="rd-line rd-small">{formatDate(date, 'EEE d')}</span>
            <ShiftTimes status={status} timeFormat={config.timeFormat} cell />
          </li>
        )
      })}
    </ul>
  )
}
