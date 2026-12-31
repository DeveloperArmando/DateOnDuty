import { useLocation, useNavigate } from 'react-router-dom'

/** Vuelve a la pantalla anterior; si la página se abrió directo, va a `fallback`. */
export function useGoBack(fallback: string) {
  const navigate = useNavigate()
  const { key } = useLocation()
  return () => (key === 'default' ? navigate(fallback) : navigate(-1))
}
