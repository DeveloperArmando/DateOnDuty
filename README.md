# DateOnDuty

[![CI](https://github.com/DeveloperArmando/DateOnDuty/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/DeveloperArmando/DateOnDuty/actions/workflows/ci.yml)

App web para personas con **turnos rotativos** (24x48, 12x36, 12x24, 48x48 o un esquema propio). Responde dos preguntas: *¿qué me toca hoy?* y *¿qué me toca el día X?*

**[Abrir la app](https://dateonduty.pages.dev)** · sin cuenta, gratis, pensada para el celular

<p>
  <img src="docs/capturas/hoy.png" width="250" alt="Pantalla Hoy: un letrero de carretera indica si hoy se entra, a qué hora y qué sigue en los próximos días">
  <img src="docs/capturas/mes.png" width="250" alt="Pantalla Mes: calendario con las horas de entrada y salida de cada día">
  <img src="docs/capturas/buscar.png" width="250" alt="Pantalla Buscar: ruedas de día, mes y año con el turno de la fecha elegida">
</p>

> **In English:** a mobile-first web app that tells rotating-shift workers whether they work on any given date. Built with React and TypeScript, with no backend. The shift engine is a pure, tested function. The project was developed with Claude Code from written specs and a public decision log.

## Qué demuestra este proyecto

- **Lógica separada de la interfaz.** El motor de turnos es una función pura, sin React ni navegador, y calcula cualquier fecha en tiempo constante.
- **Pruebas que protegen el comportamiento.** Una de ellas compara el motor con el de la primera versión, día por día, de 2020 a 2030.
- **Decisiones por escrito.** Cada decisión de producto o arquitectura tiene su razón y sus consecuencias en el [registro](docs/DOD_DECISIONS_LOG.md).
- **Desarrollo con agentes de IA**, con roles, skills y especificaciones versionados. [Cómo se trabajó](#construido-con-asistencia-de-ia).

La app no usa modelos de IA: la IA se usó para construirla.

## Qué hace

- **Hoy:** un letrero de carretera dice si entras, sales o descansas, cuánto falta y qué sigue.
- **Mes:** un cuadro por día con sus horas. El turno que cruza la medianoche une sus dos cuadros.
- **Buscar:** eliges una fecha con ruedas o atajos y ves qué te toca.
- **Mi turno:** cambias esquema, hora y día de entrada, color y formato de hora.
- **Compartir:** un enlace lleva tu turno a otra persona, que puede guardarlo como suyo. No necesita cuenta.

El turno se guarda en el navegador. En el enlace viaja después de `#`, una parte de la dirección que el navegador no envía al servidor. Quien tenga el enlace sí puede leerlo.

**Límites actuales:** muestra el turno de una sola persona, no registra faltas ni vacaciones y está solo en español. Falta el formulario de comentarios. El código conserva, sin ruta, las pantallas de la versión anterior para varias personas.

## Cómo se calcula un turno

```
ciclo      = horas de trabajo + horas de descanso
origen     = fecha de inicio del ciclo + hora de entrada
posición   = (minutos entre el origen y las 00:00 del día consultado) mod ciclo
```

La posición dice si ese día hay entrada, salida, ambas, turno completo o descanso. No se recorren los días uno por uno, y las fechas anteriores al origen funcionan igual. Todo se calcula en UTC para que el horario de verano no mueva los turnos.

El código está en [`shift-calculator.ts`](app/src/core/shift-calculator/shift-calculator.ts) y sus pruebas en [`shift-calculator.test.ts`](app/src/core/shift-calculator/shift-calculator.test.ts).

## Arquitectura

```
UI (componentes)  →  Estado (Zustand + localStorage)  →  Core (funciones puras)
```

Las dependencias van en un solo sentido. **Stack:** React 19, TypeScript estricto, Vite 7, Tailwind CSS 4, Zustand 5, React Router 7, react-i18next, date-fns y Vitest. GitHub Actions revisa cada push, y Cloudflare Pages publica producción y una vista previa por rama.

```
app/src/
├── core/        Motor de turnos, formato de horas, enlaces y datos guardados
├── stores/      Estado global y persistencia
├── features/    Pantallas: today, month, search, my-shift, sharing, legal
├── shared/      Componentes y utilidades comunes
└── i18n/        Textos de la interfaz
docs/            Requisitos, arquitectura, decisiones y diseño
.claude/         Agentes y skills de Claude Code
```

## De la v1 a la v2

La [primera versión](https://github.com/DeveloperArmando/calendario-de-turno-laboral) era una página en HTML, CSS y JavaScript con un solo rol fijo en el código.

| | v1 | v2 |
|---|---|---|
| Esquemas | Solo 24x48 | Cuatro predeterminados y uno propio de 12 a 72 h |
| Fecha de inicio | Fija en el código | La elige cada persona |
| Horas de entrada y salida | No | Sí, también al cruzar la medianoche |
| Consultar una fecha | Recorrer el año | Búsqueda directa |
| Compartir | No | Por enlace |
| Pruebas automáticas | No | Sí |

## Construido con asistencia de IA

La mayor parte del código se escribió con Claude Code, y los commits lo indican como coautor. Yo definí el producto, tomé las decisiones y probé los resultados.

1. **Especificar.** La primera versión partió de [requisitos](docs/DateOnDuty_PRD_v2.md), [arquitectura](docs/DateOnDuty_Architecture_v1.md) y [especificaciones por componente](docs/design/component-specs).
2. **Delimitar.** [Agentes](.claude/agents) con un rol y un alcance, y [skills](.claude/skills) para tareas repetidas, como especificar o implementar un componente.
3. **Recordar.** El [registro de decisiones](docs/DOD_DECISIONS_LOG.md) evita que una persona o un agente reabra un tema sin conocer su razón.
4. **Verificar.** Lint, formato, pruebas y compilación en cada push, además de revisión en el navegador.

**Qué falló y qué cambió.** Una auditoría, también asistida por IA, encontró que los turnos de 12 horas perdían la hora de salida y que dos pruebas verificaban algo distinto de lo que decía su título. El [PR #5](https://github.com/DeveloperArmando/DateOnDuty/pull/5) corrigió el motor y agregó la comparación con la v1. La lección: que las pruebas pasen no basta; también hay que revisar qué comprueban.

El rediseño actual siguió un camino más corto: sus decisiones están en el registro (D-051 en adelante), sin especificaciones por pantalla. El [índice de documentos](docs/README.md) dice cuáles siguen vigentes.

## Desarrollo

Requiere Node 22.

```bash
cd app
npm ci
npm run dev      # http://localhost:5173
npm run test
npm run lint
npm run build    # revisa los tipos y compila
```

## Licencia

[MIT](LICENSE). La letra Overpass conserva su licencia, la [SIL Open Font License](app/src/assets/fonts/OFL-overpass.txt).
