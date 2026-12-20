// Makes a picture appear, or change into another, through characters. At rest there is only the picture.
// cspell:ignore fract highp
import { createPainter, GLYPHS, glyphSheet, reducedMotion } from './glyphs'
import { sharpness } from './pace'

const FRAGMENT = `precision highp float;
uniform vec2 uRes; uniform float uT, uFrom, uCell, uGlyphs, uScale; uniform vec4 uFitA, uFitB;
uniform sampler2D uOld, uNew, uSheet;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// the mean of four points, so a lone bright detail does not fill its whole cell
vec3 mean(sampler2D s,vec2 m,vec4 fit){
  vec2 d=uCell*.27/uRes; vec3 c=vec3(0.);
  c+=texture2D(s,clamp(m+d,0.,1.)*fit.xy+fit.zw).rgb;
  c+=texture2D(s,clamp(m-d,0.,1.)*fit.xy+fit.zw).rgb;
  c+=texture2D(s,clamp(m+vec2(d.x,-d.y),0.,1.)*fit.xy+fit.zw).rgb;
  c+=texture2D(s,clamp(m+vec2(-d.x,d.y),0.,1.)*fit.xy+fit.zw).rgb;
  return c*.25;
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y*uScale-gl_FragCoord.y)/uScale;
  vec2 cell=floor(px/uCell), mid=(cell+.5)*uCell, u=px/uRes, m=clamp(mid/uRes,0.,1.);
  float h=hash(cell);
  float start=(m.x*.75+m.y*.25)*.5+h*.1, t=(uT-start)/.38;
  vec3 next=mean(uNew,m,uFitB), prev=mean(uOld,m,uFitA);
  vec3 tone=mix(next,mix(prev,next,clamp(t,0.,1.)),uFrom);
  float l=pow(dot(tone,vec3(.299,.587,.114)),.5);
  vec2 f=fract(px/uCell);
  float ink=texture2D(uSheet,vec2((floor(clamp(l+(h-.5)*.3,0.,.999)*uGlyphs)+f.x)/uGlyphs,f.y)).a;
  // the cell's own color, with the character a step lighter or darker on it: never a dark box
  vec3 mark=l>.72?tone*.62:tone*1.45+.1;
  vec3 code=mix(tone,clamp(mark,0.,1.),ink*.85);
  // the picture melts into its characters and they melt into the next one
  vec3 was=texture2D(uOld,u*uFitA.xy+uFitA.zw).rgb, will=texture2D(uNew,u*uFitB.xy+uFitB.zw).rgb;
  code=mix(code,mix(will,mix(was,will,clamp(t,0.,1.)),uFrom),.3);
  vec3 col=mix(mix(was,code,max(smoothstep(0.,.3,t),1.-uFrom)),will,smoothstep(.66,1.,t));
  vec4 o=vec4(col,mix(smoothstep(0.,.45,t),1.,uFrom));
  gl_FragColor=vec4(o.rgb*o.a,o.a);
}`

const FORM_MS = 1350
/** slow at both ends, so it starts and settles without a jolt */
const ease = (t: number) => t * t * (3 - 2 * t)

/** A loaded picture, a clip at the moment it has reached, or a change that was still going on. */
type Picture = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement

type Former = Awaited<ReturnType<typeof createFormer>>

async function createFormer() {
	const board = document.createElement('canvas')
	const gl = board.getContext('webgl', { antialias: false, premultipliedAlpha: true })
	const painter = gl && (await createPainter(gl, FRAGMENT))
	if (!gl || !painter) return null
	const sheet = painter.texture(await glyphSheet())
	const textures = new Map<string, WebGLTexture | null>()

	/** The part of the picture that `object-fit: cover` shows, as scale and offset. */
	const fit = (image: Picture, w: number, h: number) => {
		if (image instanceof HTMLCanvasElement) return [1, 1, 0, 0]
		const size =
			image instanceof HTMLImageElement
				? image.naturalWidth / image.naturalHeight
				: image.videoWidth / image.videoHeight
		const ratio = w / h / size
		return ratio < 1 ? [ratio, 1, (1 - ratio) / 2, 0] : [1, 1 / ratio, 0, 0]
	}
	let moment: WebGLTexture | null = null
	const nameOf = (image: HTMLImageElement) => image.currentSrc || image.src
	const textureOf = (image: Picture) => {
		if (!(image instanceof HTMLImageElement)) return moment
		const key = nameOf(image)
		if (!textures.has(key)) textures.set(key, painter.texture(image))
		return textures.get(key)!
	}
	/** Decoded away from the main thread and uploaded before it is needed. */
	const warm = async (image: HTMLImageElement) => {
		if (textures.has(nameOf(image))) return
		await image.decode()
		const bitmap = await createImageBitmap(image)
		if (!textures.has(nameOf(image))) textures.set(nameOf(image), painter.texture(bitmap))
		bitmap.close()
	}
	/** Keeps what a clip, or an unfinished change, shows now. */
	const hold = (old: HTMLVideoElement | HTMLCanvasElement) => {
		if (old instanceof HTMLCanvasElement) {
			// where the picture had not formed yet there is only the page
			const ctx = old.getContext('2d')!
			ctx.globalCompositeOperation = 'destination-over'
			ctx.fillStyle = getComputedStyle(document.body).backgroundColor
			ctx.fillRect(0, 0, old.width, old.height)
			ctx.globalCompositeOperation = 'source-over'
		}
		moment = painter.texture(old, moment)
	}

	const paint = (
		target: HTMLCanvasElement,
		next: HTMLImageElement,
		old: Picture | null,
		t: number
	) => {
		const w = target.clientWidth
		const h = target.clientHeight
		const scale = sharpness(1.5)
		const width = Math.round(w * scale)
		const height = Math.round(h * scale)
		if (board.width !== width || board.height !== height) {
			board.width = width
			board.height = height
		}
		if (target.width !== width || target.height !== height) {
			target.width = width
			target.height = height
		}
		painter.bind('uNew', 0, textureOf(next))
		painter.bind('uOld', 1, textureOf(old ?? next))
		painter.bind('uSheet', 2, sheet)
		painter.set('uRes', w, h)
		painter.set('uScale', scale)
		painter.set('uT', t)
		painter.set('uFrom', old ? 1 : 0)
		painter.set('uCell', w < 480 ? 8 : 12)
		painter.set('uGlyphs', GLYPHS.length)
		painter.set('uFitA', ...fit(old ?? next, w, h))
		painter.set('uFitB', ...fit(next, w, h))
		gl.clear(gl.COLOR_BUFFER_BIT)
		painter.draw()
		const ctx = target.getContext('2d')!
		ctx.clearRect(0, 0, width, height)
		ctx.drawImage(board, 0, 0)
	}
	return { paint, warm, hold }
}

let former: Promise<Former> | undefined
const getFormer = () => (former ??= createFormer().catch(() => null))

/** Leaves a picture ready to change into. */
export async function warm(image: HTMLImageElement) {
	if (!reducedMotion()) await (await getFormer())?.warm(image).catch(() => {})
}

const runs = new WeakMap<HTMLElement, number>()
const changes = new WeakMap<HTMLElement, Promise<void>>()

/** Resolves when nothing is forming on the frame: a clip waits for it. */
export const formed = (frame: HTMLElement) => changes.get(frame) ?? Promise.resolve()

/**
 * Plays the change on a `[data-forms]` frame. `old` keeps the frame full while it changes, and `covered` runs once the
 * canvas hides what is under it: the moment to swap the picture, the clip and the colors without a jump.
 */
export function form(
	frame: HTMLElement,
	next: HTMLImageElement,
	old: Picture | null = null,
	covered = () => {}
) {
	const change = play(frame, next, old, covered)
	changes.set(frame, change)
	return change
}

async function play(
	frame: HTMLElement,
	next: HTMLImageElement,
	old: Picture | null,
	covered: () => void
) {
	const run = (runs.get(frame) ?? 0) + 1
	runs.set(frame, run)
	const canvas = frame.querySelector('canvas')!
	const finish = () => {
		delete frame.dataset.waiting
		canvas.hidden = true
	}
	const former = reducedMotion() ? null : await getFormer()
	await (former ? former.warm(next) : next.decode()).catch(() => {})
	if (runs.get(frame) !== run) return
	if (!former || !next.naturalWidth) {
		covered()
		return finish()
	}
	if (old && !(old instanceof HTMLImageElement)) former.hold(old)

	// the first moment is drawn before the canvas shows, so it never shows an old one
	canvas.hidden = false
	former.paint(canvas, next, old, 0)
	covered()
	const start = performance.now()
	return new Promise<void>((done) => {
		const tick = (now: number) => {
			if (runs.get(frame) !== run || !frame.isConnected) return done()
			const t = Math.min(1, Math.max(0, now - start) / FORM_MS)
			former.paint(canvas, next, old, ease(t) * 1.02)
			if (t < 1) return requestAnimationFrame(tick)
			finish()
			done()
		}
		requestAnimationFrame(tick)
	})
}

/** Pictures below the fold form as they come into view, once. */
export function formOnArrival() {
	if (reducedMotion()) return () => {}
	const frames = [...document.querySelectorAll<HTMLElement>('[data-forms="arrive"]')]
	const sight = new IntersectionObserver(
		(entries) => {
			for (const { isIntersecting, target } of entries) {
				if (!isIntersecting) continue
				sight.unobserve(target)
				const frame = target as HTMLElement
				void form(frame, frame.querySelector('img')!)
			}
		},
		{ threshold: 0.04 }
	)
	for (const frame of frames) {
		if (frame.getBoundingClientRect().top < window.innerHeight * 0.8) continue
		frame.dataset.waiting = ''
		sight.observe(frame)
	}
	return () => sight.disconnect()
}
