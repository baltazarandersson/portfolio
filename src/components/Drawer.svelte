<script lang="ts">
	import { closeDrawer, drawerStore } from 'src/store/drawer'
	import type { SectionType } from 'types/index'
	import NavSection from './NavSection.svelte'
	import Icon from './Icon/Icon.svelte'
	import type { IconName } from './Icon/shapes'
	import { tick } from 'svelte'

	export let items: { section: SectionType; label: string }[]
	export let labels: { sections: string; cv: string; theme: string }
	export let lang: 'en' | 'es' = 'en'

	const networks: { name: string; href: string; icon: IconName }[] = [
		{
			name: 'LinkedIn',
			href: 'https://www.linkedin.com/in/baltazar-andersson',
			icon: 'linkedin'
		},
		{ name: 'GitHub', href: 'https://github.com/baltazarandersson', icon: 'github' },
		{ name: 'Mail', href: 'mailto:baltazardevv@gmail.com', icon: 'mail' }
	]

	let sheet: HTMLElement | undefined
	let width = 0
	let away: Element[] = []

	// while it is open only the header and the menu can be reached: the page behind waits
	const hold = async (open: boolean) => {
		document.querySelector('header')?.toggleAttribute('data-menu', open)
		away.forEach((element) => element.removeAttribute('inert'))
		away = []
		if (!open) return
		await tick()
		away = [...document.body.children].filter(
			(element) =>
				element.tagName !== 'HEADER' && element.tagName !== 'SCRIPT' && !element.contains(sheet!)
		)
		away.forEach((element) => element.setAttribute('inert', ''))
		sheet?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true })
	}
	$: if (typeof document !== 'undefined') void hold($drawerStore)

	const key = (event: KeyboardEvent) => {
		if (event.key !== 'Escape' || !$drawerStore) return
		closeDrawer()
		document.querySelector<HTMLElement>('[data-menu-button]')?.focus()
	}

	const still = () =>
		typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
	const drop = (_node: Element) => ({
		duration: still() ? 0 : 220,
		css: (t: number, u: number) => `opacity: ${t}; transform: translateY(${u * -0.6}rem);`
	})
</script>

<svelte:window
	bind:innerWidth={width}
	on:resize={() => width >= 768 && closeDrawer()}
	on:keydown={key}
/>

{#if $drawerStore}
	<nav
		id="menu"
		class="sheet p-home"
		aria-label={labels.sections}
		bind:this={sheet}
		transition:drop
	>
		<ul class="sections">
			{#each items as item}
				<li>
					<NavSection section={item.section} label={item.label} {lang} />
				</li>
			{/each}
		</ul>
		<div class="reach">
			<!-- the switch of the header, here where the header has no room for it -->
			<button
				type="button"
				class="theme"
				data-theme-switch
				aria-pressed={typeof document !== 'undefined' &&
					document.documentElement.classList.contains('dark')}
			>
				{labels.theme}
				<span aria-hidden="true"></span>
			</button>
			<a class="cv" href="/Baltazar%20Andersson%20CV.pdf" target="_blank" on:click={closeDrawer}>
				<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
					<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14" />
				</svg>
				{labels.cv}
			</a>
			<ul class="networks">
				{#each networks as { name, href, icon }}
					<li>
						<a
							{href}
							target={href.startsWith('mailto') ? undefined : '_blank'}
							rel="noopener noreferrer"
						>
							<Icon name={icon} size={22} />
							<span>{name}</span>
						</a>
					</li>
				{/each}
			</ul>
		</div>
	</nav>
{/if}

<style>
	/* the whole screen under the header: sections on top, the ways to reach me at the bottom */
	.sheet {
		position: fixed;
		z-index: 40;
		inset: 4rem 0 0;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 2rem;
		padding-block: 0.75rem 1.5rem;
		overflow-y: auto;
		background: rgb(var(--color-surface));
		overscroll-behavior: contain;
	}
	/* whole rows to press, from the same edge as the page */
	.sections li {
		border-bottom: 1px solid rgb(var(--color-text) / 0.14);
	}
	.sections :global(a) {
		position: relative;
		display: block;
		padding-block: clamp(0.8rem, 2.4svh, 1.15rem);
		font-family: var(--title);
		font-size: 1.5rem;
		line-height: 1.3;
		text-decoration: none;
		transition:
			color 0.2s,
			padding 0.2s;
	}
	/* where you are on the page */
	.sections :global(a[aria-current]) {
		padding-left: 1rem;
	}
	.sections :global(a[aria-current])::before {
		position: absolute;
		top: 50%;
		left: 0;
		width: 4px;
		height: 1.5rem;
		border-radius: 2px;
		background: rgb(var(--mood));
		content: '';
		translate: 0 -50%;
	}
	.reach {
		display: grid;
		gap: 0.6rem;
	}
	.reach a {
		display: flex;
		min-height: 2.75rem;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		border-radius: 8px;
		font-family: var(--title);
		font-weight: 700;
	}
	.theme {
		display: none;
		min-height: 2.75rem;
		align-items: center;
		justify-content: space-between;
		font-family: var(--title);
		font-weight: 700;
	}
	@media (max-width: 354px) {
		.theme {
			display: flex;
		}
	}
	/* a small switch: the knob on the right when the theme is dark */
	.theme span {
		position: relative;
		width: 2.75rem;
		height: 1.5rem;
		border: 1px solid rgb(var(--color-text) / 0.3);
		border-radius: 999px;
	}
	.theme span::after {
		position: absolute;
		top: 3px;
		left: 3px;
		width: calc(1.5rem - 8px);
		height: calc(1.5rem - 8px);
		border-radius: 999px;
		background: rgb(var(--color-text));
		content: '';
		transition: translate 0.25s;
	}
	:global(.dark) .theme span::after {
		translate: 1.25rem;
	}
	.cv {
		background: rgb(var(--color-text));
		color: rgb(var(--color-surface));
	}
	.cv path {
		fill: none;
		stroke: currentColor;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 2;
	}
	.networks {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.6rem;
	}
	.networks a {
		border: 1px solid rgb(var(--color-text) / 0.3);
		transition: border-color 0.2s;
	}
	.networks a:hover {
		border-color: rgb(var(--color-text));
	}
	.networks :global(svg) {
		flex: none;
		width: 1.25rem;
		height: 1.25rem;
	}
	/* where the three names do not fit, the marks are enough */
	@media (max-width: 354px) {
		.networks span {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}
</style>
