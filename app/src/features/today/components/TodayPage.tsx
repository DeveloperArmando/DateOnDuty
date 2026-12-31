import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { calculateShiftStatus } from '@/core/shift-calculator/shift-calculator'
import { formatShiftTime } from '@/core/shift-format/shift-format'
import {
  daysBetween,
  getMomentState,
  shiftDate,
  wallDate,
  wallTime,
} from '@/core/shift-timeline/shift-timeline'
import type { WallMinutes } from '@/core/shift-timeline/shift-timeline'
import { SharedShiftReceiver } from '@/features/sharing/components/SharedShiftReceiver'
import { HoursRoad } from '@/shared/road/HoursRoad'
import { Icon } from '@/shared/road/Icon'
import { Road } from '@/shared/road/Road'
import { ShiftTimes } from '@/shared/road/ShiftTimes'
import {
  formatDate,
  schemeLabel,
  toneOf,
  useMustChoose,
  useMyShift,
} from '@/shared/road/shift-view'
import { useNow } from '@/shared/road/useNow'

const SIGNS_AHEAD = 3

/** «Falta 1 h 20 min», «Falta 1 min»: concuerda con la primera cifra. */
const isSingular = (minutes: number) => minutes === 1 || Math.floor(minutes / 60) === 1

export default function TodayPage() {
  const { t } = useTranslation('shift')
  const config = useMyShift()
  const mustChoose = useMustChoose()
  const now = useNow()

  const today = wallDate(now)
  const { onDuty, current, next } = getMomentState(config, now)
  // En turno: entraste y sales. En descanso: saliste y entras.
  const [before, after] = onDuty ? [current.start, current.end] : [current.end, next.start]
  const [beforeKey, afterKey] = onDuty ? ['entered', 'leave'] : ['left', 'enter']

  const remaining = (minutes: number) => {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    if (h >= 48) return t('duration.days', { d: Math.floor(h / 24), h: h % 24 })
    if (h === 0) return t('duration.minutes', { m })
    return m === 0 ? t('duration.hours', { h }) : t('duration.hoursMinutes', { h, m })
  }

  const when = (wall: WallMinutes) => {
    const date = wallDate(wall)
    const n = daysBetween(today, date)
    if (n === 0) return t('when.today')
    if (n === 1) return t('when.tomorrow')
    if (n === -1) return t('when.yesterday')
    return formatDate(date, 'EEE d')
  }
  const time = (wall: WallMinutes) => formatShiftTime(wallTime(wall), config.timeFormat)

  // La línea de horas empieza ayer solo si el turno en curso viene de antes de hoy.
  const roadStart = onDuty && wallDate(current.start) < today ? shiftDate(today, -1) : today
  const firstSign = shiftDate(wallDate(after), 1)
  // El color depende del día y no cambia al entrar o salir; lo que cambia es el mensaje.
  const tone = toneOf(calculateShiftStatus(config, today))
  const title = onDuty
    ? 'onDuty'
    : wallDate(next.start) === today
      ? 'entersToday'
      : wallDate(current.end) === today
        ? 'alreadyLeft'
        : 'resting'

  return (
    <div className="rd-today">
      <SharedShiftReceiver />
      <div className="rd-gantry">
        <section className={`rd-sign rd-${tone}`}>
          <p className="rd-date">{t('todayIs', { date: formatDate(today, "EEEE d 'de' MMMM") })}</p>
          <h1 className="rd-huge">{t(title)}</h1>
          <p className="rd-row">
            <span>
              {t(onDuty ? 'untilExit' : 'untilEntry', {
                time: remaining(after - now),
                context: isSingular(after - now) ? 'one' : undefined,
              })}
            </span>
            <span className="rd-plate">{schemeLabel(config.scheme)}</span>
          </p>
          <div className="rd-two">
            <p>
              {t(`moment.${beforeKey}`, { when: when(before) })}
              <b className={onDuty ? 'rd-in' : 'rd-out'}>{time(before)}</b>
            </p>
            <p>
              {t(`moment.${afterKey}`, { when: when(after) })}
              <b className={onDuty ? 'rd-out' : 'rd-in'}>{time(after)}</b>
            </p>
          </div>
          <HoursRoad config={config} firstDate={roadStart} now={now} />
        </section>
      </div>
      {(mustChoose || config.isExample) && (
        <Link to={mustChoose ? '/config/choose' : '/config/edit'} className="rd-example">
          {t(mustChoose ? 'choose.notice' : 'exampleNotice')}
          <Icon name="right" size={22} />
        </Link>
      )}
      <div className="rd-scene">
        <Road />
        {/* En el código va primero el más cercano; en pantalla queda abajo y más grande. */}
        <ul>
          {Array.from({ length: SIGNS_AHEAD }, (_, i) => {
            const date = shiftDate(firstSign, i)
            const status = calculateShiftStatus(config, date)
            return (
              <li key={date}>
                <Link to={`/search?date=${date}`} className={`rd-sign rd-${toneOf(status)}`}>
                  <span className="rd-line rd-small">{formatDate(date, 'EEE d')}</span>
                  <ShiftTimes status={status} timeFormat={config.timeFormat} />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
