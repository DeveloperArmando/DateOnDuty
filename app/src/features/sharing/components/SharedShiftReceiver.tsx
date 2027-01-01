import { useEffect, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { wallDate } from '@/core/shift-timeline/shift-timeline'
import { decodeConfig, findSharedConfig } from '@/core/url-encoder/decoder'
import { encodeConfig } from '@/core/url-encoder/encoder'
import { schemeFromPayload, useConfigStore } from '@/stores/config-store'
import { useUIStore } from '@/stores/ui-store'
import { DayCards } from '@/shared/road/DayCards'
import { Sheet } from '@/shared/road/Sheet'
import { schemeLabel, useMyShift } from '@/shared/road/shift-view'
import { useNow } from '@/shared/road/useNow'

/**
 * Recibe un turno por enlace (`#cfg=`, o `?cfg=` en los anteriores).
 * - Sin turno propio todavía: se carga directo, para que la app abra ya lista.
 * - Con turno propio: se muestra y se pregunta antes de reemplazarlo.
 * - Enlace dañado: aviso, sin tocar nada.
 */
export function SharedShiftReceiver() {
  const { search, hash } = useLocation()
  const encoded = findSharedConfig(search, hash)
  return encoded ? <Receiver encoded={encoded} /> : null
}

function Receiver({ encoded }: { encoded: string }) {
  const { t } = useTranslation('shift')
  const { t: tc } = useTranslation()
  const navigate = useNavigate()
  const config = useMyShift()
  const today = wallDate(useNow())
  const replaceDefault = useConfigStore((s) => s.replaceDefault)
  const setNotice = useUIStore((s) => s.setNotice)

  const payload = useMemo(() => {
    try {
      return decodeConfig(encoded)
    } catch {
      return null
    }
  }, [encoded])

  const received = payload && {
    ...config,
    scheme: schemeFromPayload(payload.s),
    entryTime: payload.e,
    cycleStartDate: payload.d,
    color: payload.c,
  }
  const isSame = received !== null && encodeConfig(received) === encodeConfig(config)
  const loadsDirectly = received !== null && (config.isExample === true || isSame)

  useEffect(() => {
    if (payload && !loadsDirectly) return
    if (payload) replaceDefault(payload)
    setNotice(payload ? t('received.loaded') : tc('invalidLink'))
    navigate('/', { replace: true })
  }, [payload, loadsDirectly, replaceDefault, setNotice, navigate, t, tc])

  if (!received || loadsDirectly) return null

  const close = () => navigate('/', { replace: true })

  return (
    <Sheet title={t('received.title')} onClose={close}>
      <p className="rd-huge">{schemeLabel(received.scheme)}</p>
      <DayCards config={received} firstDate={today} count={3} />
      <button
        type="button"
        className="rd-btn is-main"
        onClick={() => {
          replaceDefault(payload!)
          setNotice(t('received.loaded'))
          close()
        }}
      >
        {t('received.keep')}
      </button>
      <button type="button" className="rd-btn" onClick={close}>
        {t('received.discard')}
      </button>
      <p className="rd-help">{t('received.warning')}</p>
    </Sheet>
  )
}
