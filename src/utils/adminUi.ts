/**
 * Marca un botón como "procesando": lo deshabilita y muestra un spinner.
 * Si se pasa `text`, lo reemplaza mientras carga y lo restaura después.
 */
export function setLoading(btn: HTMLElement | null, loading: boolean, text?: string) {
	if (!btn) return
	if (btn instanceof HTMLButtonElement || btn instanceof HTMLInputElement) btn.disabled = loading
	btn.classList.toggle('is-loading', loading)
	btn.setAttribute('aria-busy', String(loading))

	if (text !== undefined) {
		if (loading) {
			btn.dataset.label ??= btn.textContent ?? ''
			btn.textContent = text
		} else if (btn.dataset.label !== undefined) {
			btn.textContent = btn.dataset.label
			delete btn.dataset.label
		}
	}
}
