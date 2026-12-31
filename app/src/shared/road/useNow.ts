import { useEffect, useState } from 'react'
import type { WallMinutes } from '@/core/shift-timeline/shift-timeline'

/** Hora local del teléfono en minutos de pared (ver `WallMinutes`). */
function readNow(): WallMinutes {
  const d = new Date()
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()) / 60_000
}

/** Hora actual; se pone al día sola y al volver a la app después de tenerla en segundo plano. */
export function useNow(): WallMinutes {
  const [now, setNow] = useState(readNow)

  useEffect(() => {
    const update = () => setNow(readNow())
    const timer = setInterval(update, 10_000)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return now
}
