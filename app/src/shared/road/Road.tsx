/** Carretera en perspectiva. Es decorativa: llena el alto que le dé su contenedor. */
export function Road() {
  const dashes = [
    [0.04, 0.1, 0.8],
    [0.17, 0.27, 1.6],
    [0.37, 0.53, 3],
    [0.68, 0.92, 5],
  ]
  return (
    <svg className="rd-road" viewBox="0 0 393 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M186 0h22L340 100H54z" fill="var(--rd-asphalt)" />
      <path d="M186 0h2L70 100H54zM206 0h2L340 100h-16z" fill="var(--rd-line)" />
      {dashes.map(([a, b, w]) => (
        <path
          key={a}
          d={`M${197 - w} ${a * 100}h${2 * w}l${(b - a) * 9} ${(b - a) * 100}h-${2 * w + (b - a) * 18}z`}
          fill="var(--rd-amber)"
        />
      ))}
    </svg>
  )
}
