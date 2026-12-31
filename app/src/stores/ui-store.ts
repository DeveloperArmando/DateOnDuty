import { create } from 'zustand'

// ─── Interface ────────────────────────────────────────────────────────────────

interface UIStore {
  currentMonth: number // 0–11
  currentYear: number
  /** El mes a la vista es el actual, no uno elegido: debe avanzar con el calendario. */
  followsToday: boolean
  /** Fecha del día expandido en vista detalle, o null si está cerrado. */
  expandedDay: string | null // "YYYY-MM-DD"
  helpActive: boolean

  /** Avanza o retrocede N meses, ajustando el año automáticamente. */
  navigateMonth: (delta: number) => void
  /** Avanza o retrocede N años sin cambiar el mes. */
  navigateYear: (delta: number) => void
  /** Regresa al mes y año actual del sistema. */
  goToToday: () => void
  /** Abre o cierra la vista expandida de un día (null para cerrar). */
  setExpandedDay: (date: string | null) => void
  /** Activa/desactiva el overlay de ayuda. */
  toggleHelp: () => void
  /** Cierra el overlay de ayuda (idempotente: seguro ante un doble cierre). */
  closeHelp: () => void
  /** Salta directamente a un mes y año concretos (usado desde Search). */
  setViewDate: (year: number, month: number) => void
  /** Marca el inicio del onboarding para que el timer de ConfigBanner sobreviva navegaciones. */
  onboardingStartTime: number | null
  /** Aviso breve que muestra el armazón ("Turno guardado"), o null. */
  notice: string | null
  setNotice: (notice: string | null) => void
  setOnboardingStartTime: (time: number) => void
}

// ─── Store ────────────────────────────────────────────────────────────────────

function viewOf(date: Date) {
  const now = new Date()
  const [currentMonth, currentYear] = [date.getMonth(), date.getFullYear()]
  return {
    currentMonth,
    currentYear,
    followsToday: currentMonth === now.getMonth() && currentYear === now.getFullYear(),
  }
}

// ui-store NO usa persist — el estado es transitorio por sesión.
export const useUIStore = create<UIStore>()((set) => {
  return {
    ...viewOf(new Date()),
    expandedDay: null,
    helpActive: false,
    onboardingStartTime: null,
    notice: null,
    setNotice: (notice) => set({ notice }),

    navigateMonth: (delta) =>
      set((state) => {
        // Date constructor normaliza automáticamente (ej: mes 13 → enero del año siguiente)
        const from = state.followsToday ? viewOf(new Date()) : state
        return viewOf(new Date(from.currentYear, from.currentMonth + delta))
      }),

    navigateYear: (delta) =>
      set((state) => viewOf(new Date(state.currentYear + delta, state.currentMonth))),

    goToToday: () => set(viewOf(new Date())),

    setExpandedDay: (expandedDay) => set({ expandedDay }),

    toggleHelp: () => set((state) => ({ helpActive: !state.helpActive })),

    closeHelp: () => set({ helpActive: false }),

    setViewDate: (year, month) => set(viewOf(new Date(year, month))),

    setOnboardingStartTime: (time) => set({ onboardingStartTime: time }),
  }
})
