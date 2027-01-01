import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PRESET_SCHEMES } from '@/core/shift-calculator/types'
import type { PresetScheme, ShiftConfiguration, ShiftScheme } from '@/core/shift-calculator/types'
import { formatShiftTime } from '@/core/shift-format/shift-format'
import { DayCards } from '@/shared/road/DayCards'
import { Icon } from '@/shared/road/Icon'
import { PageHeader } from '@/shared/road/PageHeader'
import { capitalize, formatDate, useMyShift } from '@/shared/road/shift-view'
import { scrollToFirstError } from '@/shared/utils/scroll-to-error'
import { useConfigStore } from '@/stores/config-store'
import { useUIStore } from '@/stores/ui-store'

const COLORS = [
  { value: '#D9A94A', key: 'amber' },
  { value: '#8FB8D8', key: 'blue' },
  { value: '#D98A6A', key: 'coral' },
  { value: '#9DBF7A', key: 'green' },
  { value: '#C9CEC8', key: 'gray' },
]
const PREVIEW_DAYS = 5
const MIN_HOURS = 12
const MAX_HOURS = 72
const MIN_YEAR = 2000
const MAX_YEAR = 2100

const inRange = (value: string) =>
  /^\d+$/.test(value) && Number(value) >= MIN_HOURS && Number(value) <= MAX_HOURS

/** Abre el selector del sistema también con el mouse; en el celular ya se abre al tocar. */
const openPicker = (e: React.MouseEvent<HTMLInputElement>) => {
  try {
    e.currentTarget.showPicker()
  } catch {
    // Navegador sin showPicker: el campo se puede escribir
  }
}

export default function EditShiftPage() {
  const { t } = useTranslation('shift')
  const navigate = useNavigate()
  const id = useId()
  const config = useMyShift()
  const updateConfig = useConfigStore((s) => s.updateConfig)
  const setNotice = useUIStore((s) => s.setNotice)

  const custom = typeof config.scheme === 'string' ? null : config.scheme
  const [preset, setPreset] = useState<PresetScheme | null>(
    typeof config.scheme === 'string' ? config.scheme : null
  )
  const [work, setWork] = useState(String(custom?.workHours ?? 24))
  const [rest, setRest] = useState(String(custom?.restHours ?? 24))
  const [entryTime, setEntryTime] = useState(config.entryTime)
  const [entryDay, setEntryDay] = useState(config.cycleStartDate)
  const [color, setColor] = useState(config.color)
  const [showErrors, setShowErrors] = useState(false)

  const hoursOk = preset !== null || (inRange(work) && inRange(rest))
  const entryYear = Number(entryDay.slice(0, 4))
  const dayOk = entryYear >= MIN_YEAR && entryYear <= MAX_YEAR
  const scheme: ShiftScheme = preset ?? {
    type: 'custom',
    workHours: Number(work),
    restHours: Number(rest),
  }
  const draft: ShiftConfiguration = {
    ...config,
    scheme,
    entryTime,
    cycleStartDate: entryDay,
    color,
  }
  // Un color de una versión anterior sigue disponible mientras sea el guardado
  const colors = COLORS.some((c) => c.value === config.color.toUpperCase())
    ? COLORS
    : [{ value: config.color, key: 'current' }, ...COLORS.slice(0, -1)]

  const moveHour = (delta: number) => {
    const [h, m] = entryTime.split(':')
    setEntryTime(`${String((Number(h) + delta + 24) % 24).padStart(2, '0')}:${m}`)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!hoursOk || !dayOk) {
      setShowErrors(true)
      requestAnimationFrame(scrollToFirstError)
      return
    }
    updateConfig(config.id, {
      scheme,
      entryTime,
      cycleStartDate: entryDay,
      color,
      isExample: undefined,
      isChosen: true,
    })
    setNotice(t('edit.saved'))
    navigate('/', { replace: true })
  }

  return (
    <form className="rd-edit" onSubmit={handleSubmit} noValidate>
      <PageHeader title={t('mine.change')} fallback="/config" />
      <div className="rd-body">
        <div role="group" aria-label={t('field.scheme')}>
          <p className="rd-label" aria-hidden="true">
            {t('field.scheme')}
          </p>
          <div className="rd-options is-grid">
            {PRESET_SCHEMES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={preset === s}
                onClick={() => setPreset(s)}
              >
                {s}
              </button>
            ))}
            <button type="button" aria-pressed={preset === null} onClick={() => setPreset(null)}>
              {t('edit.other')}
            </button>
          </div>
          {preset === null && (
            <div data-error={showErrors && !hoursOk ? 'true' : undefined}>
              <div className="rd-numbers">
                {(
                  [
                    ['workHours', work, setWork],
                    ['restHours', rest, setRest],
                  ] as const
                ).map(([name, value, set]) => (
                  <label key={name}>
                    {t(`field.${name}`)}
                    <input
                      inputMode="numeric"
                      value={value}
                      maxLength={2}
                      aria-invalid={showErrors && !inRange(value)}
                      aria-describedby={showErrors && !hoursOk ? `${id}-hours` : undefined}
                      onChange={(e) => set(e.target.value.trim())}
                    />
                  </label>
                ))}
              </div>
              {showErrors && !hoursOk && (
                <p id={`${id}-hours`} role="alert" className="rd-error">
                  {t('edit.hoursRange', { min: MIN_HOURS, max: MAX_HOURS })}
                </p>
              )}
            </div>
          )}
        </div>

        <div>
          <label className="rd-label" htmlFor={`${id}-time`}>
            {t('field.entryTime')}
          </label>
          <div className="rd-stepper">
            <button type="button" aria-label={t('edit.hourBefore')} onClick={() => moveHour(-1)}>
              <Icon name="minus" />
            </button>
            <div className="rd-field">
              <span aria-hidden="true">{formatShiftTime(entryTime, config.timeFormat)}</span>
              <input
                id={`${id}-time`}
                type="time"
                value={entryTime}
                onClick={openPicker}
                onChange={(e) => e.target.value && setEntryTime(e.target.value)}
              />
            </div>
            <button type="button" aria-label={t('edit.hourAfter')} onClick={() => moveHour(1)}>
              <Icon name="plus" />
            </button>
          </div>
        </div>

        <div data-error={showErrors && !dayOk ? 'true' : undefined}>
          <label className="rd-label" htmlFor={`${id}-day`}>
            {t('field.entryDay')}
          </label>
          <div className="rd-field">
            <Icon name="month" />
            <span aria-hidden="true">
              {capitalize(formatDate(entryDay, "EEE d 'de' MMMM 'de' yyyy"))}
            </span>
            <input
              id={`${id}-day`}
              type="date"
              value={entryDay}
              aria-describedby={`${id}-help`}
              aria-invalid={showErrors && !dayOk}
              onClick={openPicker}
              onChange={(e) => {
                if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) setEntryDay(e.target.value)
              }}
            />
          </div>
          <p id={`${id}-help`} className="rd-help">
            {t('edit.entryDayHelp')}
          </p>
          {showErrors && !dayOk && (
            <p role="alert" className="rd-error">
              {t('edit.dayRange', { min: MIN_YEAR, max: MAX_YEAR })}
            </p>
          )}
        </div>

        <div role="group" aria-label={t('field.color')}>
          <p className="rd-label" aria-hidden="true">
            {t('field.color')}
          </p>
          <div className="rd-swatches">
            {colors.map((c) => (
              <button
                key={c.key}
                type="button"
                aria-label={t(`color.${c.key}`)}
                aria-pressed={color.toUpperCase() === c.value.toUpperCase()}
                onClick={() => setColor(c.value)}
              >
                <i style={{ backgroundColor: c.value }} />
              </button>
            ))}
          </div>
        </div>

        {hoursOk && dayOk && (
          <div>
            <p className="rd-label">{t('edit.preview')}</p>
            <DayCards config={draft} firstDate={entryDay} count={PREVIEW_DAYS} />
          </div>
        )}
      </div>
      <div className="rd-save">
        <button type="submit" className="rd-btn is-main">
          {t('edit.save')}
        </button>
      </div>
    </form>
  )
}
