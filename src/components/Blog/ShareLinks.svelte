<script>
	import { onMount } from 'svelte'
	import Icon from '../Icon/Icon.svelte'

	export let url = ''
	export let title = ''
	export let lang = 'en'

	const labels = {
		en: { copy: 'Copy link', copied: 'Link copied', share: 'Share', linkedin: 'Share on LinkedIn' },
		es: {
			copy: 'Copiar enlace',
			copied: 'Enlace copiado',
			share: 'Compartir',
			linkedin: 'Compartir en LinkedIn'
		}
	}

	$: t = labels[lang] ?? labels.en
	$: linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`

	let copied = false
	let canNativeShare = false
	let resetTimer

	onMount(() => {
		canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
		return () => clearTimeout(resetTimer)
	})

	const handleShare = async () => {
		if (canNativeShare) {
			try {
				await navigator.share({ title, url })
				return
			} catch (error) {
				if (error?.name === 'AbortError') return
			}
		}

		try {
			await navigator.clipboard.writeText(url)
			copied = true
			clearTimeout(resetTimer)
			resetTimer = setTimeout(() => (copied = false), 2000)
		} catch {
			// Clipboard unavailable (e.g. insecure context); nothing else to do.
		}
	}
</script>

<div class="-my-3 flex items-center">
	<a
		href={linkedInUrl}
		target="_blank"
		rel="noopener noreferrer"
		aria-label={t.linkedin}
		class="inline-flex min-h-11 min-w-11 items-center justify-center transition hover:text-mood-ink"
	>
		<Icon name="linkedin" />
	</a>
	<button
		type="button"
		on:click={handleShare}
		aria-label={canNativeShare ? t.share : copied ? t.copied : t.copy}
		class="-mr-3 inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 transition hover:text-mood-ink"
	>
		{#if copied}
			<Icon name="check" />
			<span>{t.copied}</span>
		{:else}
			<Icon name="link" />
		{/if}
	</button>
</div>
