import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from './Icon'

interface SheetProps {
  title: string
  onClose: () => void
  children: React.ReactNode
}

/** Hoja que sube desde abajo. `<dialog>` ya encierra el foco y cierra con Escape. */
export function Sheet({ title, onClose, children }: SheetProps) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    // El foco empieza en el título, para que el lector de pantalla lo diga primero
    dialog?.querySelector('h2')?.focus()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="rd-sheet"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div>
        <header>
          <h2 tabIndex={-1}>{title}</h2>
          <button type="button" aria-label={t('close')} onClick={onClose}>
            <Icon name="close" size={28} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
