import type { LocalizedText } from 'types/index'

/** The parts of the work, in the order I took them on; named and colored as in the Scope section. */
export const PARTS = [
	{ key: 'interface', tone: 'sea' },
	{ key: 'backend', tone: 'medianera' },
	{ key: 'release', tone: 'bitacora' },
	{ key: 'product', tone: 'medano' }
] as const

type Stage = { years: LocalizedText; name: string; work: LocalizedText }

/** Where I have been, in order. Each stage adds the next part of the work to the ones before. */
const path: Stage[] = [
	{
		years: { en: '2022 – 2024', es: '2022 – 2024' },
		name: 'Seekr',
		work: {
			en: 'I learned the craft in a team, making interfaces for news and podcasts backed by AI.',
			es: 'Aprendí el oficio en equipo, con interfaces para noticias y podcasts con IA detrás.'
		}
	},
	{
		years: { en: '2024 – 2025', es: '2024 – 2025' },
		name: 'Darwin Evolution',
		work: {
			en: 'I started on the interface and took on the backend too, in a traceability platform for several companies.',
			es: 'Empecé por la interfaz y sumé el backend, en una plataforma de trazabilidad entre empresas.'
		}
	},
	{
		years: { en: '2026', es: '2026' },
		name: 'Seekr',
		work: {
			en: 'I came back to build their fine-tuning platform and helped shape how the team works with coding agents.',
			es: 'Volví para desarrollar su plataforma de fine tuning y ayudé a definir cómo el equipo trabaja con agentes.'
		}
	},
	{
		years: { en: 'Today', es: 'Hoy' },
		name: 'Médano Labs',
		work: {
			en: 'The studio I share with my brother Felix, where we also make our own products.',
			es: 'El estudio que tengo con mi hermano Felix, donde también hacemos nuestros propios productos.'
		}
	}
]

export default path
