import { defineConfig } from 'astro/config'
import tailwind from '@astrojs/tailwind'
import svelte from '@astrojs/svelte'
import { rename, rm, rmdir } from 'node:fs/promises'

/**
 * The host looks for `404.html` in the folder of the address, and Astro only writes it so for the root.
 * The design system's mock pages are for the local server: they are not published.
 */
const tidyOutput = {
	name: 'tidy-output',
	hooks: {
		'astro:build:done': async ({ dir }) => {
			await rename(new URL('es/404/index.html', dir), new URL('es/404.html', dir))
			await rmdir(new URL('es/404/', dir))
			await rm(new URL('design-system/', dir), { recursive: true, force: true })
		}
	}
}

// https://astro.build/config
export default defineConfig({
	site: 'https://baltazar.medanolabs.com',
	i18n: {
		locales: ['en', 'es'],
		defaultLocale: 'en',
		routing: { prefixDefaultLocale: false }
	},
	integrations: [tailwind(), svelte(), tidyOutput],
	image: { service: { entrypoint: 'astro/assets/services/sharp' } },
	build: { minify: true }
})
