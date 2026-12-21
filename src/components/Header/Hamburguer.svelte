<script lang="ts">
	import { drawerStore, toggleDrawer } from 'src/store/drawer'

	export let open: string
	export let close: string
</script>

<!-- three lines that turn into a cross while the menu is open -->
<button
	type="button"
	on:click={toggleDrawer}
	aria-label={$drawerStore ? close : open}
	aria-expanded={$drawerStore}
	aria-controls="menu"
	data-menu-button
	class:open={$drawerStore}
>
	<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
		<path d="M3.75 6.75h16.5" />
		<path d="M3.75 12h16.5" />
		<path d="M3.75 17.25h16.5" />
	</svg>
</button>

<style>
	path {
		fill: none;
		stroke: currentColor;
		stroke-linecap: round;
		stroke-width: 1.6;
		transform-origin: 12px 12px;
		transition:
			transform 0.3s cubic-bezier(0.3, 1.2, 0.5, 1),
			opacity 0.2s;
	}
	.open path:nth-child(1) {
		transform: rotate(45deg) translateY(5.25px);
	}
	.open path:nth-child(2) {
		opacity: 0;
		transform: scaleX(0.2);
	}
	.open path:nth-child(3) {
		transform: rotate(-45deg) translateY(-5.25px);
	}
	@media (prefers-reduced-motion: reduce) {
		path {
			transition: none;
		}
	}
</style>
