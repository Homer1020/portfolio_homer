export type MockupFrame = 'mac-light' | 'mac-dark' | 'windows-light' | 'windows-dark' | 'none'
export type MockupShadow = 'none' | 'soft' | 'strong'
/** Lados por los que la ventana "sangra" hasta el borde de la tarjeta (sin padding ni esquinas redondeadas) */
export type MockupBleed = 'none' | 'bottom' | 'right' | 'bottom-right'

export interface MockupConfig {
  id: string
  name: string
  isDefault: boolean
  order: number
  /** colores del degradado (1 = sólido) */
  colors: string[]
  angle: number
  frame: MockupFrame
  /** mostrar el título en la barra de la ventana */
  showTitle: boolean
  /** padding del fondo, en % del ancho */
  padding: number
  radius: number
  bleed: MockupBleed
  shadow: MockupShadow
  aspect: '3/2' | '16/10' | '16/9' | '4/3'
}

export const FRAME_LABELS: Record<MockupFrame, string> = {
  'mac-light': 'Mac claro',
  'mac-dark': 'Mac oscuro',
  'windows-light': 'Windows claro',
  'windows-dark': 'Windows oscuro',
  none: 'Sin ventana',
}

const LEGACY_FRAMES: Record<string, MockupFrame> = {
  'browser-light': 'mac-light',
  'browser-dark': 'mac-dark',
  'browser-minimal': 'mac-light',
}

const base = { isDefault: false, showTitle: false, padding: 7, radius: 4, bleed: 'bottom' as MockupBleed, shadow: 'strong' as MockupShadow, aspect: '3/2' as const }

export const DEFAULT_MOCKUPS: MockupConfig[] = [
  { ...base, id: 'atardecer', name: 'Atardecer (Mac oscuro)', isDefault: true, order: 1, colors: ['#4c2fbf', '#2a6fe8', '#ff9a4d'], angle: 135, frame: 'mac-dark' },
  { ...base, id: 'violeta', name: 'Violeta (Windows claro)', order: 2, colors: ['#6d28d9', '#c084fc'], angle: 145, frame: 'windows-light', showTitle: true },
  { ...base, id: 'oceano', name: 'Océano (Windows oscuro)', order: 3, colors: ['#0f2027', '#203a43', '#2c97c7'], angle: 160, frame: 'windows-dark' },
  { ...base, id: 'menta', name: 'Menta (Mac con título)', order: 4, colors: ['#0f9b8e', '#7be0c3'], angle: 135, frame: 'mac-light', showTitle: true },
  { ...base, id: 'sin-ventana', name: 'Sin ventana', order: 5, colors: ['#f472b6', '#fb923c'], angle: 120, frame: 'none', radius: 6, bleed: 'none' },
  { ...base, id: 'neutro', name: 'Neutro sólido', order: 6, colors: ['#e5e7eb'], angle: 0, frame: 'mac-light', shadow: 'soft' },
]

export const toMockup = (id: string, data: Record<string, any>): MockupConfig => ({
  id,
  name: data.name ?? '',
  isDefault: !!data.isDefault,
  order: data.order ?? 0,
  colors: Array.isArray(data.colors) && data.colors.length ? data.colors : ['#4c2fbf', '#ff9a4d'],
  angle: data.angle ?? 135,
  frame: (LEGACY_FRAMES[data.frame] ?? data.frame ?? 'mac-dark') as MockupFrame,
  showTitle: data.showTitle ?? false,
  padding: data.padding ?? 9,
  // `corner` reemplaza al antiguo `radius` (que valía 10 por defecto): las plantillas viejas pasan a 4px
  radius: data.corner ?? 4,
  bleed: (data.bleed ?? 'bottom') as MockupBleed,
  shadow: data.shadow ?? 'strong',
  aspect: data.aspect ?? '3/2',
})

export const resolveMockups = (rows: MockupConfig[] = []): MockupConfig[] =>
  [...(rows.length ? rows : DEFAULT_MOCKUPS)].sort((a, b) => a.order - b.order)

export const resolveMockup = (mockupId: string | undefined, mockups: MockupConfig[]): MockupConfig =>
  mockups.find((m) => m.id === mockupId) ?? mockups.find((m) => m.isDefault) ?? mockups[0] ?? DEFAULT_MOCKUPS[0]

export const mockupBackground = (m: Pick<MockupConfig, 'colors' | 'angle'>): string =>
  m.colors.length === 1 ? m.colors[0] : `linear-gradient(${m.angle}deg, ${m.colors.join(', ')})`

const SHADOWS: Record<MockupShadow, string> = {
  none: 'none',
  soft: '0 6px 16px rgba(0,0,0,.18)',
  strong: '0 18px 40px rgba(0,0,0,.45)',
}

/** CSS vars inline para el contenedor .mockup */
export const mockupVars = (m: MockupConfig): string =>
  `--mk-bg:${mockupBackground(m)};--mk-pad:${m.padding}%;--mk-radius:${m.radius}px;--mk-aspect:${m.aspect};--mk-shadow:${SHADOWS[m.shadow]}`

export const mockupClass = (m: MockupConfig): string =>
  `mockup mockup--${m.frame}${m.bleed !== 'none' ? ` mockup--bleed-${m.bleed}` : ''}`

const esc = (v: string): string =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Barra de ventana minimalista (Mac / Windows). Vacía si no hay ventana. */
export const chromeHtml = (frame: MockupFrame, title: string, showTitle = false): string => {
  if (frame === 'none') return ''
  const t = showTitle && title ? `<span class="mockup__title">${esc(title)}</span>` : ''
  if (frame.startsWith('windows')) {
    return `<div class="mockup__bar">${t}<span class="mockup__winctl"><i class="min"></i><i class="max"></i><i class="close"></i></span></div>`
  }
  return `<div class="mockup__bar"><span class="mockup__dots"><i></i><i></i><i></i></span>${t}</div>`
}

/** Markup equivalente a Mockup.astro, para previews en el admin. */
export const mockupHtml = (m: MockupConfig, image: string, alt = '', title = ''): string =>
  `<div class="${mockupClass(m)}" style="${mockupVars(m)}"><div class="mockup__stage"><div class="mockup__window">${chromeHtml(m.frame, title, m.showTitle)}<img class="mockup__img" src="${esc(image)}" alt="${esc(alt)}" loading="lazy" /></div></div></div>`
