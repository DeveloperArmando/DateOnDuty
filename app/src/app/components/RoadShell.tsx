import { useEffect } from 'react'
import { NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/road/Icon'
import type { IconName } from '@/shared/road/Icon'
import { useUIStore } from '@/stores/ui-store'

const TABS: { to: string; icon: IconName; key: string }[] = [
  { to: '/', icon: 'today', key: 'nav.today' },
  { to: '/month', icon: 'month', key: 'nav.month' },
  { to: '/search', icon: 'search', key: 'nav.search' },
  { to: '/config', icon: 'person', key: 'nav.myShift' },
]

/** Estas pantallas tienen su propio botón de volver y no llevan la barra inferior. */
const WITHOUT_TABS = ['/config/edit', '/config/choose', '/share', '/privacy']

/** Armazón de la app: contenido y barra inferior, a la medida de un celular. */
export function RoadShell() {
  const { t } = useTranslation('shift')
  const { pathname } = useLocation()
  const { notice, setNotice } = useUIStore()
  const showTabs = !WITHOUT_TABS.includes(pathname)

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 2600)
    return () => clearTimeout(timer)
  }, [notice, setNotice])

  return (
    <div className={`road ${showTabs ? 'has-tabs' : ''}`}>
      <main>
        <Outlet />
      </main>
      <div role="status" className="rd-notice-box">
        {notice && <p className="rd-notice">{notice}</p>}
      </div>
      {showTabs && (
        <nav className="rd-tabs" aria-label={t('nav.label')}>
          {TABS.map(({ to, icon, key }) => (
            <NavLink key={to} to={to} end>
              <Icon name={icon} />
              <span>{t(key)}</span>
            </NavLink>
          ))}
        </nav>
      )}
      <ScrollRestoration />
    </div>
  )
}
