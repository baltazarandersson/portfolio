// The page's background: one soft gradient. It drifts slowly, moves a little with the scroll and blends
// the colors of the sections in view. It does not react to the pointer.
// cspell:ignore fract highp cbrt
import { createPainter, reducedMotion } from './glyphs'
import { isModest } from './pace'
import type { Mood } from './moods'

const FRAGMENT = `precision highp float;
uniform vec2 uRes; uniform float uTime, uShift, uAmp; uniform vec3 uBg, uA, uB, uC;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float glow(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
void main(){
  vec2 s=gl_FragCoord.xy/uRes; s.y=1.-s.y;
  float wide=clamp(uRes.x/uRes.y,.6,1.8);
  vec2 p=s+.07*vec2(sin(s.y*3.1+uTime*.07+uShift*2.),cos(s.x*2.7-uTime*.06));
  p+=.035*vec2(sin(p.y*6.3-uTime*.05),cos(p.x*5.1+uTime*.08+uShift*3.));
  vec2 r=vec2(.82/wide+.1,.5);
  float a=glow(p,vec2(.9-.16*sin(uShift*1.1),.06+.2*sin(uShift*1.3)),r);
  float b=glow(p,vec2(.06+.14*sin(uShift*.9),1.02-.22*sin(uShift*1.2)),r*vec2(1.1,.9))*.8;
  float c=glow(p,vec2(.52+.3*sin(uShift*.9+2.),.5+.3*cos(uShift*1.2)),r*vec2(.9,.75))*.45;
  float sum=a+b+c;
  vec3 hue=(uA*a+uB*b+uC*c)/(sum+.0001);
  vec3 mixed=mix(uBg,hue,(1.-exp(-sum*1.1))*uAmp);
  // the colors arrive as cube roots of linear light, so they blend without going muddy
  vec3 light=mixed*mixed*mixed;
  vec3 col=mix(light*12.92,1.055*pow(light,vec3(1./2.4))-.055,step(.0031308,light));
  gl_FragColor=vec4(col+(hash(gl_FragCoord.xy)-.5)*.012,1.);
}`

type Rgb = [number, number, number]
type Palette = { dark: [Rgb, Rgb, Rgb]; light: [Rgb, Rgb, Rgb] }

const MOODS: Record<Mood, Palette> = {
	base: {
		dark: [
			[222, 112, 52],
			[70, 124, 66],
			[24, 88, 84]
		],
		light: [
			[255, 184, 108],
			[196, 208, 134],
			[250, 216, 140]
		]
	},
	sea: {
		dark: [
			[44, 122, 164],
			[28, 94, 88],
			[204, 122, 68]
		],
		light: [
			[156, 206, 218],
			[198, 214, 164],
			[252, 212, 142]
		]
	},
	medianera: {
		dark: [
			[84, 158, 104],
			[24, 84, 112],
			[198, 142, 52]
		],
		light: [
			[176, 206, 128],
			[150, 202, 180],
			[250, 206, 124]
		]
	},
	bitacora: {
		dark: [
			[126, 88, 220],
			[24, 100, 128],
			[176, 66, 122]
		],
		light: [
			[202, 178, 236],
			[158, 206, 206],
			[242, 182, 176]
		]
	},
	medano: {
		dark: [
			[236, 134, 70],
			[96, 128, 58],
			[26, 92, 90]
		],
		light: [
			[255, 186, 112],
			[206, 208, 136],
			[170, 206, 178]
		]
	}
}

const FRAME_MS = 1000 / 40
const REST_MS = 1000 / 10

const toRoot = (value: number) => {
	const c = value / 255
	return Math.cbrt(c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
}

export async function startField(canvas: HTMLCanvasElement) {
	const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
	let painter = gl && (await createPainter(gl, FRAGMENT))
	if (!gl || !painter) return

	const root = document.documentElement
	const still = reducedMotion()
	let sections: HTMLElement[] = []
	let bg: number[] = [0, 0, 0]
	let light = false
	let colors: number[] | undefined
	let amp = 0
	let raf = 0
	let pause = 0
	let last = 0
	let snap = true
	let busy = 0
	/** The height everything is measured with. Not the one of the window: on a phone the bar of the browser changes it. */
	let tall = window.innerHeight

	const readTheme = () => {
		light = !root.classList.contains('dark')
		bg = getComputedStyle(root)
			.getPropertyValue('--color-surface')
			.trim()
			.split(/\s+/)
			.map((n) => toRoot(Number(n)))
	}
	const measure = () => {
		// a gradient has no detail to lose: half the pixels are enough
		const width = Math.ceil(canvas.clientWidth / 2)
		const height = Math.ceil(canvas.clientHeight / 2)
		tall = canvas.clientHeight || window.innerHeight
		// setting a size, even the same one, wipes the canvas
		if (canvas.width === width && canvas.height === height) return
		canvas.width = width
		canvas.height = height
		last = 0
	}

	/** Every section in view weighs in by how close it is to the middle of the screen. */
	const step = (dt: number) => {
		const goal = new Array(9).fill(0)
		let strength = 0
		let total = 0
		let top = { name: 'base', weight: 0 }
		for (const el of sections) {
			const box = el.getBoundingClientRect()
			const middle = tall / 2
			const away = Math.max(box.top - middle, middle - box.bottom, 0) / tall
			const weight = Math.exp(-away * away * 14)
			const name = (el.dataset.mood ?? 'base') as Mood
			// a part can also stand between two moods: `data-blend` from 0 (its mood) to 1 (`data-blend-to`)
			const other = MOODS[(el.dataset.blendTo ?? name) as Mood][light ? 'light' : 'dark'].flat()
			const blend = Number(el.dataset.blend ?? 0)
			MOODS[name][light ? 'light' : 'dark'].flat().forEach((value, i) => {
				goal[i] += toRoot(value + (other[i] - value) * blend) * weight
			})
			strength += Number(el.dataset.field) * weight
			total += weight
			if (weight > top.weight) top = { name, weight }
		}
		if (total === 0) {
			goal.splice(0, 9, ...MOODS.base[light ? 'light' : 'dark'].flat().map(toRoot))
			strength = 0.35
			total = 1
		}
		if (root.dataset.mood !== top.name) root.dataset.mood = top.name
		const follow = snap || still || !colors ? 1 : 1 - Math.exp(-dt * 2.4)
		colors ??= goal.slice()
		colors = colors.map((value, i) => value + (goal[i] / total - value) * follow)
		amp += (strength / total - amp) * follow
		snap = false
	}
	const draw = (now: number) => {
		if (!painter) return
		const c = colors!
		painter.set('uRes', canvas.width, canvas.height)
		painter.set('uTime', still ? 20 : now / 1000)
		painter.set('uShift', window.scrollY / tall)
		painter.set('uAmp', amp)
		painter.set('uBg', bg[0], bg[1], bg[2])
		painter.set('uA', c[0], c[1], c[2])
		painter.set('uB', c[3], c[4], c[5])
		painter.set('uC', c[6], c[7], c[8])
		painter.draw()
		canvas.dataset.drawn = ''
	}
	const frame = (now: number) => {
		raf = 0
		if (document.hidden) return
		// the drift is slow: at rest a few frames are enough
		if (now - last >= (now < busy ? FRAME_MS : REST_MS) - 2) {
			step(Math.min(now - last, 100) / 1000)
			last = now
			draw(now)
		}
		if (still) return
		if (now < busy) wake()
		// at rest the page is not woken at every frame of the screen, only when the next drawing is due
		else if (!isModest()) pause = window.setTimeout(wake, last + REST_MS - 2 - performance.now())
	}
	const wake = () => {
		window.clearTimeout(pause)
		if (!raf) raf = requestAnimationFrame(frame)
	}
	const stir = () => {
		busy = performance.now() + 1200
		wake()
	}
	const enter = () => {
		sections = [...document.querySelectorAll<HTMLElement>('[data-field]')]
		readTheme()
		measure()
		wake()
	}
	// a phone can take the drawing away and give it back: meanwhile the plain background stays
	canvas.addEventListener('webglcontextlost', (event) => {
		event.preventDefault()
		painter = null
		delete canvas.dataset.drawn
	})
	canvas.addEventListener('webglcontextrestored', async () => {
		painter = await createPainter(gl, FRAGMENT)
		wake()
	})
	document.addEventListener('visibilitychange', wake)
	window.addEventListener('scroll', stir, { passive: true })
	window.addEventListener('resize', () => {
		measure()
		wake()
	})
	new MutationObserver(() => {
		const before = light
		readTheme()
		snap ||= before !== light
		wake()
	}).observe(root, { attributes: true, attributeFilter: ['class', 'data-mood'] })
	document.addEventListener('field:change', stir)
	document.addEventListener('astro:page-load', enter)
	enter()
}
