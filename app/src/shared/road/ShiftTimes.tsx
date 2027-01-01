import { useTranslation } from 'react-i18next'
import { describeShiftStatus, formatShiftTime } from '@/core/shift-format/shift-format'
import type { ShiftStatus, TimeFormat } from '@/core/shift-calculator/types'

interface ShiftTimesProps {
  status: ShiftStatus
  timeFormat: TimeFormat
  /** Cuadro del mes: horas cortas y «Libre» en lugar de «Descansas». */
  cell?: boolean
}

/** Lo que pasa en un día, en dos renglones. Amarillo: entras. Blanco: sales. */
export function ShiftTimes({ status, timeFormat, cell = false }: ShiftTimesProps) {
  const { t } = useTranslation('shift')
  const { key } = describeShiftStatus(status, timeFormat)
  const time = (value: string | undefined) =>
    value ? formatShiftTime(value, timeFormat, { cell }) : ''

  if (key === 'offDuty') return <span className="rd-line">{t(cell ? 'free' : 'resting')}</span>
  if (key === 'onDuty') return <span className="rd-line rd-in">{t(cell ? 'duty' : 'onDuty')}</span>

  const first = 'time' in status ? status.time : undefined
  if (key === 'entryExit' || key === 'exitEntry') {
    const entryFirst = key === 'entryExit'
    const second =
      status.type === 'entry'
        ? status.exitTime
        : status.type === 'exit'
          ? status.entryTime
          : undefined
    return (
      <>
        <span className={`rd-line rd-time ${entryFirst ? 'rd-in' : 'rd-out'}`}>{time(first)}</span>
        <span className={`rd-line rd-time ${entryFirst ? 'rd-out' : 'rd-in'}`}>{time(second)}</span>
      </>
    )
  }

  return (
    <span className={key === 'entry' ? 'rd-in' : 'rd-out'}>
      <span className="rd-line">{t(key === 'entry' ? 'youEnter' : 'youLeave')}</span>
      <span className="rd-line rd-time">{time(first)}</span>
    </span>
  )
}
