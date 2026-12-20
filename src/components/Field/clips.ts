// The products' pictures come alive: each frame on screen plays its clip over its first picture.
import { reducedMotion } from './glyphs'
import { savesData } from './pace'

/** Whole files in memory: they are small, and Safari does not play from a host that ignores byte ranges. */
const files = new Map<string, Promise<string>>()
const load = (url: string) => {
	let file = files.get(url)
	if (!file) {
		file = fetch(url).then(async (answer) => {
			if (!answer.ok) throw new Error(`${answer.status} ${url}`)
			return URL.createObjectURL(await answer.blob())
		})
		files.set(url, file)
		file.catch(() => files.delete(url))
	}
	return file
}

/** A picture finishes forming before its clip starts, and the clips start one by one: each start costs a few frames. */
const FORMED_MS = 1200
const APART_MS = 350

/** Plays the clips of the frames in view; `pause` holds them all. */
export function startClips() {
	const frames = [...document.querySelectorAll<HTMLElement>('.frame[data-clip]')]
	const seen = new Set<HTMLElement>()
	const calm = reducedMotion() || savesData()
	let held = false
	let turn = 0

	const roll = async (frame: HTMLElement) => {
		const video = frame.querySelector('video')!
		const url = frame.dataset.clip!
		if (calm || held || !seen.has(frame)) return video.pause()
		if (video.dataset.of !== url) {
			delete frame.dataset.rolling
			video.pause()
			const src = await load(url).catch(() => null)
			if (!src || frame.dataset.clip !== url) return
			video.dataset.of = url
			video.src = src
			video.onplaying = () => (frame.dataset.rolling = '')
		}
		if (!held && seen.has(frame)) await video.play().catch(() => {})
	}
	const sight = new IntersectionObserver(
		(entries) => {
			for (const { isIntersecting, target } of entries) {
				const frame = target as HTMLElement
				if (isIntersecting) seen.add(frame)
				else seen.delete(frame)
				const first = frame.dataset.forms === 'arrive' && !frame.querySelector('video')!.dataset.of
				if (isIntersecting && first && !calm) {
					turn = Math.max(turn + APART_MS, performance.now() + FORMED_MS)
					window.setTimeout(() => void roll(frame), turn - performance.now())
				} else void roll(frame)
			}
		},
		{ threshold: 0.35 }
	)
	frames.forEach((frame) => sight.observe(frame))

	return {
		/** Whether there are clips to play at all. */
		play: !calm,
		ahead: (url: string) => void (calm || load(url).catch(() => {})),
		swap(frame: HTMLElement, url: string) {
			frame.dataset.clip = url
			void roll(frame)
		},
		hold(on: boolean) {
			held = on
			frames.forEach((frame) => void roll(frame))
		},
		stop() {
			sight.disconnect()
			seen.clear()
			frames.forEach((frame) => frame.querySelector('video')?.pause())
		}
	}
}
