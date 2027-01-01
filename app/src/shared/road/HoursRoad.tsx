import { getRangeSegments, shiftDate, toWall } from '@/core/shift-timeline/shift-timeline'
import type { WallMinutes } from '@/core/shift-timeline/shift-timeline'
import type { ShiftConfiguration } from '@/core/shift-calculator/types'
import { formatDate } from './shift-view'

interface HoursRoadProps {
  config: ShiftConfiguration
  firstDate: string
  now?: WallMinutes
}

/** Dos días seguidos con las horas en turno; la medianoche va punteada y el turno no se corta. */
export function HoursRoad({ config, firstDate, now }: HoursRoadProps) {
  const nowAt = now === undefined ? null : (now - toWall(firstDate)) / 1440 / 2

  return (
    <div>
      <div className="rd-hours" aria-hidden="true">
        {getRangeSegments(config, firstDate, 2).map((s) => (
          <i
            key={s.start}
            style={{
              left: `${s.start * 50}%`,
              width: `${(s.end - s.start) * 50}%`,
              backgroundColor: config.color,
            }}
          />
        ))}
        <u />
        {nowAt !== null && nowAt >= 0 && nowAt <= 1 && <s style={{ left: `${nowAt * 100}%` }} />}
      </div>
      <div className="rd-two rd-days">
        <span>{formatDate(firstDate, 'EEEE d')}</span>
        <span>{formatDate(shiftDate(firstDate, 1), 'EEEE d')}</span>
      </div>
    </div>
  )
}
