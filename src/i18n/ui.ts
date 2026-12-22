export const languages = { en: 'EN', es: 'ES' } as const

export const defaultLang = 'en'

export type Lang = keyof typeof languages

export const ui = {
	en: {
		'meta.description':
			'Baltazar Andersson, fullstack engineer from Uruguay. The products I have built, my experience and how to reach me.',

		'nav.scope': 'What I do',
		'nav.experience': 'Experience',
		'nav.projects': 'Projects',
		'nav.contact': 'Contact',
		'nav.blog': 'Blog',

		'presentation.greeting': 'Hi!',
		'presentation.intro': 'My name is',
		'presentation.detail':
			'Fullstack engineer from Uruguay. I started in frontend development, got involved in the backend over time, and now I also build my own products, from idea to deployment. I bring coding agents into a professional workflow and look after every detail along the way.',
		// the short ones are for phones
		'presentation.intro.short': 'I’m',
		'presentation.detail.short':
			'Fullstack engineer from Uruguay. I take products from idea to deployment and look after every detail along the way.',
		'presentation.write': 'Write to me',
		'presentation.work': 'What I built',
		'presentation.me': 'Me',
		'presentation.path': 'How I got here',
		'presentation.available': 'Available now',
		'presentation.pick': 'Choose a card',
		'presentation.pause': 'Pause the slideshow',
		'presentation.play': 'Play the slideshow',

		'experience.title': 'How I got here',
		'experience.short': 'I joined VAIRIX as a React developer and took on more with every project.',
		'experience.pause': 'Pause the stages',
		'experience.play': 'Play the stages',
		'experience.studio': 'Our own studio',
		'job.present': 'Present',

		'projects.title': 'Things I have built',
		'projects.visit': 'Open it',
		'projects.code': 'See the code',

		'scope.title': 'What I do',
		'scope.product.title': 'The product',
		'scope.product.short': 'From a loose idea to a clear plan.',
		'scope.product.text':
			'Turning a loose idea into something defined: who it is for and what goes in first.',
		'scope.interface.title': 'The interface',
		'scope.interface.short': 'From landing page to mobile app.',
		'scope.interface.text':
			'From a landing page to a 3D editor or a mobile app, with their components.',
		'scope.backend.title': 'The backend',
		'scope.backend.short': 'APIs, access and live databases.',
		'scope.backend.text': 'APIs, business rules, access control and databases already in use.',
		'scope.release.title': 'The release',
		'scope.release.short': 'Tests, environments and fixing failures.',
		'scope.release.text': 'Tests, CI and environments, and finding the cause of a failure.',
		'scope.how.short': 'I work with coding agents and answer for the result.',
		'scope.how':
			'I work with coding agents: I define what has to be done, review what they write and answer for the result.',

		'missing.title': 'This page is not here',
		'missing.text':
			'The address may have changed, or it is missing a letter. Everything else is still in place.',
		'missing.home': 'Go to the home page',
		'missing.blog': 'Read the blog',

		'contact.title': 'Tell me what you are building',
		'contact.title.short': 'Tell me your idea',
		'contact.downloadCv': 'Download my CV',
		'contact.copy': 'Copy',
		'contact.copied': 'Copied',
		'menu.open': 'Open the menu',
		'menu.close': 'Close the menu',
		'nav.language': 'Language',
		'nav.sections': 'Sections',
		'nav.top': 'Back to the top',
		'theme.label': 'Dark theme',
		'contact.time': 'in Uruguay',
		'contact.coast': 'Walk this coast in 3D',

		'blog.eyebrow': 'Blog',
		'blog.heading': 'Writing',
		'blog.intro': 'Notes on building useful interfaces and on how this site keeps evolving.',
		'blog.article': 'article',
		'blog.articles': 'articles',
		'blog.topics': 'Topics',
		'blog.empty': 'No published posts yet.',
		'blog.more': 'More writing',

		'post.backToBlog': 'Back to blog',
		'post.published': 'Published',
		'post.updated': 'Updated',
		'post.minRead': 'min read',
		'post.readArticle': 'Read article',
		'post.tocTitle': 'On this page',
		'post.tocAria': 'Table of contents'
	},
	es: {
		'meta.description':
			'Baltazar Andersson, fullstack engineer de Uruguay. Los productos que construí, mi experiencia y cómo escribirme.',

		'nav.scope': 'Qué hago',
		'nav.experience': 'Experiencia',
		'nav.projects': 'Proyectos',
		'nav.contact': 'Contacto',
		'nav.blog': 'Blog',

		'presentation.greeting': '¡Hola!',
		'presentation.intro': 'Me llamo',
		'presentation.detail':
			'Fullstack engineer de Uruguay. Empecé en el desarrollo frontend, con el tiempo me involucré en el backend y hoy también construyo mis propios productos, de la idea al despliegue. Integro agentes de código en un flujo de trabajo profesional y cuido cada detalle en el camino.',
		'presentation.intro.short': 'Me llamo',
		'presentation.detail.short':
			'Fullstack engineer de Uruguay. Llevo productos de la idea al despliegue y cuido cada detalle en el camino.',
		'presentation.write': 'Escríbeme',
		'presentation.work': 'Lo que construí',
		'presentation.me': 'Yo',
		'presentation.path': 'Mi recorrido',
		'presentation.available': 'Disponible ahora',
		'presentation.pick': 'Elige una tarjeta',
		'presentation.pause': 'Pausar el pase',
		'presentation.play': 'Reanudar el pase',

		'experience.title': 'Cómo llegué hasta acá',
		'experience.short':
			'Entré a VAIRIX como desarrollador React y con cada proyecto fui tomando más responsabilidad.',
		'experience.pause': 'Pausar las etapas',
		'experience.play': 'Reanudar las etapas',
		'experience.studio': 'Estudio propio',
		'job.present': 'Actualidad',

		'projects.title': 'Lo que construí',
		'projects.visit': 'Abrir',
		'projects.code': 'Ver el código',

		'scope.title': 'Qué hago',
		'scope.product.title': 'El producto',
		'scope.product.short': 'De idea suelta a plan claro.',
		'scope.product.text':
			'Convertir una idea suelta en algo definido: para quién es y qué entra primero.',
		'scope.interface.title': 'La interfaz',
		'scope.interface.short': 'De una landing a una app móvil.',
		'scope.interface.text':
			'Desde una landing hasta un editor en 3D o una app móvil, con sus componentes.',
		'scope.backend.title': 'El backend',
		'scope.backend.short': 'APIs, accesos y datos en uso.',
		'scope.backend.text': 'APIs, reglas de negocio, control de acceso y bases de datos ya en uso.',
		'scope.release.title': 'La publicación',
		'scope.release.short': 'Tests, ambientes y arreglar lo que falla.',
		'scope.release.text': 'Tests, CI y ambientes, y encontrar la causa cuando algo falla.',
		'scope.how.short': 'Trabajo con agentes de código y respondo por el resultado.',
		'scope.how':
			'Trabajo con agentes de código: defino qué hay que hacer, reviso lo que escriben y respondo por el resultado.',

		'missing.title': 'Esta página no está',
		'missing.text':
			'Puede que la dirección haya cambiado o que le falte una letra. Lo demás sigue en su lugar.',
		'missing.home': 'Ir al inicio',
		'missing.blog': 'Leer el blog',

		'contact.title': 'Cuéntame qué estás construyendo',
		'contact.title.short': 'Cuéntame tu idea',
		'contact.downloadCv': 'Descargar mi CV',
		'contact.copy': 'Copiar',
		'contact.copied': 'Copiado',
		'menu.open': 'Abrir el menú',
		'menu.close': 'Cerrar el menú',
		'nav.language': 'Idioma',
		'nav.sections': 'Secciones',
		'nav.top': 'Volver arriba',
		'theme.label': 'Tema oscuro',
		'contact.time': 'en Uruguay',
		'contact.coast': 'Recorre esta costa en 3D',

		'blog.eyebrow': 'Blog',
		'blog.heading': 'Escritos',
		'blog.intro': 'Notas sobre construir interfaces útiles y sobre la evolución de este sitio.',
		'blog.article': 'artículo',
		'blog.articles': 'artículos',
		'blog.topics': 'Temas',
		'blog.empty': 'Todavía no hay posts publicados.',
		'blog.more': 'Más escritos',

		'post.backToBlog': 'Volver al blog',
		'post.published': 'Publicado',
		'post.updated': 'Actualizado',
		'post.minRead': 'min de lectura',
		'post.readArticle': 'Leer artículo',
		'post.tocTitle': 'En esta página',
		'post.tocAria': 'Tabla de contenidos'
	}
} as const

export type TranslationKey = keyof (typeof ui)['en']
