import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { wallDate } from '@/core/shift-timeline/shift-timeline'
import { encodeConfig } from '@/core/url-encoder/encoder'
import { DayCards } from '@/shared/road/DayCards'
import { Icon } from '@/shared/road/Icon'
import { PageHeader } from '@/shared/road/PageHeader'
import { schemeLabel, useMyShift } from '@/shared/road/shift-view'
import { useNow } from '@/shared/road/useNow'
import { useUIStore } from '@/stores/ui-store'

export default function SharePage() {
  const { t } = useTranslation('shift')
  const config = useMyShift()
  const today = wallDate(useNow())
  const setNotice = useUIStore((s) => s.setNotice)

  const url = `${window.location.origin}/#cfg=${encodeURIComponent(encodeConfig(config))}`
  const message = t('sharePage.message', { scheme: schemeLabel(config.scheme), url })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setNotice(t('sharePage.copied'))
    } catch {
      setNotice(t('sharePage.copyFailed'))
    }
  }

  return (
    <div className="rd-share-page">
      <PageHeader title={t('sharePage.title')} fallback="/" />
      <div className="rd-posts">
        <section className="rd-sign rd-entry">
          <p className="rd-date">{t('mine.title')}</p>
          <p className="rd-huge">{schemeLabel(config.scheme)}</p>
          <DayCards config={config} firstDate={today} count={3} />
        </section>
      </div>
      <div className="rd-panel">
        {config.isExample && (
          <Link to="/config/edit" className="rd-example is-inset">
            {t('exampleNotice')}
            <Icon name="right" size={22} />
          </Link>
        )}
        <p>{t('sharePage.help')}</p>
        <a
          className="rd-btn is-main"
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="share" />
          {t('sharePage.whatsapp')}
        </a>
        <button type="button" className="rd-btn" onClick={copy}>
          {t('sharePage.copy')}
        </button>
      </div>
    </div>
  )
}
