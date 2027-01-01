import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { monthOptions, yearOptions } from '@/shared/road/date-wheels'
import { Sheet } from '@/shared/road/Sheet'
import { formatDate } from '@/shared/road/shift-view'
import { Wheel } from '@/shared/road/Wheel'

interface MonthPickerProps {
  year: number
  /** 0–11, como en `ui-store`. */
  month: number
  onPick: (year: number, month: number) => void
  onClose: () => void
}

export function MonthPicker({ year, month, onPick, onClose }: MonthPickerProps) {
  const { t } = useTranslation('shift')
  const [y, setY] = useState(year)
  const [m, setM] = useState(month + 1)
  const months = useMemo(() => monthOptions('MMMM'), [])
  const years = useMemo(() => yearOptions(year), [year])

  return (
    <Sheet title={t('month.goTo')} onClose={onClose}>
      <div className="rd-wheels is-two">
        <Wheel label={t('wheel.month')} options={months} value={m} onChange={setM} loop />
        <Wheel label={t('wheel.year')} options={years} value={y} onChange={setY} />
      </div>
      <button type="button" className="rd-btn is-main" onClick={() => onPick(y, m - 1)}>
        {t('month.show', {
          month: formatDate(`${y}-${String(m).padStart(2, '0')}-01`, 'MMMM yyyy'),
        })}
      </button>
    </Sheet>
  )
}
