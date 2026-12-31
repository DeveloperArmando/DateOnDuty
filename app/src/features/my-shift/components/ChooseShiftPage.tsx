import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { wallDate } from '@/core/shift-timeline/shift-timeline'
import { DayCards } from '@/shared/road/DayCards'
import { PageHeader } from '@/shared/road/PageHeader'
import { schemeLabel } from '@/shared/road/shift-view'
import { useNow } from '@/shared/road/useNow'
import { useConfigStore } from '@/stores/config-store'
import { useUIStore } from '@/stores/ui-store'

/** Versiones anteriores permitían guardar varios turnos: aquí la persona dice cuál es el suyo. */
export default function ChooseShiftPage() {
  const { t } = useTranslation('shift')
  const navigate = useNavigate()
  const today = wallDate(useNow())
  const { configs, chooseShift } = useConfigStore()
  const setNotice = useUIStore((s) => s.setNotice)

  const choose = (id: string) => {
    chooseShift(id, t('choose.previous'))
    setNotice(t('choose.done'))
    navigate('/', { replace: true })
  }

  return (
    <div>
      <PageHeader title={t('choose.title')} fallback="/config" />
      <div className="rd-body rd-choose">
        <p>{t('choose.help')}</p>
        {configs.map((config) => {
          const name = config.name ?? t('choose.current')
          return (
            <section key={config.id} aria-label={name}>
              <h2>
                <span className="truncate" title={name}>
                  {name}
                </span>
                <span className="rd-plate">{schemeLabel(config.scheme)}</span>
              </h2>
              <DayCards config={config} firstDate={today} count={3} />
              <button type="button" className="rd-btn" onClick={() => choose(config.id)}>
                {t('choose.mine')}
              </button>
            </section>
          )
        })}
      </div>
    </div>
  )
}
