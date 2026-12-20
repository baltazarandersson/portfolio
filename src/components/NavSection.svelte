<script lang="ts">
	import { getNavSectionId } from '@utils/getNavSection'
	import { closeDrawer } from 'src/store/drawer'
	import { activeSection } from 'src/store/section'
	import type { SectionType } from 'types/index'

	export let section: SectionType
	export let label: string
	export let lang: 'en' | 'es' = 'en'

	const home = lang === 'es' ? '/es/' : '/'
	const href = section === 'blog' ? `${home}blog/` : `${home}#${section}`

	// the name is a way back to the top, not one more section: it never lights up
	$: isActive = section !== 'presentation' && $activeSection === section
</script>

<a
	on:click={closeDrawer}
	{href}
	aria-current={isActive ? 'location' : undefined}
	class={`whitespace-nowrap rounded-sm text-base lg:text-lg decoration-transparent transition hover:text-orange-500 hover:decoration-inherit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:hover:text-orange-400 dark:focus-visible:ring-orange-400 dark:focus-visible:ring-offset-zinc-900 ${
		isActive ? 'lit' : 'underline'
	}`}
	id={getNavSectionId(section)}
>
	{label}
</a>
