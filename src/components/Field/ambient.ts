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

/** seconds a gust takes to cross the window, and from one to the next */
const GUST = 9
const CALM = 15

const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}`

/** One pixel per letter: how strong it is, which one, how big and how full its cell. */
const PLACE = `precision highp float;
uniform vec2 uLayer, uSpan, uFade; uniform float uOff, uTop, uRow, uBorn, uMarks, uEnds, uLeft, uGust; uniform vec3 uTrail[${TRAIL}]; uniform sampler2D uFree;
const float CELL=${CELL}.;
${NOISE}
float land(vec2 m){vec2 p=m*vec2(.0026,.0034);return noise(p)*.65+noise(p*2.3+5.)*.35;}
void main(){
  vec2 cell=floor(gl_FragCoord.xy)+vec2(0.,uRow), at=(cell+.5)*CELL, m=at+vec2(0.,uTop);
  cell.y+=floor(uTop/CELL);
  float h=hash(cell), free=texture2D(uFree,clamp(at/uLayer,0.,1.)).r;
  // where the letter stands in its whole section: a long section is drawn in several tiles
  vec2 sec=at+vec2(0.,uOff);
  // fuller towards the sides and the corners of a section
  vec2 q=min(sec,uSpan-sec);
  float rim=1.-smoothstep(0.,max(140.,uSpan.x*.16),q.x);
  rim=rim*.17+(1.-smoothstep(0.,260.,q.y))*(.02+rim*.16);
  // where the words stand to the left, the ground also comes up around them
  vec2 low=(sec/uSpan-vec2(.1,1.02))/vec2(.3,.2), top=(sec/uSpan-vec2(.2,.1))/vec2(.17,.14);
  rim+=uLeft*(.27*exp(-dot(low,low))+.17*exp(-dot(top,top)));
  float high=land(m)+rim;
  // the ground is a relief: which way it climbs decides how it takes the light
  vec2 climb=vec2(land(m+vec2(26.,0.))-land(m-vec2(26.,0.)),land(m+vec2(0.,26.))-land(m-vec2(0.,26.)))*7.;
  float warm=0., facing=0.;
  vec2 stray=m+(vec2(noise(cell*.16+3.),noise(cell*.16+41.))-.5)*110.;
  for(int i=0;i<${TRAIL};i++){
    vec2 d=(stray-uTrail[i].xy)/${REACH}.; float w=uTrail[i].z*exp(-dot(d,d)*1.5);
    if(w>warm){warm=w;facing=dot(climb,normalize(m-uTrail[i].xy+.01));}
  }
  // they run out before a section that is better without them
  float ends=mix(1.,smoothstep(6.,190.,uSpan.y-sec.y),uEnds);
  // and they thin out towards an edge that meets a part without letters, so they never stop at a line
  ends*=mix(1.,smoothstep(6.,160.,sec.y),uFade.x)*mix(1.,smoothstep(6.,160.,uSpan.y-sec.y),uFade.y);
  float base=smoothstep(.36,.82,high)*free*ends;
  // under the pointer the ground swells, and the outline opens a little
  float risen=high+warm*.13, t=smoothstep(.36,.82,risen)*free*ends;
  // the tint under the letters fades evenly; the letters come loose at the rim, as when a picture changes
  float tint=t*t*uBorn;
  t*=smoothstep(h*.55,h*.55+.12,t)*smoothstep(h*.6,h*.6+.4,uBorn);
  // terraces: each one rises slowly out of the shadow of the last, and they melt together where the ground is steep
  float step=risen*6.+noise(cell*.09+7.)*.9, part=fract(step);
  float floor_=clamp((floor(step)+smoothstep(0.,.8,part)-2.)/4.,0.,1.);
  float soft=(1.-smoothstep(.35,1.5,length(climb))*.75)*(.45+.75*noise(m*.006+53.));
  float wave=.5-.5*cos(6.2832*pow(part,.7)), lip=wave*soft;
  float lit=dot(climb,vec2(.55,.83));
  // a gust of light crosses the relief now and then
  float way=(m.x+m.y*.45)/uLayer.x+noise(m*.004+31.)*.35, gust=exp(-pow((way-uGust)*4.2,2.));
  float level=.36+.48*floor_+.42*lip+.34*lit;
  level+=gust*(.3+.5*lip+.9*max(lit,0.))+warm*(.35+.7*lip+1.5*max(facing,0.));
  // quieter beside the staircase, with no step from the section before
  level*=1.-.3*uEnds*smoothstep(0.,260.,sec.y);
  float mark=floor(clamp(base*.85+(h-.5)*.42,0.,.999)*uMarks);
  float size=.78+.27*floor_+.1*warm+.07*gust;
  gl_FragColor=vec4(clamp(level,.08,2.)*.5*smoothstep(0.,.3,t),(mark+.5)/uMarks,size*.75,tint*clamp(level,.3,1.2)*.5);
}`

const FRAGMENT = `precision highp float;
uniform vec2 uRes, uGrid; uniform float uScale, uInk, uMarks; uniform vec3 uTone; uniform sampler2D uSheet, uCells;
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y*uScale-gl_FragCoord.y)/uScale/${CELL}., cell=floor(p);
  vec4 c=texture2D(uCells,(cell+.5)/uGrid);
  // what is higher is nearer: its letters are bigger
  vec2 f=(p-cell-.5)/(c.b/.75)+.5, in_=step(vec2(.02),f)*step(f,vec2(.98));
  float ink=texture2D(uSheet,vec2((floor(c.g*uMarks)+f.x)/uMarks,f.y)).a*in_.x*in_.y;
  float a=min((c.a*2.*.16+c.r*2.*ink)*uInk,1.);
  gl_FragColor=vec4(mix(uTone,vec3(1.),max(0.,c.r*2.-1.)*.28)*a,a);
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
	// the same parts the background follows, on the home or anywhere else
	const sections = [...document.querySelectorAll('[data-field]')]
	const place = sections.indexOf(section)
	const range = document.createRange()
	/** `up` moves what is measured: the menu is fixed, and counts where it lies at the top of the page. */
	const avoid = (part: Element | null | undefined, up = 0) => {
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
	avoid(sections[place - 1])
	avoid(section)
	avoid(sections[place + 1])
	if (box.top + window.scrollY < 1) avoid(document.querySelector('header'), window.scrollY)
	const map = new ImageData(w, h)
	far.forEach((d, i) => {
		map.data.fill(Math.max(0, Math.min(1, (d - CLEAR) / (FULL - CLEAR))) * 255, i * 4, i * 4 + 3)
		map.data[i * 4 + 3] = 255
	})
	return map
}

const FRAME_MS = 1000 / 15
/** the tallest a canvas gets: a long section is covered by several, and only those near the window keep a bitmap */
const TILE = 1200

/** Splits the canvas of a long section into tiles that share its section; returns them all. */
function tile(canvas: HTMLCanvasElement) {
	const section = canvas.parentElement!
	section.querySelectorAll(':scope > canvas[data-tile]').forEach((old) => old.remove())
	const count = Math.max(1, Math.ceil(section.clientHeight / TILE))
	const tiles = [canvas]
	for (let i = 1; i < count; i++) {
		const copy = canvas.cloneNode() as HTMLCanvasElement
		copy.dataset.tile = ''
		tiles[i - 1].after(copy)
		tiles.push(copy)
	}
	// in shares of the section, so they keep covering it when its height changes later
	tiles.forEach((one, i) => {
		one.style.top = count > 1 ? `${(i * 100) / count}%` : ''
		one.style.height = count > 1 ? `${100 / count}%` : ''
	})
	return tiles
}

/** Draws every `[data-ambient]` canvas in view; returns what stops it. */
export function startAmbient() {
	const layers = [
		...document.querySelectorAll<HTMLCanvasElement>('canvas[data-ambient]:not([data-tile])')
	].flatMap(tile)
	if (!layers.length) return () => {}
	const board = document.createElement('canvas')
	const gl = board.getContext('webgl', { antialias: false, premultipliedAlpha: true })
	if (!gl) return () => {}

	const root = document.documentElement
	const still = reducedMotion()
	const seen = new Set<HTMLCanvasElement>()
	const free = new Map<HTMLCanvasElement, WebGLTexture | null>()
	let painter: Painter | null = null
	let placer: Painter | null = null
	let cells: WebGLTexture | null = null
	let target: WebGLFramebuffer | null = null
	let grid = [0, 0]
	let gust = -1
	let tone: number[] | undefined
	let goal: number[] = []
	let born = 0
	let raf = 0
	let pause = 0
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
		placer: Painter,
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
		const size = [Math.ceil(w / CELL), Math.ceil((end - start) / CELL)]
		target ??= gl.createFramebuffer()
		gl.bindFramebuffer(gl.FRAMEBUFFER, target)
		if (grid[0] !== size[0] || grid[1] !== size[1]) {
			grid = size
			cells = placer.texture(new ImageData(size[0], size[1]), cells)
			gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cells, 0)
		}
		placer.use()
		const whole = layer.parentElement!.getBoundingClientRect()
		placer.set('uLayer', w, h)
		placer.set('uSpan', whole.width, whole.height)
		placer.set('uOff', box.top - whole.top)
		placer.set('uTop', box.top + window.scrollY)
		placer.set('uRow', start / CELL)
		placer.set('uEnds', layer.dataset.ambient === 'ends' ? 1 : 0)
		placer.set('uLeft', layer.dataset.ambient === 'left' ? 1 : 0)
		const fade = layer.dataset.fade ?? ''
		placer.set('uFade', /top|both/.test(fade) ? 1 : 0, /bottom|both/.test(fade) ? 1 : 0)
		placer.set('uMarks', GLYPHS.length)
		placer.set('uBorn', still ? 1 : Math.min(1, (now - born) / 1600))
		placer.set('uGust', gust)
		trail.forEach(({ x, y, heat }, i) => placer.set(`uTrail[${i}]`, x, y, heat))
		placer.bind('uFree', 1, free.get(layer) ?? null)
		placer.draw(size[0], size[1])
		gl.bindFramebuffer(gl.FRAMEBUFFER, null)
		painter.use()
		painter.bind('uCells', 2, cells)
		painter.set('uGrid', size[0], size[1])
		painter.set('uRes', w, height / scale)
		painter.set('uScale', scale)
		painter.set('uMarks', GLYPHS.length)
		painter.set('uInk', root.classList.contains('dark') ? 0.4 : 0.36)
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
	let blown = false
	let calm = 0

	const frame = (now: number) => {
		raf = 0
		if (stopped || document.hidden || !tone || !painter || !placer) return
		const near = now - moved < 160
		const warm = near || trail.some(({ heat }) => heat > 0.02)
		const growing = now - born < 1700
		const turning = goal.some((value, i) => Math.abs(value - tone![i]) > 0.004)
		const due = last + (warm ? 1000 / 30 : FRAME_MS) - 2
		if (now < due) {
			// the page is not woken at every frame of the screen, only when the next drawing is due
			pause = window.setTimeout(wake, due - performance.now())
			return
		}
		const passed = Math.min(now - last, 200)
		last = now
		if (turning) {
			const follow = still ? 1 : 1 - Math.exp(-passed / 420)
			tone = tone.map((value, i) => value + (goal[i] - value) * follow)
		}
		if (turning || growing) version++
		// the gust goes from one side of the window to the other, and then the page is still until the next one
		const since = ((now - born) / 1000 + CALM - 3) % CALM
		const blowing = !still && !isModest() && since < GUST
		gust = blowing ? -0.4 + (since / GUST) * 2.6 : -1
		if (!blowing && !still && !isModest() && !calm)
			calm = window.setTimeout(() => ((calm = 0), wake()), (CALM - since) * 1000)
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
				draw(painter, placer, layer, start, end, now)
				done.set(layer, span)
			} else if (blowing || blown) {
				draw(painter, placer, layer, from, to, now)
				// what is out of view keeps an old light, so it counts as not drawn
				done.set(layer, { from, to, version })
			} else if (warm || warmed) {
				// only the rows around the pointer, and once more when they have cooled down
				const spots = trail.filter(({ x }) => x).map(({ y }) => y - window.scrollY - top)
				draw(
					painter,
					placer,
					layer,
					Math.min(...spots) - REACH * 2,
					Math.max(...spots) + REACH * 2,
					now
				)
			}
		}
		warmed = warm
		blown = blowing
		if (!still && (warm || turning || growing || blowing)) wake()
	}
	/** Where the words are changes with the size of the page and with its fonts. */
	const survey = () => {
		if (!painter) return
		for (const layer of layers) free.set(layer, painter.texture(freeSpace(layer), free.get(layer)))
		version++
		wake()
	}
	const wake = () => {
		window.clearTimeout(pause)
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
	const sight = new IntersectionObserver(
		(entries) => {
			for (const { isIntersecting, target } of entries) {
				if (isIntersecting) seen.add(target as HTMLCanvasElement)
				else {
					const layer = target as HTMLCanvasElement
					seen.delete(layer)
					done.delete(layer)
					// away from the window a tile gives its bitmap back; it is drawn again when it comes near
					layer.width = layer.height = 0
				}
			}
			wake()
		},
		{ rootMargin: '50% 0px' }
	)
	let settle = 0
	/** Measures the free space again a moment later; also when a page says its words moved (`ambient:measure`). */
	const remeasure = () => {
		window.clearTimeout(settle)
		settle = window.setTimeout(survey, 60)
	}
	const size = new ResizeObserver(remeasure)
	const mood = new MutationObserver(() => {
		readTone()
		// the ink is not the same on light and on dark
		version++
		wake()
	})

	readTone()
	void Promise.all([
		createPainter(gl, FRAGMENT),
		createPainter(gl, PLACE),
		glyphSheet(),
		document.fonts.ready
	]).then(([ready, placed, sheet]) => {
		if (stopped || !ready || !placed) return
		painter = ready
		placer = placed
		painter.use()
		painter.bind('uSheet', 0, painter.texture(sheet))
		born = performance.now()
		layers.forEach((layer) => {
			size.observe(layer)
			sight.observe(layer)
		})
	})
	// `style`: a page may set the accent on the root by hand, as the showcase does
	mood.observe(root, { attributes: true, attributeFilter: ['class', 'data-mood', 'style'] })
	document.addEventListener('ambient:measure', remeasure)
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
		document.removeEventListener('ambient:measure', remeasure)
		size.disconnect()
		window.clearTimeout(settle)
		window.clearTimeout(calm)
		window.clearTimeout(pause)
		release(gl)
	}
}
