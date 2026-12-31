import { useTranslation } from 'react-i18next'
import { Icon } from './Icon'
import { useGoBack } from './useGoBack'

interface PageHeaderProps {
  title: string
  /** A dónde volver si la página se abrió directo, sin historial dentro de la app. */
  fallback: string
}

export function PageHeader({ title, fallback }: PageHeaderProps) {
  const { t } = useTranslation()
  const goBack = useGoBack(fallback)

  return (
    <header className="rd-header">
      <button type="button" aria-label={t('back')} onClick={goBack}>
        <Icon name="left" size={28} />
      </button>
      <h1>{title}</h1>
    </header>
  )
}
