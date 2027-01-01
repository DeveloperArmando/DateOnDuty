import { useNavigate } from 'react-router-dom'

/** Vuelve a la pantalla anterior; si la página se abrió directo, va a `fallback`. */
export function useGoBack(fallback: string) {
  const navigate = useNavigate()
  return () => {
    // `idx` es la posición que React Router guarda en el historial; 0 = no hay a dónde volver
    const { idx } = (window.history.state ?? {}) as { idx?: number }
    if (idx) navigate(-1)
    else navigate(fallback, { replace: true })
  }
}
