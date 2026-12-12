/**
 * Iconos de la landing. El valor guardado puede ser de 3 librerías:
 *  - Font Awesome: "fas fa-star", "fab fa-github"…
 *  - Tabler:       "ti ti-rocket"
 *  - Feather:      "feather:rocket"  (se pinta con mask-image sobre el SVG)
 */
export const FEATHER_VERSION = '4.29.2'
export const TABLER_VERSION = '3.57.0'

export const FEATHER_PREFIX = 'feather:'

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export const featherUrl = (name: string) =>
	`https://cdn.jsdelivr.net/npm/feather-icons@${FEATHER_VERSION}/dist/icons/${encodeURIComponent(name)}.svg`

/** HTML de un `<i>` para el valor de icono guardado. `extraClass` se añade al elemento. */
export function renderIcon(value: string | undefined | null, extraClass = ''): string {
	const v = (value ?? '').trim()
	const extra = extraClass ? ` ${esc(extraClass)}` : ''

	if (v.startsWith(FEATHER_PREFIX)) {
		const name = v.slice(FEATHER_PREFIX.length).trim().toLowerCase().replace(/[^a-z0-9-]/g, '')
		return `<i class="fe${extra}" style="--fe-icon:url('${featherUrl(name)}')" aria-hidden="true"></i>`
	}
	return `<i class="${esc(v)}${extra}" aria-hidden="true"></i>`
}
