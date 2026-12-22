// The products' pictures come alive: each frame on screen plays its clip over its first picture.
import { formed } from './form'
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

/** The clips start one by one: each start costs a few frames. */
const APART_MS = 350
/** How much of a frame has to be on screen for its clip to play. */
export const IN_VIEW = 0.35

/** Plays the clips of the frames in view; `pause` holds them all. */
export function startClips() {
	// a frame without a clip counts too: the first section changes its frame from one card to another
	const frames = [...document.querySelectorAll<HTMLElement>('.frame:has(> video)')]
	const seen = new Set<HTMLElement>()
	const calm = reducedMotion() || savesData()
	let held = false
	let turn = 0

	const roll = async (frame: HTMLElement) => {
		const video = frame.querySelector('video')!
		const url = frame.dataset.clip
		const wanted = () => !held && seen.has(frame) && frame.dataset.clip === url
		if (calm || !url || !wanted()) return video.pause()
		if (video.dataset.of !== url) {
			const file = load(url).catch(() => null)
			// the clip goes on from the picture, so the picture has to be whole first
			await formed(frame)
			const src = await file
			if (!src || !wanted()) return
			if (video.dataset.of !== url) {
				video.dataset.of = url
				video.src = src
				video.onplaying = () => {
					if (video.dataset.of === frame.dataset.clip) frame.dataset.rolling = ''
				}
			}
		}
		await video.play().catch(() => {})
	}
	const sight = new IntersectionObserver(
		(entries) => {
			for (const { isIntersecting, target } of entries) {
				const frame = target as HTMLElement
				if (isIntersecting) seen.add(frame)
				else seen.delete(frame)
				const first = frame.dataset.forms === 'arrive' && !frame.querySelector('video')!.dataset.of
				if (isIntersecting && first && !calm) {
					turn = Math.max(turn + APART_MS, performance.now())
					window.setTimeout(() => void roll(frame), turn - performance.now())
				} else void roll(frame)
			}
		},
		{ threshold: IN_VIEW }
	)
	frames.forEach((frame) => sight.observe(frame))

	return {
		/** Whether there are clips to play at all. */
		play: !calm,
		ahead: (url?: string) => void (calm || !url || load(url).catch(() => {})),
		/** Takes the clip off the frame: what comes next has its own, and starts it from the beginning. */
		rest(frame: HTMLElement) {
			const video = frame.querySelector('video')!
			delete frame.dataset.clip
			delete frame.dataset.rolling
			delete video.dataset.of
			video.pause()
		},
		swap(frame: HTMLElement, url?: string) {
			if (!url) return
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
