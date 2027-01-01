import { useTranslation } from 'react-i18next'

/** Pantalla de último recurso: si algo falla, recargar trae la versión más reciente. */
export function ErrorPage() {
  const { t } = useTranslation('shift')
  return (
    <div className="road">
      <main className="rd-body rd-failed" role="alert">
        <h1 className="rd-huge">{t('failed.title')}</h1>
        <p>{t('failed.text')}</p>
        <button type="button" className="rd-btn is-main" onClick={() => window.location.reload()}>
          {t('failed.reload')}
        </button>
      </main>
    </div>
  )
}
