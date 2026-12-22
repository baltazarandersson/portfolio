// The closing scene: butiá palms by the sea in Uruguay, made only of characters. Nothing is filmed or loaded: for each
// cell of a grid a shader decides what is there and writes a character and its color, and a second one draws the letters
// over the page. The theme decides the hour, and the sun travels when it changes.
// Leaves and grass are strokes, water is waves, sand is dots, the sun is solid. Few things, few colors and a lot of air.
// cspell:ignore fract highp Consolas Menlo Valizas wgggw hwgrl
import {
	createPainter,
	glyphSheet,
	reducedMotion,
	release,
	type Painter
} from '@components/Field/glyphs'
import { isModest, sharpness } from '@components/Field/pace'
import { clockThere } from '@utils/clock'

const MARKS = [..." .':-~=o%#/\\|^v"]
const FONT = '"Heming Variable", Consolas, Menlo, "DejaVu Sans Mono", monospace'
const ASPECT = 0.56
/** Where the sea ends, in parts of the height. */
const HORIZON = 0.4
/** The place of a character in the sheet, for the shader. */
const at = (mark: string) => `${MARKS.indexOf(mark)}.`
/** The scene changes this often: letters read better when they do not flicker. */
const STEP_MS = 1000 / 14
/** How long the sun takes from one hour to the other. */
const TRAVEL_MS = 1400

/** Where each palm stands, from the back to the front: across (of half the width), up, height and what makes it itself. */
const GROVE = {
	wide: [
		[-0.83, 0.44, 0.15, 4],
		[-0.7, 0.43, 0.11, 9],
		[0.4, 0.41, 0.29, 5],
		[0.82, 0.38, 0.34, 8],
		[0.62, 0.33, 0.45, 12]
	],
	narrow: [
		[-0.86, 0.43, 0.12, 9],
		[0.2, 0.4, 0.27, 5],
		[0.62, 0.32, 0.45, 12]
	]
}

/**
 * The red chalana of Valizas, the fishing boat that also sails in the studio's coast in 3D: its letters, and what each one
 * is made of (red hull, white paint, glass, rope, lamp).
 */
const BOAT = [
	'         o        ',
	"   .---. |'       ",
	"   |===| | '.     ",
	"   |#:#| |   '. %|",
	'\\================/',
	' \\##############/ '
]
const PAINT = [
	'         l        ',
	'   wwwww wr       ',
	'   wwwww w rr     ',
	'   wgggw w   rr gg',
	'wwwwwwwwwwwwwwwwww',
	' hhhhhhhhhhhhhhhh '
]
/** Where its lamp is. */
const LAMP = [9, 0]
/** How far it goes in a second, and the seconds between one crossing and the next. */
const SPEED = 0.06
const REST = 30
/** The herons that wait by the point of sand and leave when the boat comes near. */
const HERONS = 2

const isDay = () => !document.documentElement.classList.contains('dark')

/**
 * One pixel per cell: its color, and in the alpha its character plus 16 for each of the 15 steps of its strength.
 * Lengths are parts of the height of the scene; x goes from the middle and y from the lower edge.
 */
const CHOOSE = `precision highp float;
const int PALMS=${GROVE.wide.length}, HERONS=${HERONS};
const vec2 SHIP=vec2(${BOAT[0].length},${BOAT.length}), LAMP=vec2(${LAMP});
uniform vec2 uGrid; uniform float uTime, uDay, uHalf, uTall; uniform vec4 uPalms[PALMS];
uniform sampler2D uShip; uniform vec2 uBoat; uniform vec3 uHerons[HERONS];
const float HORIZON=${HORIZON};
vec2 one; float cellY; bool aboard;
vec3 ink; float mark, force;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec3 c(float r,float g,float b){return vec3(r,g,b)/255.;}
vec3 ramp(vec3 a,vec3 b,vec3 d,float t){t=clamp(t,0.,1.);return t<.5?mix(a,b,t*2.):mix(b,d,t*2.-1.);}
void put(float m,vec3 color,float strong){mark=m;ink=color;force=strong;}
/** The stroke that runs like a line of this slope. */
float stroke(float dy,float dx){float a=atan(dy,dx);if(a>1.5708)a-=3.14159;if(a<-1.5708)a+=3.14159;return abs(a)<.3?${at('-')}:abs(a)>1.22?${at('|')}:a>0.?${at('/')}:${at('\\')};}

void palm(vec2 p,vec2 foot,float size,float seed,vec2 sun){
  float R=size*.46, wind=sin(uTime*.8+foot.x*2.)*.5+sin(uTime*.33+seed)*.5;
  float lean=(hash(vec2(seed,1.))-.5)*size*.4;
  vec2 top=foot+vec2(lean+wind*size*.01,size);
  if(abs(p.x-top.x)>R*1.5+abs(lean)||p.y<foot.y-.02||p.y>top.y+R*1.2)return;
  float side=sign(sun.x-top.x), h=(p.y-foot.y)/size, far=smoothstep(.2,.14,size), full=mix(1.,.55,far), out_=length((p-top)/R);
  vec3 air=mix(c(60.,98.,102.),c(92.,134.,126.),uDay);
  vec3 dark=mix(mix(c(22.,84.,70.),c(14.,74.,60.),uDay),air,far), mid=mix(mix(c(52.,154.,96.),c(30.,114.,70.),uDay),air,far), light=mix(mix(c(196.,216.,112.),c(112.,146.,38.),uDay),air,far*.8);
  if(h>=0.&&h<1.02){
    float x=foot.x+(top.x-foot.x)*h*h, w=max(size*mix(.036,.022,h),one.x*.55), t=.5+.5*(p.x-x)/w*side;
    if(abs(p.x-x)<w)put(far>.5?${at('|')}:mod(floor(p.y/cellY),2.)<1.?${at('#')}:${at('=')},mix(ramp(mix(c(92.,56.,44.),c(84.,46.,28.),uDay),mix(c(158.,98.,64.),c(124.,72.,38.),uDay),mix(c(224.,152.,98.),c(168.,104.,52.),uDay),t),air,far),full*mix(.5,.95,smoothstep(0.,.35,h)));
  }
  // what hangs dry under the crown
  if(far<.5)for(int i=0;i<4;i++){
    float k=float(i)/3.*2.-1., dx=k*R*.42, t=(p.x-top.x)/dx, drop=R*(.56-.16*abs(k));
    if(t<0.||t>1.||p.y<top.y-drop-one.y*.5)continue;
    float slope=-2.*drop*t/dx, off=(top.y-drop*t*t-p.y)/sqrt(1.+slope*slope);
    if(abs(off)<one.y*.55)put(stroke(slope,1.),mix(c(176.,104.,60.),c(146.,82.,36.),uDay),mix(.9,.35,t));
  }
  // the leaves: arcs from the heart of the crown, the ones behind first
  for(int j=0;j<2;j++)for(int i=0;i<8;i++){
    float n=float(i), k=(n+float(j)*.5)/7.*2.-1.; if(k>1.05)continue;
    float r1=hash(vec2(seed+n,float(j)*7.+3.)), th=k*1.78+(r1-.5)*.18+wind*.05*(1.-abs(k)*.4);
    float reach=R*(.92+.24*r1)*(j==0?.86:1.), dx=sin(th)*reach*.88; dx+=sign(k+.0001)*R*.24;
    float t=(p.x-top.x)/dx; if(t<0.||t>1.)continue;
    float rise=cos(th)*reach*1.05+R*.38, fall=R*(.74+.34*abs(k))+wind*R*.04*sin(n*1.7+uTime*1.4);
    float y=top.y+rise*t-fall*t*t, slope=(rise-2.*fall*t)/dx, d=(y-p.y)/sqrt(1.+slope*slope), w=R*.078*sin(3.1416*pow(t,.6));
    if(d<-one.y*.5||d>w+one.y*.35||p.y<top.y+min(0.,rise-fall)-one.y*.6)continue;
    float lit=(j==0?.04:.42)+.32*k*side+.26*(1.-clamp(d/(w+.001),0.,1.));
    put(t>.94?${at("'")}:stroke(slope,1.),ramp(dark,mid,light,lit),full*(j==0?.72:1.)*mix(1.,.3,smoothstep(.35,1.2,out_))*(.82+.18*lit));
  }
  // butiá: its fruit is the other orange of the scene
  vec2 f=(p-top-vec2(side*R*.12,-R*.13))/vec2(R*.12,R*.1);
  if(far<.5&&dot(f,f)<1.)put(${at('o')},mix(c(255.,158.,66.),c(222.,98.,16.),uDay),1.);
}

/** The chalana with its wake, what the water gives back of it and, once the sun is down, its lamp. */
void boat(vec2 cell,bool hidden){
  vec2 on=cell-uBoat; float down=on.y-SHIP.y+1., behind=-on.x, break_=noise(vec2(cell.x*.33,cell.y*3.1+uTime*.7)), night=1.-uDay;
  vec3 lamp=c(255.,214.,128.), foam=mix(c(214.,232.,226.),c(28.,88.,102.),uDay), hull=mix(c(214.,60.,44.),c(178.,34.,22.),uDay);
  if(hidden&&down>0.)return;
  if(down>=0.&&behind>0.&&behind<34.){
    float open=abs(down*7.+2.-behind)/9., trail=(1.-behind/34.)*max(0.,1.-open);
    if(down<3.&&trail>break_*.5)put(trail>.55?${at('=')}:${at('~')},foam,trail*.9+.1);
  }
  if(down>0.&&down<3.&&on.x>down&&on.x<SHIP.x-1.-down&&break_>.3+down*.13)put(${at('~')},hull,.62-down*.17);
  if(down==0.&&(on.x==SHIP.x-1.||on.x==SHIP.x))put(${at('~')},foam,.85);
  vec2 lit=(cell-uBoat-LAMP)*one;
  if(night>0.){
    float glow=.6*pow(clamp(1.-length(lit)/.075,0.,1.),1.6)*night;
    if(down<0.&&glow>.05&&hash(cell+5.)<glow*2.){put(glow>.24?${at(':')}:${at('.')},lamp,glow+.12);aboard=true;}
    if(down>0.&&down<8.&&abs(on.x-LAMP.x+(break_-.5)*2.)<1.6-down*.1&&break_>.24+down*.05)put(down<4.?${at('=')}:${at('-')},lamp,(.95-down*.11)*night);
  }
  if(on.x<0.||on.y<0.||on.x>=SHIP.x||on.y>=SHIP.y)return;
  vec4 made=floor(texture2D(uShip,(on+.5)/SHIP)*255.+.5);
  if(made.b<1.)return;
  vec3 white=mix(c(238.,230.,210.),c(74.,60.,50.),uDay);
  aboard=true;
  put(made.r,made.g<1.?hull:made.g<2.?white:made.g<3.?mix(c(120.,176.,186.),c(52.,112.,122.),uDay):made.g<4.?mix(c(150.,140.,124.),c(120.,98.,78.),uDay):mix(lamp,c(120.,98.,78.),uDay),made.b/255.);
}
/** A heron: still on its legs, or on the wing. */
void heron(vec2 cell,vec3 bird){
  vec2 on=cell-bird.xy; if(bird.z==0.||abs(on.x)>1.||on.y>0.||on.y<-2.)return;
  float strong=fract(abs(bird.z)), mark_=0.;
  // the beak and the head, the neck down to the body, a leg
  if(bird.z<0.)mark_=on.y==0.?(on.x==1.?${at('|')}:0.):on.y==-1.?(on.x==0.?${at('\\')}:on.x==1.?${at('%')}:0.):on.x==-1.?${at('-')}:on.x==0.?${at('.')}:0.;
  else if(on.y==0.)mark_=mod(floor(bird.z),2.)<1.?(on.x==0.?${at('v')}:${at('~')}):(on.x==0.?${at('^')}:${at('-')});
  if(mark_>0.)put(mark_,mix(c(228.,232.,220.),c(40.,78.,88.),uDay),strong);
}

void main(){
  aboard=false;
  one=vec2(2.*uHalf,uTall)/uGrid; cellY=one.y;
  vec2 cell=floor(gl_FragCoord.xy); cell.y=uGrid.y-1.-cell.y;
  vec2 p=vec2(((cell.x+.5)/uGrid.x*2.-1.)*uHalf,(1.-(cell.y+.5)/uGrid.y)*uTall);
  float r=hash(cell+vec2(3.,7.)), wide=smoothstep(.75,1.15,uHalf), x=p.x/uHalf;
  vec2 sun=vec2(mix(-.36,-.27,wide)*uHalf,HORIZON+mix(.035,.21,uDay)); float big=mix(.135,.115,uDay);
  vec3 fire=mix(c(255.,112.,44.),c(206.,74.,12.),uDay), gold=mix(c(255.,178.,88.),c(228.,124.,28.),uDay);
  vec3 deep=mix(c(48.,96.,112.),c(98.,146.,146.),uDay), sea=mix(c(84.,150.,160.),c(44.,112.,124.),uDay), foam=mix(c(178.,214.,212.),c(24.,84.,98.),uDay);
  vec3 sand=mix(c(168.,124.,88.),c(150.,104.,60.),uDay);
  mark=0.;force=0.;ink=vec3(0.);

  // a few warm lines of cloud around the sun
  float up=p.y-HORIZON;
  if(up>0.){
    float near=1.-smoothstep(.1,1.05,abs(p.x-sun.x)/uHalf), row=hash(vec2(cell.y,4.)), away=length(p-sun)/big;
    float drift=noise(vec2(cell.x*.085+uTime*.03*(row+.3)+row*40.,cell.y*2.7))-1.04+near*.42-up*.7;
    if(row>.35&&drift>0.)put(${at('-')},mix(mix(c(150.,86.,66.),c(214.,146.,84.),uDay),fire,near*.5),.12+drift*3.2);
    // its light comes loose around it
    float halo=.44*pow(clamp(1.-(away-1.)/1.5,0.,1.),2.2);
    if(away>=1.&&halo>force&&r<halo*1.5)put(halo>.3?${at('=')}:halo>.2?${at('-')}:halo>.09?${at(':')}:${at('.')},fire,halo);
    if(away<1.+(r-.5)*.1){float k=clamp((p.y-sun.y)/big*.5+.5,0.,1.);put(noise(vec2(cell.x*.12-uTime*.1,cell.y*.9))>.26+away*.2?${at('#')}:${at('=')},ramp(fire,mix(fire,gold,.5),gold,k),mix(1.,.62,away*away));}
  }
  for(int i=0;i<3;i++){
    float n=float(i); vec2 b=vec2(mod(uTime*(.014+.003*n)+n*.11+.5,uHalf*2.+.4)-uHalf-.2,HORIZON+.4+.04*sin(n*2.3)+.01*sin(uTime*.8+n));
    if(all(lessThan(abs(p-b),one*.5)))put(sin(uTime*4.5+n*2.)>0.?${at('v')}:${at('^')},sea,.75);
  }
  // dunes far away on the other side, so that the grove has an answer
  float dune=.085*smoothstep(-.22,-1.,x)*(.75+.5*noise(vec2(p.x*3.4,8.)));
  if(up>0.&&up<dune)put(up>dune-one.y||noise(vec2(cell.x*.13,cell.y))>.55?${at(':')}:${at('.')},mix(c(126.,112.,100.),c(150.,118.,80.),uDay),.62*smoothstep(-.2,-.95,x)+.08);

  // the sea: full at the horizon, with fewer strokes as it comes near, until it is the page
  float d=-up;
  if(d>=0.){
    float wave=noise(vec2(cell.x*.075+uTime*.2,cell.y*1.7-uTime*.07)), near=d/HORIZON;
    float over=wave-.25-near*.36, glint=.18*exp(-abs(p.x-sun.x)*3.2);
    if(d<one.y)over=max(over,.1);
    if(over>0.){float swell=smoothstep(0.,.42,over);put(swell>.84?${at('=')}:swell>.2?${at('~')}:${at('-')},ramp(deep,sea,foam,swell*.78+glint),mix(.16,.86,swell)*mix(1.,.72,near)+glint);}
    float path_=abs(p.x-sun.x)/(big*(.4+.85*noise(vec2(uTime*.4,cell.y*.9)))*(1.+near*.8));
    if(path_<1.&&noise(vec2(cell.x*.2,cell.y*2.3+uTime*.5))>.3+near*.26)put(path_<.45&&near<.6?${at('#')}:${at('=')},mix(fire,gold,noise(vec2(cell.x*.3,cell.y+uTime*.6))),(1.-path_*path_*.75)*mix(1.,.5,near));
  }

  // a point of sand comes in from the right, with the grove on it, and the boat goes behind it
  float from=mix(-.12,.1,wide);
  boat(cell,x>from);
  float into=clamp((x-from)/(1.-from),0.,1.);
  float ridge=HORIZON+.085*pow(into,.8)+.03*(noise(vec2(p.x*5.+3.,1.))-.5)*into, shore=HORIZON-.24*pow(into,1.2)-.025*noise(vec2(p.x*9.,4.));
  if(x>from&&p.y<ridge&&p.y>shore){
    float grain=noise(vec2(cell.x*.11,cell.y*.8)), tuft=noise(vec2(cell.x*.13+5.,cell.y*.42)), low=(p.y-shore)/one.y;
    float come=smoothstep(0.,.22,into)*.75+.25;
    if(low<1.)put(${at('~')},foam,.55);
    else if(tuft>.52&&low>2.){float sway=noise(vec2(cell.x*.1-uTime*.3,cell.y*.3));put(sway<.44?${at('\\')}:sway>.58?${at('/')}:${at('|')},ramp(mix(c(40.,96.,66.),c(40.,92.,50.),uDay),mix(c(92.,146.,82.),c(78.,116.,46.),uDay),mix(c(180.,196.,104.),c(126.,142.,42.),uDay),tuft*2.2-1.05+(r-.5)*.3),(.42+1.5*(tuft-.52))*come);}
    else put(grain>.7?${at('%')}:grain>.34?${at(':')}:${at('.')},sand*mix(.8,1.12,grain),(.2+.5*grain)*come);
  }

  for(int i=0;i<HERONS;i++)heron(cell,uHerons[i]);

  // the grove, from the back to the front; the boat goes before the far ones
  for(int i=0;i<PALMS;i++)if(uPalms[i].z>0.&&!(aboard&&uPalms[i].z<.2))palm(p,uPalms[i].xy,uPalms[i].z,uPalms[i].w,sun);
  // near the lower edge everything thins out, and where the strength goes the letters come loose, as in the rest of the page
  force=clamp(force,0.,1.)*mix(.3,1.,smoothstep(0.,.16,p.y));
  if(force<r*.34)mark=0.;
  gl_FragColor=vec4(ink,(mark+floor(force*15.+.5)*16.)/255.);
}`

const SHOW = `precision highp float;
uniform vec2 uRes, uGrid; uniform float uMarks;
uniform sampler2D uCells, uSheet;
vec4 cellAt(vec2 c){return texture2D(uCells,(clamp(vec2(c.x,uGrid.y-1.-c.y),vec2(0.),uGrid-1.)+.5)/uGrid);}
float code(vec4 c){return floor(c.a*255.+.5);}
void main(){
  vec2 u=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes, at=u*uGrid, cell=floor(at), f=at-cell;
  vec4 c=cellAt(cell); float force=floor(code(c)/16.)/15., ink=texture2D(uSheet,vec2((mod(code(c),16.)+f.x)/uMarks,f.y)).a;
  // behind each letter, a trace of its own color that goes before the letter does
  float body=force*force*.2, a=mix(body,1.,ink*mix(.34,1.,force));
  gl_FragColor=vec4(c.rgb*a,a);
}`

/** The boat as a small picture: in each pixel a letter, what it is made of and its strength. */
function shipSheet() {
	const sheet = new ImageData(BOAT[0].length, BOAT.length)
	BOAT.forEach((row, y) =>
		[...row].forEach((mark, x) => {
			const paint = 'hwgrl'.indexOf(PAINT[y][x])
			if (paint < 0) return
			sheet.data.set(
				[MARKS.indexOf(mark), paint, paint === 3 ? 130 : 255, 255],
				(y * sheet.width + x) * 4
			)
		})
	)
	return sheet
}

/**
 * Where the boat and the herons are after it has sailed these seconds, in cells. It comes in from the left, goes behind
 * the point of sand and leaves; it is already in sight the first time, and without motion it lies by the sun.
 */
function voyage(
	sailed: number,
	still: boolean,
	half: number,
	tall: number,
	cols: number,
	rows: number
) {
	const unit = (2 * half) / cols
	const long = BOAT[0].length * unit
	const point = half > 0.95 ? 0.1 * half : -0.12 * half
	const crossing = (2 * half + long + 36 * unit) / SPEED
	const now = (sailed + long / SPEED) % (crossing + REST)
	const stern = still ? point - long * 1.35 : now * SPEED - half - long
	const col = (x: number) => Math.round((x / half / 2 + 0.5) * cols)
	const row = (y: number) => Math.floor((1 - y / tall) * rows)
	// it draws away as it nears the point, to go behind it
	const away = Math.min(1, Math.max(0, (stern + long - point + 0.3) / 0.36))
	const herons = Array.from({ length: HERONS }, (_, i) => {
		const x = point + 0.03 + i * 0.075
		const y = HORIZON - 0.075 - i * 0.03
		const flown = still ? 0 : (stern + long - x + 0.42) / SPEED - i * 0.7
		if (flown <= 0) return [col(x), row(y), -0.75]
		// they come back while the boat is away
		const back = now - crossing - REST + 4
		if (back > 0) return [col(x), row(y), -Math.min(0.75, back / 4)]
		const there = 0.75 * Math.min(1, Math.max(0, (7 - flown) / 2))
		return [
			col(x - 0.07 * flown + 0.03 * i),
			row(y + 0.12 + 0.05 * flown),
			there && Math.floor(flown * 3.2 + i) + there
		]
	})
	return { boat: [col(stern), row(HORIZON - 0.05 * (1 - away)) - BOAT.length + 1], herons }
}

/** Draws while the section is on screen; returns what stops it. */
export function startShore(section: HTMLElement) {
	const canvas = section.querySelector<HTMLCanvasElement>('[data-scene]')!
	const clock = section.querySelector<HTMLElement>('[data-clock]')!
	const still = reducedMotion()
	let gl: WebGLRenderingContext | null = null
	let choosing: Painter | null = null
	let showing: Painter | null = null
	let letters: WebGLTexture | null = null
	let cells: WebGLTexture | null = null
	let ship: WebGLTexture | null = null
	let sailed = 0
	let target: WebGLFramebuffer | null = null
	let grid = [0, 0]
	let lettered = ''
	let day = isDay() ? 1 : 0
	let seen = false
	let stopped = false
	let asked = 0
	let pause = 0
	let drawn = 0

	const tell = () => {
		clock.textContent = clockThere(document.documentElement.lang)
	}
	/** The letters are drawn at the size they are shown, so they stay sharp. */
	const letter = async (wide: number, tall: number) => {
		const size = `${wide}x${tall}`
		if (lettered === size) return
		lettered = size
		const sheet = await glyphSheet(MARKS, wide / tall, FONT, tall)
		if (lettered !== size || stopped || !showing) return
		letters = showing.texture(sheet, letters)
		drawn = 0
		wake()
	}
	const draw = (now: number) => {
		if (!gl || !choosing || !showing) return
		const w = canvas.clientWidth
		const h = canvas.clientHeight
		// as sharp as the screen, up to the pixels a small graphics card draws at ease
		const scale = Math.min(sharpness(2), Math.max(1, Math.sqrt(2.6e6 / (w * h))))
		// a cell takes whole pixels
		const wideCell = Math.round((w < 640 ? 4.7 : Math.max(7, w / 205)) * scale)
		const tallCell = Math.round(wideCell / ASPECT)
		void letter(wideCell, tallCell)
		if (!letters) return
		const size = [Math.ceil((w * scale) / wideCell), Math.ceil((h * scale) / tallCell)]
		const width = size[0] * wideCell
		const height = size[1] * tallCell
		if (canvas.width !== width || canvas.height !== height) {
			canvas.width = width
			canvas.height = height
		}
		// on a tall screen the scene keeps its shape and the sky takes the rest
		const tall = Math.max(1, 1.12 / (width / height))
		const half = ((width / height) * tall) / 2
		if (grid[0] !== size[0] || grid[1] !== size[1]) {
			grid = size
			cells = choosing.texture(new ImageData(grid[0], grid[1]), cells)
			target ??= gl.createFramebuffer()
			gl.bindFramebuffer(gl.FRAMEBUFFER, target)
			gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cells, 0)
		}
		const eased = day * day * (3 - 2 * day)
		gl.bindFramebuffer(gl.FRAMEBUFFER, target)
		choosing.use()
		choosing.set('uGrid', grid[0], grid[1])
		choosing.set('uTime', still ? 4 : now / 1000)
		choosing.set('uDay', eased)
		choosing.set('uHalf', half)
		choosing.set('uTall', tall)
		const grove = half > 0.95 ? GROVE.wide : GROVE.narrow
		GROVE.wide.forEach((_, i) => {
			const [x, y, size, self] = grove[i] ?? [0, 0, 0, 0]
			choosing!.set(`uPalms[${i}]`, x * half, y, size, self)
		})
		ship ??= choosing.texture(shipSheet())
		choosing.bind('uShip', 1, ship)
		const { boat, herons } = voyage(sailed, still, half, tall, grid[0], grid[1])
		choosing.set('uBoat', ...boat)
		herons.forEach((heron, i) => choosing!.set(`uHerons[${i}]`, ...heron))
		choosing.draw(grid[0], grid[1])
		gl.bindFramebuffer(gl.FRAMEBUFFER, null)
		showing.use()
		showing.bind('uCells', 1, cells)
		showing.bind('uSheet', 3, letters)
		showing.set('uRes', width, height)
		showing.set('uGrid', grid[0], grid[1])
		showing.set('uMarks', MARKS.length)
		showing.draw()
		section.dataset.drawn = ''
	}
	const frame = (now: number) => {
		asked = 0
		if (stopped || !seen || document.hidden) return
		const goal = isDay() ? 1 : 0
		const step = isModest() ? STEP_MS * 1.6 : STEP_MS
		if (now - drawn >= step - 4) {
			const past = drawn ? Math.min(now - drawn, 200) : 0
			day = still
				? goal
				: day + Math.sign(goal - day) * Math.min(Math.abs(goal - day), past / TRAVEL_MS)
			sailed += past / 1000
			drawn = now
			draw(now)
		}
		// until the next drawing the page rests, instead of being woken at every frame of the screen
		if (!still || day !== goal)
			pause = window.setTimeout(wake, drawn + step - 4 - performance.now())
	}
	const wake = () => {
		window.clearTimeout(pause)
		if (!asked && !stopped) asked = requestAnimationFrame(frame)
	}
	/** The hour of the scene is the one of the theme. */
	const turn = () => {
		drawn = Math.min(drawn, performance.now() - STEP_MS)
		wake()
	}
	let context: WebGLRenderingContext | null = null
	/** Without WebGL the picture behind the canvas is the scene. */
	const prepare = async () => {
		if (stopped) return
		context = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: true })
		if (!context) {
			section.dataset.still = ''
			return
		}
		const made = await Promise.all([createPainter(context, CHOOSE), createPainter(context, SHOW)])
		if (stopped) return
		if (!made[0] || !made[1]) {
			section.dataset.still = ''
			return
		}
		gl = context
		;[choosing, showing] = made
		turn()
	}
	// the drawing is made ready in a quiet moment, so that arriving does not stop the scroll
	let ready: Promise<void> | undefined
	const readied = () => (ready ??= prepare())
	const quiet = window.setTimeout(() => {
		if ('requestIdleCallback' in window) requestIdleCallback(() => void readied())
		else void readied()
	}, 2500)
	const near = new IntersectionObserver(([entry]) => entry.isIntersecting && void readied(), {
		rootMargin: '100%'
	})
	// a phone can take the drawing away: the picture comes back
	canvas.addEventListener('webglcontextlost', () => {
		gl = null
		delete section.dataset.drawn
		section.dataset.still = ''
	})
	const sight = new IntersectionObserver(([entry]) => {
		seen = entry.isIntersecting
		wake()
	})

	tell()
	const theme = new MutationObserver(turn)
	theme.observe(document.documentElement, { attributeFilter: ['class'] })
	const minute = window.setInterval(tell, 15_000)
	near.observe(section)
	sight.observe(section)
	document.addEventListener('visibilitychange', wake)
	window.addEventListener('resize', turn)
	return () => {
		stopped = true
		cancelAnimationFrame(asked)
		window.clearTimeout(pause)
		theme.disconnect()
		window.clearInterval(minute)
		window.clearTimeout(quiet)
		near.disconnect()
		sight.disconnect()
		document.removeEventListener('visibilitychange', wake)
		window.removeEventListener('resize', turn)
		release(context)
	}
}
