import type { APIRoute } from 'astro'
import { serverAuth } from '../../../config/firebase-server'
import tablerCss from '@tabler/icons-webfont/dist/tabler-icons.min.css?raw'
import faYml from '@fortawesome/fontawesome-free/metadata/icons.yml?raw'
import feather from 'feather-icons/dist/icons.json'

/** Catálogos de iconos para el selector del admin (se calculan una sola vez). */
let cache: { fa: string[]; tabler: string[]; feather: string[] } | null = null

function parseFontAwesome(yml: string): string[] {
	const out: string[] = []
	let name = ''
	let inStyles = false
	let styles: string[] = []
	const flush = () => {
		if (!name) return
		const s = styles.includes('brands') ? 'fab' : styles.includes('solid') ? 'fas' : styles.includes('regular') ? 'far' : ''
		if (s) out.push(`${s} fa-${name}`)
	}
	for (const line of yml.split(/\r?\n/)) {
		const top = line.match(/^'?([a-z0-9-]+)'?:\s*$/)
		if (top) {
			flush()
			name = top[1]
			styles = []
			inStyles = false
			continue
		}
		if (/^ {2}styles:/.test(line)) inStyles = true
		else if (/^ {2}\S/.test(line)) inStyles = false
		else if (inStyles) {
			const m = line.match(/^ {4}- (\w+)/)
			if (m) styles.push(m[1])
		}
	}
	flush()
	return out
}

function getCatalog() {
	if (cache) return cache
	const tabler = Array.from(new Set(Array.from(tablerCss.matchAll(/\.ti-([a-z0-9-]+):before/g), (m) => `ti ti-${m[1]}`)))
	cache = {
		fa: parseFontAwesome(faYml),
		tabler,
		feather: Object.keys(feather as Record<string, string>).map((n) => `feather:${n}`),
	}
	return cache
}

export const GET: APIRoute = async ({ cookies }) => {
	const sessionCookie = cookies.get('__session')?.value
	if (!sessionCookie) return new Response('Unauthorized', { status: 401 })
	try {
		await serverAuth.verifySessionCookie(sessionCookie, true)
	} catch {
		return new Response('Unauthorized', { status: 401 })
	}

	return new Response(JSON.stringify(getCatalog()), {
		status: 200,
		headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, max-age=86400' },
	})
}
