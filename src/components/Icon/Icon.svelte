<script lang="ts">
	// The same icons as Icon.astro, for the Svelte islands.
	import { SHAPES, type IconName } from './shapes'

	export let name: IconName
	export let size = 18
	let className = ''
	export { className as class }
</script>

<svg
	viewBox="0 0 24 24"
	width={size}
	height={size}
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	class={className}>{@html SHAPES[name]}</svg
>
