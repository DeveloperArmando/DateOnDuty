const PATHS = {
  today: 'M12 3v3M12 18v3M3 12h3M18 12h3M16.500 12a4.500 4.500 0 1 1-9 0a4.500 4.500 0 0 1 9 0',
  month: 'M4 6h16v14H4zM4 11h16M9 3v4M15 3v4',
  search: 'M17 10.500a6.500 6.500 0 1 1-13 0a6.500 6.500 0 0 1 13 0M15.500 15.500L21 21',
  person:
    'M16 8a4 4 0 1 1-8 0a4 4 0 0 1 8 0M4.500 20.500c0-4.500 3.500-7 7.500-7s7.500 2.500 7.500 7',
  share: 'M12 15V3M7.500 7.500L12 3l4.500 4.500M5 12v8h14v-8',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
