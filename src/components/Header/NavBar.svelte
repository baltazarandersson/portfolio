<script lang="ts">
	import { getNavSectionById } from '@utils/getNavSection'
	import { activeSection } from 'src/store/section'
	import { onMount } from 'svelte'
	import type { SectionType } from 'types/index'

	let width = 0
	let left = 0

	// the line lies under the link of the section on screen; the name has none
	const place = (section: SectionType) => {
		const box =
			section === 'presentation' ? undefined : getNavSectionById(section)?.getBoundingClientRect()
		left = Math.floor(box?.left ?? 0)
		width = Math.floor(box?.width ?? 0)
	}
	$: place($activeSection)

	// the links change size when their font arrives
	onMount(() => void document.fonts.ready.then(() => place($activeSection)))
</script>

<svelte:window on:resize={() => place($activeSection)} />

<div
	style="--width:{width}px; --left:{left}px;"
	class="absolute bottom-0 hidden h-[3px] w-40 rounded-sm bg-[rgb(var(--mood))] duration-150 md:block"
/>

<style>
	div {
		width: var(--width);
		left: var(--left);
	}
</style>
