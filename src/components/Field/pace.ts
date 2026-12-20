// What the device can take. The effects ask here before they draw: the page has to scroll smoothly on a modest
// phone too, so there they use fewer pixels and fewer frames, and nothing moves by itself.
const { hardwareConcurrency = 8 } = navigator
const { deviceMemory = 8, connection } = navigator as Navigator & {
	deviceMemory?: number
	connection?: { saveData?: boolean }
}

let modest = hardwareConcurrency <= 4 || deviceMemory <= 3

const settle = () => {
	modest = true
	document.documentElement.dataset.modest = ''
}
// the theme script resets <html> on every navigation
document.addEventListener('astro:after-swap', () => modest && settle())

export const isModest = () => modest
export const savesData = () => Boolean(connection?.saveData)

/** Device pixels per css pixel for an effect. */
export const sharpness = (most: number) => Math.min(window.devicePixelRatio || 1, modest ? 1 : most)

/** Watches the first scrolls: a device that cannot keep up gets the modest version for the rest of the visit. */
export function watchPace() {
	const gaps: number[] = []
	let before = 0
	let until = 0
	let raf = 0
	const tick = (now: number) => {
		raf = 0
		if (before && now - before < 250) gaps.push(now - before)
		before = now
		if (gaps.length >= 90) {
			gaps.sort((a, b) => a - b)
			// half of the frames under 40 a second
			if (gaps[45] > 25) settle()
			return window.removeEventListener('scroll', scrolled)
		}
		if (now < until) raf = requestAnimationFrame(tick)
		else before = 0
	}
	const scrolled = () => {
		until = performance.now() + 120
		if (!raf) raf = requestAnimationFrame(tick)
	}
	if (modest) settle()
	else window.addEventListener('scroll', scrolled, { passive: true })
}
