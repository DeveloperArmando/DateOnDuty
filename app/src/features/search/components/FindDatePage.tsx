import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { calculateShiftStatus } from '@/core/shift-calculator/shift-calculator'
import { describeShiftStatus, formatShiftTime } from '@/core/shift-format/shift-format'
import {
  daysBetween,
  getMomentState,
  lastBlock,
  nextEntryFrom,
  shiftDate,
  toWall,
  wallDate,
  wallTime,
} from '@/core/shift-timeline/shift-timeline'
import type { WallMinutes } from '@/core/shift-timeline/shift-timeline'
import type { ShiftConfiguration } from '@/core/shift-calculator/types'
import { monthOptions, yearOptions } from '@/shared/road/date-wheels'
import { HoursRoad } from '@/shared/road/HoursRoad'
import { capitalize, formatDate, schemeLabel, toneOf, useMyShift } from '@/shared/road/shift-view'
import { useNow } from '@/shared/road/useNow'
import { Wheel } from '@/shared/road/Wheel'

const SATURDAY = 6

/** Fecha ISO real del calendario; descarta "2026-02-31". */
function isValidDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const wall = toWall(value)
  return !Number.isNaN(wall) && wallDate(wall) === value
}

const lastDayOf = (year: number, month: number) => new Date(year, month, 0).getDate()

export default function FindDatePage() {
  const [params] = useSearchParams()
  const param = params.get('date')
  const today = wallDate(useNow())
  const initial = isValidDate(param) ? param : null
  // Con `key`, abrir otro día desde el mes vuelve a colocar las ruedas.
  return <FindDate key={initial ?? 'today'} initial={initial ?? today} today={today} />
}

function FindDate({ initial, today }: { initial: string; today: string }) {
  const { t } = useTranslation('shift')
  const config = useMyShift()
  const [date, setDate] = useState(initial)
  const [jump, setJump] = useState(0)

  const [year, month, day] = date.split('-').map(Number)
  const lastDay = lastDayOf(year, month)
  const days = useMemo(
    () => Array.from({ length: lastDay }, (_, i) => ({ value: i + 1, label: String(i + 1) })),
    [lastDay]
  )
  const months = useMemo(() => monthOptions('MMM'), [])
  const years = useMemo(() => yearOptions(Number(initial.slice(0, 4))), [initial])

  /** Al cambiar de mes o año, un día 31 pasa al último día que exista. */
  const turn = (y: number, m: number, d: number) => {
    const safe = Math.min(d, lastDayOf(y, m))
    setDate(`${y}-${String(m).padStart(2, '0')}-${String(safe).padStart(2, '0')}`)
  }
  const goTo = (target: string) => {
    setDate(target)
    setJump((n) => n + 1)
  }
  const nextSaturday = () => {
    const weekday = new Date(year, month - 1, day).getDay()
    goTo(shiftDate(date, (SATURDAY - weekday + 7) % 7 || 7))
  }

  const status = calculateShiftStatus(config, date)
  const { key, values } = describeShiftStatus(status, config.timeFormat)
  const distance = daysBetween(today, date)
  const { detail, roadStart } = describeDay(config, date, key)

  return (
    <div className="rd-find">
      <div className="rd-posts">
        <section className={`rd-sign rd-${toneOf(status)}`}>
          <p className="rd-date">{capitalize(formatDate(date, "EEEE d 'de' MMMM"))}</p>
          <h1
            aria-live="polite"
            className={`rd-big ${key === 'entry' || key === 'entryExit' ? 'rd-in' : key === 'offDuty' ? '' : 'rd-out'}`}
          >
            {t(`find.title.${key}`, values)}
          </h1>
          <p className="rd-row">
            <span>
              {distance === 0
                ? t('find.today')
                : distance > 0
                  ? t('find.inDays', { count: distance })
                  : t('find.daysAgo', { count: -distance })}
            </span>
            <span className="rd-plate">{schemeLabel(config.scheme)}</span>
          </p>
          <div className="rd-detail">
            <p>
              {t(`find.detail.${detail.key}`)}
              <b className={detail.enters ? 'rd-in' : 'rd-out'}>
                {detail.sameDay ? '' : `${formatDate(wallDate(detail.at), 'EEEE d')}, `}
                {formatShiftTime(wallTime(detail.at), config.timeFormat)}
              </b>
            </p>
          </div>
          <HoursRoad config={config} firstDate={roadStart} />
        </section>
      </div>
      <div className="rd-panel">
        <div className="rd-shortcuts">
          <button type="button" className="rd-btn is-small" onClick={() => goTo(today)}>
            {t('find.goToday')}
          </button>
          <button type="button" className="rd-btn is-small" onClick={nextSaturday}>
            {t('find.nextSaturday')}
          </button>
          <button
            type="button"
            className="rd-btn is-small"
            onClick={() => goTo(wallDate(nextEntryFrom(config, shiftDate(date, 1)).start))}
          >
            {t('find.nextEntry')}
          </button>
        </div>
        <div className="rd-wheels">
          <Wheel
            label={t('wheel.day')}
            options={days}
            value={day}
            onChange={(d) => turn(year, month, d)}
            jump={jump}
          />
          <Wheel
            label={t('wheel.month')}
            options={months}
            value={month}
            onChange={(m) => turn(year, m, day)}
            jump={jump}
            loop
          />
          <Wheel
            label={t('wheel.year')}
            options={years}
            value={year}
            onChange={(y) => turn(y, month, day)}
            jump={jump}
          />
        </div>
      </div>
    </div>
  )
}

interface DayDetail {
  key: string
  at: WallMinutes
  enters: boolean
  sameDay: boolean
}

/** Segundo dato del letrero (la otra punta del turno) y el día donde empieza la línea de horas. */
function describeDay(
  config: ShiftConfiguration,
  date: string,
  key: ReturnType<typeof describeShiftStatus>['key']
): { detail: DayDetail; roadStart: string } {
  const start = toWall(date)
  const make = (name: string, at: WallMinutes, enters: boolean) => {
    return { key: name, at, enters, sameDay: wallDate(at) === date }
  }
  const yesterday = shiftDate(date, -1)

  switch (key) {
    case 'entry':
    case 'entryExit': {
      const { end } = nextEntryFrom(config, date)
      const name = key === 'entryExit' ? 'leaveSameDay' : 'leave'
      return { detail: make(name, end, false), roadStart: date }
    }
    case 'exitEntry': {
      const { start: entry } = nextEntryFrom(config, date)
      return { detail: make('enterAgain', entry, true), roadStart: date }
    }
    case 'exit': {
      const { start: entry } = lastBlock(config, start - 1)
      return { detail: make('startedOn', entry, true), roadStart: yesterday }
    }
    case 'onDuty': {
      const { end } = getMomentState(config, start).current
      return { detail: make('leave', end, false), roadStart: date }
    }
    case 'offDuty': {
      const { start: entry } = nextEntryFrom(config, date)
      return { detail: make('nextEntry', entry, true), roadStart: date }
    }
  }
}
