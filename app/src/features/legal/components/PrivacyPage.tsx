import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/road/PageHeader'
import { useGoBack } from '@/shared/road/useGoBack'

const SECTIONS = ['phone', 'link', 'rules', 'technical', 'support'] as const

export default function PrivacyPage() {
  const { t } = useTranslation('shift')
  const goBack = useGoBack('/config')

  return (
    <div>
      <PageHeader title={t('privacy.title')} fallback="/config" />
      <div className="rd-body rd-text">
        <p>{t('privacy.intro')}</p>
        {SECTIONS.map((key) => (
          <section key={key}>
            <h2>{t(`privacy.${key}.title`)}</h2>
            <p>{t(`privacy.${key}.text`)}</p>
          </section>
        ))}
        <p>{t('privacy.updated')}</p>
        <button type="button" className="rd-btn" onClick={goBack}>
          {t('privacy.back')}
        </button>
      </div>
    </div>
  )
}
