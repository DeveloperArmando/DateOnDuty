const KEY = 'dod-reloaded-at'
const MIN_GAP_MS = 10_000

/**
 * Al publicar una versión nueva, una pestaña abierta pide archivos que ya no existen.
 * Se recarga sola una vez; si vuelve a fallar enseguida, se muestra la pantalla de error.
 */
export function reloadOnUpdate() {
  window.addEventListener('vite:preloadError', (event) => {
    try {
      if (Date.now() - Number(sessionStorage.getItem(KEY)) < MIN_GAP_MS) return
      sessionStorage.setItem(KEY, String(Date.now()))
    } catch {
      return // Sin sessionStorage no se puede evitar un ciclo de recargas
    }
    event.preventDefault()
    window.location.reload()
  })
}
