import { SECTION_CLASS } from '@constants/index'
import { throttle } from '@utils/throttle'
import { readable } from 'svelte/store'
import type { SectionType } from 'types/index'

const mostVisible = (): SectionType => {
	// the blog has no sections of its own: its link stays lit
	if (/^(\/es)?\/blog/.test(location.pathname)) return 'blog'
	let best = 0
	let section: SectionType = 'presentation'
	document.querySelectorAll<HTMLElement>(`.${SECTION_CLASS}`).forEach((element) => {
		const { bottom, top, height } = element.getBoundingClientRect()
		const share = (Math.min(bottom, innerHeight) - Math.max(top, 0)) / height
		if (share > best) {
			best = share
			section = element.id as SectionType
		}
	})
	return section
}

/** The section that shows the largest share of itself. Measured once per scroll, whoever asks. */
export const activeSection = readable<SectionType>('presentation', (set) => {
	if (typeof document === 'undefined') return
	const update = throttle(() => set(mostVisible()))
	update()
	addEventListener('scroll', update, { passive: true })
	addEventListener('resize', update)
	return () => {
		removeEventListener('scroll', update)
		removeEventListener('resize', update)
	}
})
