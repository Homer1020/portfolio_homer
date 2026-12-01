import type { StatsContent, WhyMeContent, ProcessContent, ServicesContent } from '../types'

export const statsDefaults: StatsContent = {
	items: [
		{ icon: 'fas fa-briefcase', value: 5, suffix: '+', label: 'Años de experiencia' },
		{ icon: 'fas fa-folder-open', value: 30, suffix: '+', label: 'Proyectos entregados' },
		{ icon: 'fas fa-layer-group', value: 15, suffix: '+', label: 'Tecnologías' },
		{ icon: 'fas fa-handshake', value: 100, suffix: '%', label: 'Compromiso' },
	],
}

export const whyMeDefaults: WhyMeContent = {
	badge: 'Por qué yo',
	title: 'Trabajemos juntos',
	image: 'https://placehold.co/600x500',
	reasons: [
		{ icon: 'fas fa-comments', title: 'Comunicación clara', text: 'Sabrás en qué punto está tu proyecto en todo momento.' },
		{ icon: 'fas fa-list-check', title: 'Entregas por etapas', text: 'Avances visibles y feedback continuo, sin sorpresas.' },
		{ icon: 'fas fa-code', title: 'Código mantenible', text: 'Buenas prácticas para que tu proyecto escale sin dolor.' },
		{ icon: 'fas fa-life-ring', title: 'Soporte posterior', text: 'Te acompaño después del lanzamiento.' },
	],
}

export const processDefaults: ProcessContent = {
	badge: 'Proceso',
	title: 'Así trabajamos juntos',
	steps: [
		{ icon: 'fas fa-comments', title: 'Brief', text: 'Hablamos de tu idea, objetivos y alcance.' },
		{ icon: 'fas fa-file-signature', title: 'Propuesta', text: 'Te presento plan, tiempos y presupuesto claros.' },
		{ icon: 'fas fa-code', title: 'Desarrollo', text: 'Construyo por etapas, con entregas y feedback continuo.' },
		{ icon: 'fas fa-rocket', title: 'Entrega y soporte', text: 'Publicamos y te acompaño después del lanzamiento.' },
	],
}

export const servicesDefaults: ServicesContent = {
	badge: 'Servicios',
	title: 'Lo que puedo hacer por ti',
	featured: {
		title: 'Desarrollo web a medida',
		text: 'Creo sitios y aplicaciones web rápidos, adaptables y optimizados para SEO, pensados para tu negocio y listos para crecer contigo.',
		points: [
			'Diseño responsive y con identidad propia',
			'Optimizado para velocidad y posicionamiento SEO',
			'Panel para que administres tu contenido',
			'Acompañamiento desde la idea hasta el lanzamiento',
		],
		image: 'https://placehold.co/640x420',
		tag: 'Más solicitado',
		chip: 'Entrega ágil',
		ctaLabel: 'Cotiza tu proyecto',
	},
	items: [
		{ icon: 'fas fa-server', title: 'Apps, SaaS y APIs', text: 'Plataformas escalables con backend sólido, autenticación, paneles de administración y APIs.' },
		{ icon: 'fas fa-cart-shopping', title: 'E-commerce e integraciones', text: 'Tiendas online, pasarelas de pago y conexión con los servicios que ya usas.' },
		{ icon: 'fas fa-gauge-high', title: 'Optimización y mantenimiento', text: 'Mejoro rendimiento, corrijo errores y mantengo tu proyecto actualizado y seguro.' },
	],
}

/** Mezcla lo guardado en Firestore con los defaults (arrays vacíos/ausentes → default). */
export function mergeSection<T extends Record<string, any>>(defaults: T, saved: any): T {
	if (!saved || typeof saved !== 'object') return structuredClone(defaults)
	const out: any = structuredClone(defaults)
	for (const k of Object.keys(defaults)) {
		const d = (defaults as any)[k]
		const v = saved[k]
		if (Array.isArray(d)) {
			if (Array.isArray(v) && v.length > 0) out[k] = v
		} else if (d && typeof d === 'object') {
			out[k] = mergeSection(d, v)
		} else if (v !== undefined && v !== null && v !== '') {
			out[k] = v
		}
	}
	return out
}
