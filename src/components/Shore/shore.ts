// The closing scene: the coast of Médano Labs as a small model seen from the air, filmed from Diorama at four moments of
// its day and drawn with characters. What a cell is decides its character: strokes for grass, dots and rings for leaves,
// waves for water, the line of an edge for a roof or a dune. `ground.webp` says what is where; the film gives the light.
// The rules come from the ascii-diorama skill (github.com/JDhruv14/ascii-diorama, MIT).
// cspell:ignore fract highp LUMA Consolas Menlo Dhruv
import {
	createPainter,
	glyphSheet,
	reducedMotion,
	release,
	type Painter
} from '@components/Field/glyphs'
import { isModest, savesData, sharpness } from '@components/Field/pace'
import { clockThere } from '@utils/clock'

const MARKS = [...' .:;,|/-\\*+o#=%~']
const FONT = 'Consolas, Menlo, "DejaVu Sans Mono", monospace'
const ASPECT = 7 / 12
/** The place of a character in the sheet, for the shader. */
const at = (mark: string) => `${MARKS.indexOf(mark)}.`

/** What is in each cell of `ground.webp`, in steps of 32. */
const GROUND = { grass: 1, leaves: 2, houses: 3, sand: 5, water: 6 }

const LIGHT = `const vec3 LUMA=vec3(.3,.59,.11);
vec3 grade(vec3 c){c=pow(clamp(c*uGain,0.,1.),vec3(.85));return clamp(mix(vec3(dot(c,LUMA)),c,1.3),0.,1.);}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}`

/** One pixel per cell: which character goes there. */
const CHOOSE = `precision highp float;
uniform sampler2D uFilm, uGround; uniform vec2 uGrid; uniform vec4 uPart; uniform float uGain;
${LIGHT}
vec2 cell;
vec2 spot(vec2 to){return uPart.xy+clamp((cell+.5+to)/uGrid,0.,1.)*uPart.zw;}
vec3 tone(vec2 to){return grade((texture2D(uFilm,spot(to+vec2(-.22,-.2))).rgb+texture2D(uFilm,spot(to+vec2(.22,.2))).rgb)*.5);}
float light(vec2 to){return dot(tone(to),LUMA);}
void main(){
  cell=floor(gl_FragCoord.xy);
  vec3 color=tone(vec2(0.)); float l=dot(color,LUMA);
  float left=light(vec2(-1,0)), right=light(vec2(1,0)), above=light(vec2(0,-1)), below=light(vec2(0,1));
  float around=(left+right+above+below+light(vec2(-4,0))+light(vec2(4,0))+light(vec2(0,-3))+light(vec2(0,3)))/8., rise=l-around;
  vec2 slope=vec2(right-left,(below-above)*.58)*.5; float steep=length(slope);
  // the line of an edge runs across the slope
  float turn=mod(atan(slope.y,slope.x)+.3927,3.14159)/.7854;
  float edge=turn<1.?${at('|')}:turn<2.?${at('/')}:turn<3.?${at('-')}:${at('\\')};
  vec2 size=vec2(480.,196.);
  float ground=floor(texture2D(uGround,(floor(spot(vec2(0.))*size)+.5)/size).r*255./32.+.5);
  float lean=noise(cell*vec2(.23,.31))*.6+noise(cell*vec2(.06,.11)+9.)*.4, mark;
  if(ground==${GROUND.grass}.) mark=l<.14?${at('.')}:rise<-.04?${at(':')}:lean<.4?${at('\\')}:lean>.58?${at('/')}:lean>.46&&lean<.5?${at(',')}:${at('|')};
  else if(ground==${GROUND.leaves}.) mark=rise<-.1?${at('.')}:rise<-.03?${at(':')}:rise<.03?${at('*')}:rise<.09?${at('+')}:${at('o')};
  else if(ground==${GROUND.houses}.) mark=steep>.08?edge:rise>0.?${at('#')}:${at('=')};
  else if(ground==${GROUND.water}.){
    // foam, and whatever sails by, is what is light or warm on the water
    float foam=min(color.r,min(color.g,color.b)), warm=color.r-color.b;
    mark=foam>.62?${at('#')}:foam>.5?${at('%')}:foam>.42?${at('*')}:warm>.12&&rise>.16?${at('#')}:lean>.5?${at('~')}:${at('-')};
  }
  else mark=steep>.05?edge:rise>.035?${at(';')}:l>.5?${at(':')}:${at('.')};
  gl_FragColor=vec4(mark/255.,0.,0.,1.);
}`

const SHOW = `precision highp float;
uniform vec2 uRes, uGrid; uniform vec4 uPart; uniform float uScale, uMarks, uGain, uUnder, uFade;
uniform sampler2D uFilm, uCells, uSheet;
${LIGHT}
vec3 film(vec2 u){return texture2D(uFilm,uPart.xy+clamp(u,0.,1.)*uPart.zw).rgb;}
void main(){
  vec2 u=vec2(gl_FragCoord.x,uRes.y*uScale-gl_FragCoord.y)/uScale/uRes, at=u*uGrid, cell=floor(at), f=at-cell;
  vec2 mid=(cell+.5)/uGrid, one=1./uGrid;
  float mark=floor(texture2D(uCells,mid).r*255.+.5);
  float ink=texture2D(uSheet,vec2((mark+clamp(f.x,.03,.97))/uMarks,f.y)).a;
  vec3 own=grade((film(mid-one*.22)+film(mid+one*.22)+film(mid+one*vec2(.22,-.22))+film(mid+one*vec2(-.22,.22)))*.25);
  // under the characters, the film out of focus: the gaps still carry its color
  vec3 under=vec3(0.);
  for(int i=0;i<8;i++){float a=float(i)*2.39996; under+=film(u+vec2(cos(a),sin(a))*sqrt((float(i)+.5)/8.)*one*vec2(2.2,1.3));}
  under=grade(under*.125);
  // as with a lens close to a model, what is far up melts before the page takes over
  float far=1.-smoothstep(uFade*.5,uFade*1.5,u.y);
  vec3 col=mix(mix(under*uUnder,clamp(own*1.3+.02,0.,1.),ink*(1.-far*.75)),under,far*.45);
  // the coast comes apart along an uneven outline, like the letters of the page: first the ground, then loose letters
  vec2 spread=at*vec2(.0175,.03);
  float rough=noise(spread*3.2+11.)*.62+noise(spread*8.5+4.)*.38, up=u.y/uFade, h=hash(cell+3.);
  float a=smoothstep(0.,.62,up-rough*.72)+(hash(gl_FragCoord.xy)-.5)*.012;
  a=clamp(a,0.,1.)*smoothstep(0.,.12,up);
  float loose=smoothstep(h*.45,h*.45+.2,up-rough*.5)*ink*.8*smoothstep(0.,.1,up);
  gl_FragColor=vec4(mix(clamp(own*1.15,0.,1.)*loose,col,a),a+loose*(1.-a));
}`

/** The lightest of a picture, leaving the extremes out. */
function lightest(picture: CanvasImageSource) {
	const board = document.createElement('canvas')
	board.width = 96
	board.height = 46
	// read back at once: kept off the GPU, or the page waits for it
	const pen = board.getContext('2d', { willReadFrequently: true })!
	pen.drawImage(picture, 0, 0, 96, 46)
	const { data } = pen.getImageData(0, 0, 96, 46)
	const all = Array.from(
		{ length: 96 * 46 },
		(_, i) => data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114
	).sort((a, b) => a - b)
	return all[Math.floor(all.length * 0.985)]
}

const FILM = [960, 392]
/** The characters change less often than the film: they would flicker otherwise. */
const CHOOSE_MS = 1000 / 7

/** Daylight by the sun of that coast, which sets about 17:30 in winter and 19:50 in summer. Never the night: the sunset stays until midnight and the sunrise comes after it. */
const momentThere = () => {
	const [hours, minutes] = clockThere('en-GB').split(':').map(Number)
	const year = (Date.now() / 86_400_000 + 10) / 365.2422
	const tilt = -0.4093 * Math.cos(2 * Math.PI * year)
	// half the hours of light at 34.3° south, and how far the hour is from the middle of the day there
	const half = (Math.acos(Math.tan(0.599) * Math.tan(tilt)) * 12) / Math.PI
	const fromNoon = hours + minutes / 60 - 12.6
	if (Math.abs(fromNoon) < half - 1.2) return 'day'
	return fromNoon < 0 ? 'dawn' : 'dusk'
}

/** Draws while the section is on screen; returns what stops it. */
export function startShore(section: HTMLElement) {
	const canvas = section.querySelector<HTMLCanvasElement>('[data-scene]')!
	const clock = section.querySelector<HTMLElement>('[data-clock]')!
	const still = reducedMotion() || savesData()
	const film = document.createElement('video')
	film.muted = film.loop = film.playsInline = true
	const poster = new Image()
	let gl: WebGLRenderingContext | null = null
	let choosing: Painter | null = null
	let showing: Painter | null = null
	let picture: WebGLTexture | null = null
	let cells: WebGLTexture | null = null
	let target: WebGLFramebuffer | null = null
	let grid = [0, 0]
	let rolling = false
	let gain = 1
	let moment = ''
	let filmed = ''
	let prepared = false
	let asked = false
	let seen = false
	let stopped = false
	/** What takes back the picture asked for, while one is. */
	let forget: (() => void) | null = null
	let chosen = 0
	let skip = false

	const play = () => {
		if (seen && film.src && !document.hidden) void film.play().catch(() => {})
		else film.pause()
	}
	const choose = async () => {
		const now = momentThere()
		if (now === moment || !prepared) return
		moment = now
		rolling = false
		poster.src = `/shore/${now}.webp`
		section.style.setProperty('--shore', `url("${poster.src}")`)
		await poster.decode().catch(() => {})
		if (moment !== now || stopped || !poster.naturalWidth || !showing) return
		gain = Math.min(2.2, Math.max(1.05, 225 / lightest(poster)))
		picture = showing.texture(poster, picture)
		wake()
		void roll()
	}
	/** The film of this moment, once the section is near. */
	const roll = async () => {
		const now = moment
		if (still || !asked || !picture || filmed === now) return
		filmed = now
		// the whole file first: Safari does not play from a host that ignores byte ranges
		const file = await fetch(`/shore/${now}.mp4`).catch(() => null)
		if (!file?.ok || moment !== now || stopped) return
		URL.revokeObjectURL(film.src)
		film.src = URL.createObjectURL(await file.blob())
		film.addEventListener('playing', () => ((rolling = true), wake()), { once: true })
		play()
	}
	const tell = () => {
		clock.textContent = clockThere(document.documentElement.lang)
		void choose()
	}
	const draw = (now: number) => {
		if (!gl || !choosing || !showing || !picture) return
		const scale = sharpness(1.5)
		const w = canvas.clientWidth
		const h = canvas.clientHeight
		const width = Math.round(w * scale)
		const height = Math.round(h * scale)
		if (canvas.width !== width || canvas.height !== height) {
			canvas.width = width
			canvas.height = height
		}
		// the whole film where it fits; on a phone, the town, the boat and the surf
		const cell = w < 640 ? 5.6 : Math.max(6.2, w / 260)
		const size = [Math.round(w / cell), Math.round((h / cell) * ASPECT)]
		const cover = Math.max(w / FILM[0], h / FILM[1])
		const wide = w / (FILM[0] * cover)
		const high = h / (FILM[1] * cover)
		const part = [(1 - wide) * 0.62, (1 - high) * 0.5, wide, high]

		const resized = grid[0] !== size[0] || grid[1] !== size[1]
		if (rolling) picture = showing.texture(film, picture)
		if (resized) {
			grid = size
			cells = choosing.texture(new ImageData(grid[0], grid[1]), cells)
			target ??= gl.createFramebuffer()
			gl.bindFramebuffer(gl.FRAMEBUFFER, target)
			gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cells, 0)
		}
		if (resized || !rolling || now - chosen >= CHOOSE_MS) {
			chosen = now
			gl.bindFramebuffer(gl.FRAMEBUFFER, target)
			choosing.use()
			choosing.bind('uFilm', 0, picture)
			choosing.set('uGrid', grid[0], grid[1])
			choosing.set('uPart', ...part)
			choosing.set('uGain', gain)
			choosing.draw(grid[0], grid[1])
			gl.bindFramebuffer(gl.FRAMEBUFFER, null)
		}
		showing.use()
		showing.bind('uFilm', 0, picture)
		showing.bind('uCells', 1, cells)
		showing.set('uRes', w, h)
		showing.set('uGrid', grid[0], grid[1])
		showing.set('uPart', ...part)
		showing.set('uScale', scale)
		showing.set('uUnder', 0.5)
		showing.set('uGain', gain)
		showing.set('uFade', 0.34)
		showing.draw()
		section.dataset.drawn = ''
	}
	const frame = (now: number) => {
		forget = null
		if (stopped || !seen || document.hidden) return
		// a modest device draws one of every two pictures of the film
		skip = isModest() && rolling && !skip
		if (!skip) draw(now)
		if (rolling) wake()
	}
	/** Once per picture of the film, never more. */
	const wake = () => {
		if (forget || stopped) return
		if (rolling && !film.paused && 'requestVideoFrameCallback' in film) {
			const asked = film.requestVideoFrameCallback(frame)
			forget = () => film.cancelVideoFrameCallback(asked)
		} else {
			const asked = requestAnimationFrame(frame)
			forget = () => cancelAnimationFrame(asked)
		}
	}
	let context: WebGLRenderingContext | null = null
	/** Without WebGL the poster behind the canvas is the scene. */
	const prepare = async () => {
		if (stopped) return
		context = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: true })
		if (!context) return
		const made = await Promise.all([createPainter(context, CHOOSE), createPainter(context, SHOW)])
		if (!made[0] || !made[1] || stopped) return
		const sheet = await glyphSheet(MARKS, ASPECT, FONT)
		const ground = new Image()
		ground.src = '/shore/ground.webp'
		await ground.decode().catch(() => {})
		if (stopped || !ground.naturalWidth) return
		made[0].use()
		made[0].bind('uGround', 2, made[0].texture(ground))
		made[1].use()
		made[1].bind('uSheet', 3, made[1].texture(sheet))
		made[1].set('uMarks', MARKS.length)
		gl = context
		;[choosing, showing] = made
	}
	// the drawing is made ready in a quiet moment, so that arriving does not stop the scroll
	let ready: Promise<void> | undefined
	const readied = () =>
		(ready ??= prepare().then(() => {
			prepared = true
			return choose()
		}))
	const quiet = window.setTimeout(() => {
		if ('requestIdleCallback' in window) requestIdleCallback(() => void readied())
		else void readied()
	}, 2500)
	// the film is asked for a screen before it is needed
	const near = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return
			asked = true
			near.disconnect()
			void readied().then(roll)
		},
		{ rootMargin: '100%' }
	)
	const again = () => {
		// one asked to a paused film comes only when it plays again, next to the new one
		forget?.()
		forget = null
		play()
		wake()
	}
	// a phone can take the drawing away: the poster comes back
	canvas.addEventListener('webglcontextlost', () => {
		gl = null
		delete section.dataset.drawn
	})
	const sight = new IntersectionObserver(([entry]) => {
		seen = entry.isIntersecting
		again()
	})

	tell()
	const minute = window.setInterval(tell, 15_000)
	near.observe(section)
	sight.observe(section)
	document.addEventListener('visibilitychange', again)
	window.addEventListener('resize', wake)
	return () => {
		stopped = true
		forget?.()
		film.pause()
		URL.revokeObjectURL(film.src)
		window.clearInterval(minute)
		window.clearTimeout(quiet)
		near.disconnect()
		sight.disconnect()
		document.removeEventListener('visibilitychange', again)
		window.removeEventListener('resize', wake)
		release(context)
	}
}
