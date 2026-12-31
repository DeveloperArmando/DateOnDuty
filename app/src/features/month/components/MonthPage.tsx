import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDrag } from '@use-gesture/react'
import { calculateShiftStatus } from '@/core/shift-calculator/shift-calculator'
import { describeShiftStatus } from '@/core/shift-format/shift-format'
import { getRangeSegments, shiftDate, wallDate } from '@/core/shift-timeline/shift-timeline'
import { Icon } from '@/shared/road/Icon'
import { ShiftTimes } from '@/shared/road/ShiftTimes'
import { capitalize, formatDate, schemeLabel, toneOf, useMyShift } from '@/shared/road/shift-view'
import { useNow } from '@/shared/road/useNow'
import { useThemeStore } from '@/stores/theme-store'
import { useUIStore } from '@/stores/ui-store'
import { MonthPicker } from './MonthPicker'

const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`

/** Semanas completas que cubren el mes, con los días vecinos del anterior y del siguiente. */
function getWeeks(year: number, month: number, firstDayOfWeek: 0 | 1): string[][] {
  const total = new Date(year, month + 1, 0).getDate()
  const offset = (new Date(year, month, 1).getDay() - firstDayOfWeek + 7) % 7
  const start = shiftDate(iso(year, month, 1), -offset)
  return Array.from({ length: Math.ceil((offset + total) / 7) }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => shiftDate(start, w * 7 + d))
  )
}

export default function MonthPage() {
  const { t } = useTranslation('shift')
  const config = useMyShift()
  const today = wallDate(useNow())
  const firstDayOfWeek = useThemeStore((s) => s.firstDayOfWeek)
  const { navigateMonth, goToToday, setViewDate, ...view } = useUIStore()
  // Sin un mes elegido se muestra el de hoy, aunque la app siga abierta al cambiar de mes
  const [currentYear, currentMonth] = view.followsToday
    ? [Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1]
    : [view.currentYear, view.currentMonth]
  const [picking, setPicking] = useState(false)

  const first = iso(currentYear, currentMonth, 1)
  const isOutside = (date: string) => date.slice(0, 7) !== first.slice(0, 7)
  const isCurrent = first.slice(0, 7) === today.slice(0, 7)

  // Con el mouse, soltar un arrastre también cuenta como clic: no debe abrir un día.
  const dragged = useRef(false)
  const bind = useDrag(
    ({ last, tap, movement: [mx], velocity: [vx] }) => {
      if (!tap && Math.abs(mx) > 10) dragged.current = true
      // Un gesto rápido y corto, o uno lento pero largo
      const distance = Math.abs(mx)
      if (last && ((distance > 50 && vx > 0.3) || distance > 100)) navigateMonth(mx < 0 ? 1 : -1)
    },
    { axis: 'x', filterTaps: true }
  )

  return (
    <div
      className="rd-month"
      {...bind()}
      // Con el dedo no llega el clic que lo apagaría: cada toque empieza de cero
      onPointerDownCapture={() => {
        dragged.current = false
      }}
      onClickCapture={(e) => {
        if (dragged.current) e.preventDefault()
        dragged.current = false
      }}
    >
      <header>
        <button type="button" aria-label={t('month.prev')} onClick={() => navigateMonth(-1)}>
          <Icon name="left" size={28} />
        </button>
        <h1>
          <button type="button" aria-haspopup="dialog" onClick={() => setPicking(true)}>
            <span aria-live="polite">{capitalize(formatDate(first, 'MMMM yyyy'))}</span>
            <Icon name="down" size={20} />
          </button>
        </h1>
        <button type="button" aria-label={t('month.next')} onClick={() => navigateMonth(1)}>
          <Icon name="right" size={28} />
        </button>
      </header>
      <div className="rd-week rd-weekdays" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          // El 3 de enero de 2027 es domingo
          <span key={i}>{formatDate(iso(2027, 0, 3 + firstDayOfWeek + i), 'EEE')}</span>
        ))}
      </div>
      {getWeeks(currentYear, currentMonth, firstDayOfWeek).map((days) => (
        <div key={days[0]} className="rd-weekrow">
          <div className="rd-week">
            {days.map((date) => {
              const status = calculateShiftStatus(config, date)
              const { key, values } = describeShiftStatus(status, config.timeFormat)
              return (
                <Link
                  key={date}
                  to={`/search?date=${date}`}
                  className={`rd-day rd-${toneOf(status)} is-${key} ${isOutside(date) ? 'is-outside' : ''}`}
                  aria-current={date === today ? 'date' : undefined}
                  aria-label={`${formatDate(date, "EEEE d 'de' MMMM")}: ${t(`status.${key}`, values)}`}
                  draggable={false}
                >
                  <b>{Number(date.slice(8))}</b>
                  <ShiftTimes status={status} timeFormat={config.timeFormat} cell />
                </Link>
              )
            })}
          </div>
          <div className="rd-strip" aria-hidden="true">
            {getRangeSegments(config, days[0], 7).map((s) => (
              <i
                key={s.start}
                style={{
                  left: `${(s.start / 7) * 100}%`,
                  width: `${((s.end - s.start) / 7) * 100}%`,
                  backgroundColor: config.color,
                }}
              />
            ))}
            {days.map(
              (date, i) =>
                isOutside(date) && <span key={date} style={{ left: `${(i / 7) * 100}%` }} />
            )}
          </div>
        </div>
      ))}
      <footer>
        <span className="rd-legend">
          <span className="rd-plate">{schemeLabel(config.scheme)}</span>
          <span className="rd-in">{t('youEnter')}</span>
          <span className="rd-out">{t('youLeave')}</span>
        </span>
        {!isCurrent && (
          <button type="button" className="rd-btn is-small" onClick={goToToday}>
            {t('month.backToToday')}
          </button>
        )}
      </footer>
      {picking && (
        <MonthPicker
          year={currentYear}
          month={currentMonth}
          onClose={() => setPicking(false)}
          onPick={(year, month) => {
            setViewDate(year, month)
            setPicking(false)
          }}
        />
      )}
    </div>
  )
}
