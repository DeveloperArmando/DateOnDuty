import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { resolveScheme } from '@/core/shift-calculator/shift-calculator'
import { formatShiftTime } from '@/core/shift-format/shift-format'
import type { TimeFormat } from '@/core/shift-calculator/types'
import { Icon } from '@/shared/road/Icon'
import { Segmented } from '@/shared/road/Segmented'
import { formatDate, schemeLabel, useMyShift } from '@/shared/road/shift-view'
import { useConfigStore } from '@/stores/config-store'
import { useThemeStore } from '@/stores/theme-store'

export default function MyShiftPage() {
  const { t } = useTranslation('shift')
  const config = useMyShift()
  const hasOthers = useConfigStore((s) => s.configs.length > 1)
  const updateConfig = useConfigStore((s) => s.updateConfig)
  const { firstDayOfWeek, setFirstDayOfWeek } = useThemeStore()
  const { workHours, restHours } = resolveScheme(config.scheme)

  return (
    <div className="rd-mine">
      <div className="rd-posts">
        <section className="rd-sign rd-entry">
          <h1 className="rd-date">{t('mine.title')}</h1>
          <p className="rd-huge">{schemeLabel(config.scheme)}</p>
          <p>{t('mine.hours', { work: workHours, rest: restHours })}</p>
        </section>
      </div>
      <div className="rd-panel">
        {config.isExample && (
          <Link to="/config/edit" className="rd-example is-inset">
            {t('exampleNotice')}
            <Icon name="right" size={22} />
          </Link>
        )}
        <Link to="/share" className="rd-btn is-main">
          <Icon name="share" />
          {t('mine.share')}
        </Link>
        <dl>
          <div>
            <dt>{t('field.entryTime')}</dt>
            <dd>{formatShiftTime(config.entryTime, config.timeFormat)}</dd>
          </div>
          <div>
            <dt>{t('field.entryDay')}</dt>
            <dd>{formatDate(config.cycleStartDate, 'EEE d MMM yyyy')}</dd>
          </div>
          <div>
            <dt>{t('field.color')}</dt>
            <dd>
              <i className="rd-swatch" style={{ backgroundColor: config.color }} />
            </dd>
          </div>
        </dl>
        <Link to="/config/edit" className="rd-btn">
          {t('mine.change')}
        </Link>
        {hasOthers && (
          <Link to="/config/choose" className="rd-btn">
            {t('choose.open')}
          </Link>
        )}
        <Segmented<TimeFormat>
          label={t('field.timeFormat')}
          value={config.timeFormat}
          onChange={(timeFormat) => updateConfig(config.id, { timeFormat })}
          options={(['24h', '12h', 'military'] as const).map((value) => ({
            value,
            label: t(`timeFormat.${value}`),
          }))}
        />
        <Segmented<0 | 1>
          label={t('field.firstDay')}
          value={firstDayOfWeek}
          onChange={setFirstDayOfWeek}
          options={[
            { value: 0, label: t('firstDay.sunday') },
            { value: 1, label: t('firstDay.monday') },
          ]}
        />
        <p className="rd-legal">
          <Link to="/privacy">{t('privacy.title')}</Link>
        </p>
      </div>
    </div>
  )
}
