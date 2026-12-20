import medianeraEn from '/public/images/projects/medianera-en.webp'
import medianeraEs from '/public/images/projects/medianera-es.webp'
import medianeraDetailEn from '/public/images/projects/medianera-detail-en.webp'
import medianeraDetailEs from '/public/images/projects/medianera-detail-es.webp'
import bitacoraEn from '/public/images/projects/bitacora-en.webp'
import bitacoraEs from '/public/images/projects/bitacora-es.webp'
import bitacoraDetailEn from '/public/images/projects/bitacora-detail-en.webp'
import bitacoraDetailEs from '/public/images/projects/bitacora-detail-es.webp'
import medanoEn from '/public/images/projects/medano-en.webp'
import medanoEs from '/public/images/projects/medano-es.webp'
import medanoDetailEn from '/public/images/projects/medano-detail-en.webp'
import medanoDetailEs from '/public/images/projects/medano-detail-es.webp'
import type { ProjectWithKeysType } from 'types/projects'

const projects: ProjectWithKeysType[] = [
	{
		thumbnail: { en: medanoEn, es: medanoEs },
		picture: { en: medanoDetailEn, es: medanoDetailEs },
		id: 'medano',
		title: 'Médano Labs',
		subject: { en: 'A day by the sea', es: 'Un día en la costa' },
		description: {
			en: 'A Uruguayan coast where the day goes by as you scroll. It is the home of the studio I share with my brother Felix.',
			es: 'Una costa uruguaya donde el día pasa mientras bajas. Es la casa del estudio que tengo con mi hermano Felix.'
		},
		detail: {
			en: 'It is a 3D world drawn live, with the grain and the few colors of old games.',
			es: 'Es un mundo en 3D dibujado en vivo, con el grano y los pocos colores de los juegos viejos.'
		},
		tags: ['astro', 'typescript', 'three'],
		repository: '',
		deploy: { en: 'https://medanolabs.com/', es: 'https://medanolabs.com/es/' }
	},
	{
		thumbnail: { en: medianeraEn, es: medianeraEs },
		picture: { en: medianeraDetailEn, es: medianeraDetailEs },
		id: 'medianera',
		title: 'Medianera',
		subject: { en: 'Fences in 3D', es: 'Cercos en 3D' },
		description: {
			en: 'You draw your fence and see it standing before you buy a single board, with what it costs and how to put it up.',
			es: 'Dibujas tu cerco y lo ves en pie antes de comprar una sola tabla, con lo que cuesta y cómo montarlo.'
		},
		detail: {
			en: 'The plan, the 3D, the shopping list and the steps all come from the same drawing.',
			es: 'El plano, el 3D, la lista de compra y los pasos salen del mismo dibujo.'
		},
		tags: ['react', 'typescript', 'three'],
		repository: '',
		deploy: {
			en: 'https://medianera.medanolabs.com/en/',
			es: 'https://medianera.medanolabs.com/'
		}
	},
	{
		thumbnail: { en: bitacoraEn, es: bitacoraEs },
		picture: { en: bitacoraDetailEn, es: bitacoraDetailEs },
		id: 'bitacora',
		title: 'Bitácora',
		subject: { en: 'Coding agents', es: 'Agentes de código' },
		description: {
			en: 'With several coding agents at work, it tells you what each one is up to and which one needs you.',
			es: 'Cuando varios agentes de código trabajan a la vez, te cuenta en qué anda cada uno y cuál te está esperando.'
		},
		detail: {
			en: 'It gathers in a single history what each one writes down in its own way. It is open source.',
			es: 'Junta en un solo historial lo que cada uno anota a su manera. Es de código abierto.'
		},
		tags: ['python'],
		repository: 'https://github.com/baltazarandersson/bitacora',
		deploy: 'https://pypi.org/project/bitacora/'
	}
]

export default projects
