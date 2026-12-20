// Letters over the gradient, the same ones the pictures change through. They only grow where the page is empty: the closer
// to a word or a picture, the fewer there are. A letter never changes: only its strength does,
// in soft layers, and they come up slowly around the pointer.
// cspell:ignore fract highp
import { createPainter, GLYPHS, glyphSheet, reducedMotion, release, type Painter } from './glyphs'
import { isModest, sharpness } from './pace'

const CELL = 12
/** how far from the pointer a group still feels it */
const REACH = 190
/** how many places the pointer has just been at are still warm */
const TRAIL = 8

const FRAGMENT = `precision highp float;
uniform vec2 uRes, uFrom, uLayer; uniform float uTop; uniform vec3 uTrail[${TRAIL}]; uniform float uScale, uInk, uBorn, uMarks, uEnds; uniform vec3 uTone; uniform sampler2D uSheet, uFree;
const float CELL=${CELL}.;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float land(vec2 p){return noise(p)*.65+noise(p*2.3+5.)*.35;}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y*uScale-gl_FragCoord.y)/uScale, p=px+uFrom;
  vec2 cell=floor(p/CELL), m=(cell+.5)*CELL, f=fract(p/CELL);
  float h=hash(cell), free=texture2D(uFree,clamp((m-vec2(0.,uTop))/uLayer,0.,1.)).r;
  // fuller towards the sides and the corners of a section
  vec2 q=min(m-vec2(0.,uTop),uLayer-(m-vec2(0.,uTop)));
  float rim=1.-smoothstep(0.,max(140.,uLayer.x*.16),q.x);
  rim=rim*.17+(1.-smoothstep(0.,260.,q.y))*(.02+rim*.16);
  float t=smoothstep(.36,.82,land(m*vec2(.0026,.0034))+rim)*free;
  // they run out before a section that has a scene of its own
  t*=mix(1.,smoothstep(20.,300.,uTop+uLayer.y-m.y),uEnds);
  // loose cells at the rim, as when a picture changes
  t*=smoothstep(h*.55,h*.55+.12,t)*smoothstep(h*.6,h*.6+.4,uBorn);
  // soft layers of strength, one wide and one fine, so no group has an edge
  float wide=noise(cell*.085+7.), fine=noise(cell*.23+19.), warm=0.;
  vec2 stray=m+(vec2(noise(cell*.16+3.),noise(cell*.16+41.))-.5)*150.;
  for(int i=0;i<${TRAIL};i++){vec2 d=(stray-uTrail[i].xy)/${REACH}.;warm=max(warm,uTrail[i].z*exp(-dot(d,d)*1.5));}
  float level=.5+.35*wide+.2*fine+warm*(.45+.8*wide+.7*fine);
  float g=floor(clamp(t*.85+(h-.5)*.42,0.,.999)*uMarks);
  float a=level*(t*.16+texture2D(uSheet,vec2((g+f.x)/uMarks,f.y)).a*smoothstep(0.,.3,t))*uInk;
  a=min(a,1.);
  gl_FragColor=vec4(uTone*a,a);
}`

/** css pixels per point of the map of free space, and how far from the content the letters start and fill in */
const GRAIN = 8
const CLEAR = 28
const FULL = 100

/** White where the section is empty, black on the words and the pictures. */
function freeSpace(layer: HTMLCanvasElement) {
	const box = layer.getBoundingClientRect()
	const w = Math.max(1, Math.ceil(box.width / GRAIN))
	const h = Math.max(1, Math.ceil(box.height / GRAIN))
	const far = new Float32Array(w * h).fill(FULL)
	const keep = (r: DOMRect) => {
		if (!r.width || !r.height) return
		const [x0, x1] = [r.left - box.left, r.right - box.left]
		const [y0, y1] = [r.top - box.top, r.bottom - box.top]
		const top = Math.max(0, Math.floor((y0 - FULL) / GRAIN))
		const bottom = Math.min(h, Math.ceil((y1 + FULL) / GRAIN))
		const left = Math.max(0, Math.floor((x0 - FULL) / GRAIN))
		const right = Math.min(w, Math.ceil((x1 + FULL) / GRAIN))
		for (let y = top; y < bottom; y++)
			for (let x = left; x < right; x++) {
				const px = (x + 0.5) * GRAIN
				const py = (y + 0.5) * GRAIN
				const d = Math.hypot(Math.max(x0 - px, px - x1, 0), Math.max(y0 - py, py - y1, 0))
				if (d < far[y * w + x]) far[y * w + x] = d
			}
	}
	const section = layer.parentElement!
	const range = document.createRange()
	/** `up` moves what is measured: the menu is fixed, and counts where it lies at the top of the page. */
	const avoid = (part: Element | null, up = 0) => {
		if (!part) return
		const at = (r: DOMRect) => keep(new DOMRect(r.x, r.y - up, r.width, r.height))
		const words = document.createTreeWalker(part, NodeFilter.SHOW_TEXT)
		while (words.nextNode()) {
			if (!words.currentNode.textContent!.trim()) continue
			range.selectNodeContents(words.currentNode)
			for (const line of range.getClientRects()) at(line)
		}
		for (const el of part.querySelectorAll('img, button, .frame, [data-solid]'))
			at(el.getBoundingClientRect())
	}
	// the neighbors count too: their words may be right across the edge
	avoid(section.previousElementSibling)
	avoid(section)
	avoid(section.nextElementSibling)
	if (box.top + window.scrollY < 1) avoid(document.querySelector('header'), window.scrollY)
	const map = new ImageData(w, h)
	far.forEach((d, i) => {
		map.data.fill(Math.max(0, Math.min(1, (d - CLEAR) / (FULL - CLEAR))) * 255, i * 4, i * 4 + 3)
		map.data[i * 4 + 3] = 255
	})
	return map
}

const FRAME_MS = 1000 / 15

/** Draws every `[data-ambient]` canvas in view; returns what stops it. */
export function startAmbient() {
	const layers = [...document.querySelectorAll<HTMLCanvasElement>('[data-ambient]')]
	if (!layers.length) return () => {}
	const board = document.createElement('canvas')
	const gl = board.getContext('webgl', { antialias: false, premultipliedAlpha: true })
	if (!gl) return () => {}

	const root = document.documentElement
	const still = reducedMotion()
	const seen = new Set<HTMLCanvasElement>()
	const free = new Map<HTMLCanvasElement, WebGLTexture | null>()
	let painter: Painter | null = null
	let tone: number[] | undefined
	let goal: number[] = []
	let born = 0
	let raf = 0
	let last = 0
	const trail = Array.from({ length: TRAIL }, () => ({ x: 0, y: 0, heat: 0 }))
	let next = 0
	let left = 0
	let moved = 0
	let stopped = false

	const readTone = () => {
		goal = getComputedStyle(root)
			.getPropertyValue('--mood')
			.trim()
			.split(/\s+/)
			.map((n) => Number(n) / 255)
		tone ??= goal
	}
	/** Draws the rows from `start` to `end` of a layer. */
	const draw = (
		painter: Painter,
		layer: HTMLCanvasElement,
		start: number,
		end: number,
		now: number
	) => {
		const scale = sharpness(1.5)
		const w = layer.clientWidth
		const h = layer.clientHeight
		const box = layer.getBoundingClientRect()
		// whole cells, so the letters fall on the same pixels wherever the strip starts
		start = Math.max(0, Math.floor(start / CELL) * CELL)
		end = Math.min(h, Math.ceil(end / CELL) * CELL)
		if (end <= start) return
		const width = Math.round(w * scale)
		const height = Math.round((end - start) * scale)
		const full = Math.round(h * scale)
		if (layer.width !== width || layer.height !== full) {
			layer.width = width
			layer.height = full
		}
		// shared by every layer, so it only grows
		if (board.width < width || board.height < height) {
			board.width = Math.max(board.width, width)
			board.height = Math.max(board.height, height)
		}
		const top = box.top + window.scrollY
		painter.set('uRes', w, height / scale)
		painter.set('uLayer', w, h)
		painter.set('uTop', top)
		painter.set('uFrom', 0, top + start)
		painter.set('uEnds', layer.parentElement!.nextElementSibling?.matches('[data-shore]') ? 1 : 0)
		painter.set('uScale', scale)
		painter.set('uMarks', GLYPHS.length)
		painter.set('uBorn', still ? 1 : Math.min(1, (now - born) / 1600))
		painter.set('uInk', root.classList.contains('dark') ? 0.4 : 0.36)
		trail.forEach(({ x, y, heat }, i) => painter.set(`uTrail[${i}]`, x, y, heat))
		painter.bind('uFree', 1, free.get(layer) ?? null)
		painter.set('uTone', tone![0], tone![1], tone![2])
		painter.draw(width, height)
		const ctx = layer.getContext('2d')!
		const y = Math.round(start * scale)
		ctx.clearRect(0, y, width, height)
		ctx.drawImage(board, 0, board.height - height, width, height, 0, y, width, height)
	}
	/** The rows each layer has already drawn, and for which colors. Nothing is drawn twice. */
	const done = new Map<HTMLCanvasElement, { from: number; to: number; version: number }>()
	let version = 0
	let warmed = false

	const frame = (now: number) => {
		raf = 0
		if (stopped || document.hidden || !tone || !painter) return
		const near = now - moved < 160
		const warm = near || trail.some(({ heat }) => heat > 0.02)
		const growing = now - born < 1700
		const turning = goal.some((value, i) => Math.abs(value - tone![i]) > 0.004)
		if (now - last < (warm ? 1000 / 30 : FRAME_MS) - 2) return wake()
		const passed = Math.min(now - last, 200)
		last = now
		if (turning) {
			const follow = still ? 1 : 1 - Math.exp(-passed / 420)
			tone = tone.map((value, i) => value + (goal[i] - value) * follow)
		}
		if (turning || growing) version++
		// the light comes up and goes out gradually
		trail.forEach((spot, i) => {
			if (near && i === next) spot.heat += (1 - spot.heat) * (1 - Math.exp(-passed / 220))
			else spot.heat = spot.heat > 0.02 ? spot.heat * Math.exp(-passed / 800) : 0
		})
		for (const layer of seen) {
			const { top } = layer.getBoundingClientRect()
			const from = Math.max(0, -top)
			const to = Math.min(layer.clientHeight, window.innerHeight - top)
			const had = done.get(layer)
			const fresh = had?.version === version && layer.width > 1
			if (!fresh || from < had.from || to > had.to) {
				// a little more than what is in view, so a scroll does not draw at every step
				const spare = turning || growing ? 0 : window.innerHeight / 4
				let start = Math.max(0, from - spare)
				let end = Math.min(layer.clientHeight, to + spare)
				const joined = fresh && start <= had.to && end >= had.from
				const span = {
					from: joined ? Math.min(start, had.from) : start,
					to: joined ? Math.max(end, had.to) : end,
					version
				}
				// and of that, only the rows that are missing
				if (joined && start >= had.from) start = had.to
				else if (joined && end <= had.to) end = had.from
				draw(painter, layer, start, end, now)
				done.set(layer, span)
			} else if (warm || warmed) {
				// only the rows around the pointer, and once more when they have cooled down
				const spots = trail.filter(({ x }) => x).map(({ y }) => y - window.scrollY - top)
				draw(painter, layer, Math.min(...spots) - REACH * 2, Math.max(...spots) + REACH * 2, now)
			}
		}
		warmed = warm
		if (!still && (warm || turning || growing)) wake()
	}
	/** Where the words are changes with the size of the page and with its fonts. */
	const survey = () => {
		if (!painter) return
		for (const layer of layers) free.set(layer, painter.texture(freeSpace(layer), free.get(layer)))
		version++
		wake()
	}
	const wake = () => {
		if (!raf && !stopped) raf = requestAnimationFrame(frame)
	}
	const follow = (event: PointerEvent) => {
		if (event.pointerType !== 'mouse' || isModest()) return
		// the last spot goes along with the pointer; every few steps it stays behind and another one goes on
		moved = event.timeStamp
		if (event.timeStamp - left > 70) {
			left = event.timeStamp
			const { heat } = trail[next]
			next = (next + 1) % TRAIL
			trail[next].heat = heat
		}
		trail[next] = { x: event.pageX, y: event.pageY, heat: trail[next].heat }
		wake()
	}
	const sight = new IntersectionObserver((entries) => {
		for (const { isIntersecting, target } of entries) {
			if (isIntersecting) seen.add(target as HTMLCanvasElement)
			else seen.delete(target as HTMLCanvasElement)
		}
		wake()
	})
	let settle = 0
	const size = new ResizeObserver(() => {
		window.clearTimeout(settle)
		settle = window.setTimeout(survey, 60)
	})
	const mood = new MutationObserver(() => {
		readTone()
		// the ink is not the same on light and on dark
		version++
		wake()
	})

	readTone()
	void Promise.all([createPainter(gl, FRAGMENT), glyphSheet(), document.fonts.ready]).then(
		([ready, sheet]) => {
			if (stopped || !ready) return
			painter = ready
			painter.bind('uSheet', 0, painter.texture(sheet))
			born = performance.now()
			layers.forEach((layer) => {
				size.observe(layer)
				sight.observe(layer)
			})
		}
	)
	mood.observe(root, { attributes: true, attributeFilter: ['class', 'data-mood'] })
	document.addEventListener('visibilitychange', wake)
	window.addEventListener('scroll', wake, { passive: true })
	if (!still) window.addEventListener('pointermove', follow, { passive: true })
	return () => {
		stopped = true
		sight.disconnect()
		mood.disconnect()
		document.removeEventListener('visibilitychange', wake)
		window.removeEventListener('scroll', wake)
		window.removeEventListener('pointermove', follow)
		size.disconnect()
		window.clearTimeout(settle)
		release(gl)
	}
}
