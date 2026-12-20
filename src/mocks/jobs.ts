import type { JobMock } from 'types/jobs'
import vairixLogo from '/public/images/logos/vairix.svg'

const jobs: JobMock[] = [
	{
		position: 'Fullstack Engineer',
		company: 'VAIRIX',
		from: new Date('10/13/2022').getTime(),
		to: new Date('06/30/2026').getTime(),
		description: {
			en: 'I joined VAIRIX as a React developer, for clients in the United States, and with every project I took on one more part of the work.',
			es: 'Entré a VAIRIX como desarrollador React, para clientes de Estados Unidos, y con cada proyecto me hice cargo de una parte más del trabajo.'
		},
		logo: vairixLogo
	}
]

export default jobs
