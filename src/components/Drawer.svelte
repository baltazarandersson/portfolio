<script lang="ts">
	import { closeDrawer, drawerStore } from 'src/store/drawer'
	import type { SectionType } from 'types/index'
	import NavSection from './NavSection.svelte'
	import GitHubIcon from './Icons/GitHubIcon.svelte'
	import LinkedInIcon from './Icons/LinkedInIcon.svelte'
	import MailIcon from './Icons/MailIcon.svelte'
	import PlatziIcon from './Icons/PlatziIcon.svelte'
	import { onDestroy } from 'svelte'

	export let items: { section: SectionType; label: string }[]
	export let lang: 'en' | 'es' = 'en'
	let isDrawerOpenVal: boolean

	const networks = [
		{
			name: 'LinkedIn',
			href: 'https://www.linkedin.com/in/baltazar-andersson',
			icon: LinkedInIcon
		},
		{ name: 'Email', href: 'mailto:baltazardevv@gmail.com', icon: MailIcon },
		{ name: 'GitHub', href: 'https://github.com/baltazarandersson', icon: GitHubIcon },
		{ name: 'Platzi', href: 'https://platzi.com/p/baltazarander', icon: PlatziIcon }
	]

	const unsubscribeDrawer = drawerStore.subscribe((val) => {
		isDrawerOpenVal = val
	})

	onDestroy(unsubscribeDrawer)

	let x: number

	const updateDrawer = () => {
		if (x >= 768) {
			closeDrawer()
		}
	}

	const slideDrawer = (_node: Element, { x = 500, duration = 300 } = {}) => ({
		duration,
		css: (t: number, u: number) => `transform: translateX(${u * x}px); opacity: ${t};`
	})
</script>

<svelte:window bind:innerWidth={x} on:resize={updateDrawer} />

{#if isDrawerOpenVal}
	<div
		class={`p-home fixed top-16 bottom-0 left-0 right-0 z-40 flex flex-col justify-between bg-surface py-6 dark:bg-zinc-900`}
		transition:slideDrawer={{ x: 500, duration: 300 }}
	>
		<ul class="menu flex flex-col">
			{#each items as item}
				<li>
					<NavSection section={item.section} label={item.label} {lang} />
				</li>
			{/each}
		</ul>
		<ul class="flex w-full justify-between">
			{#each networks as { name, href, icon }}
				<li>
					<a
						{href}
						aria-label={name}
						target="_blank"
						rel="noopener noreferrer"
						class="block rounded-lg bg-zinc-400/10 px-4 py-2 transition hover:bg-amber-600/10 hover:text-orange-500 dark:bg-zinc-200/10 dark:hover:bg-amber-400/10 dark:hover:text-orange-400"
					>
						<svelte:component this={icon} />
					</a>
				</li>
			{/each}
		</ul>
	</div>
{/if}

<style>
	/* whole rows to press, from the same edge as the page */
	.menu li {
		border-bottom: 1px solid rgb(var(--color-text) / 0.14);
	}
	.menu :global(a) {
		display: block;
		padding-block: 1.05rem;
		font-family: 'Oxanium', ui-sans-serif, sans-serif;
		font-size: 1.5rem;
		line-height: 1.3;
		text-decoration: none;
	}
</style>
