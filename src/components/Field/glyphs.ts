// The characters both effects draw with, and the small WebGL helpers they share.

// ordered by how much ink each one carries
export const GLYPHS = ['.', ':', '-', '/', '<', '>', '+', '=', '(', ')', '{', '}', '*', '#', '&']

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** One row with every character; `aspect` is the width of a cell over its height, and `size` that height in pixels. */
export async function glyphSheet(
	marks = GLYPHS,
	aspect = 1,
	font = '"Heming Variable", monospace',
	size = 48
) {
	// a slow font does not hold the pictures: the characters of the system do
	await Promise.race([
		document.fonts.load(`700 40px ${font}`),
		new Promise((done) => setTimeout(done, 1500))
	])
	const sheet = document.createElement('canvas')
	const wide = Math.round(size * aspect)
	sheet.width = wide * marks.length
	sheet.height = size
	const ctx = sheet.getContext('2d')!
	ctx.font = `700 ${size * (aspect < 1 ? 1.12 : 0.86)}px ${font}`
	ctx.textAlign = 'center'
	ctx.textBaseline = 'middle'
	ctx.fillStyle = '#fff'
	// a wide character is pressed into its cell
	marks.forEach((glyph, i) => ctx.fillText(glyph, (i + 0.5) * wide, size * 0.52, wide * 0.88))
	return sheet
}

/**
 * A full-canvas fragment shader: its uniforms by name, its textures and one draw call.
 * Compiling can take half a second on a first visit, so it is left to the driver and only asked about.
 */
export async function createPainter(gl: WebGLRenderingContext, fragment: string) {
	const compile = (type: number, source: string) => {
		const shader = gl.createShader(type)!
		gl.shaderSource(shader, source)
		gl.compileShader(shader)
		return shader
	}
	const program = gl.createProgram()!
	gl.attachShader(
		program,
		compile(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')
	)
	gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment))
	const background = gl.getExtension('KHR_parallel_shader_compile')
	gl.linkProgram(program)
	while (
		background &&
		!gl.isContextLost() &&
		!gl.getProgramParameter(program, background.COMPLETION_STATUS_KHR)
	)
		await new Promise((done) => setTimeout(done, 16))
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
	gl.useProgram(program)
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
	const corner = gl.getAttribLocation(program, 'p')
	gl.enableVertexAttribArray(corner)
	gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

	const places = new Map<string, WebGLUniformLocation | null>()
	const place = (name: string) => {
		if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name))
		return places.get(name)!
	}
	return {
		use: () => gl.useProgram(program),
		set(name: string, ...v: number[]) {
			if (v.length === 1) gl.uniform1f(place(name), v[0])
			else if (v.length === 2) gl.uniform2f(place(name), v[0], v[1])
			else if (v.length === 3) gl.uniform3f(place(name), v[0], v[1], v[2])
			else gl.uniform4f(place(name), v[0], v[1], v[2], v[3])
		},
		/** Uploads a picture; `t` writes over a texture that is already there. */
		texture(source: TexImageSource, t: WebGLTexture | null = null) {
			t ??= gl.createTexture()
			// a unit of its own, so an upload never takes the place of a texture in use
			gl.activeTexture(gl.TEXTURE7)
			gl.bindTexture(gl.TEXTURE_2D, t)
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
			return t
		},
		bind(name: string, unit: number, t: WebGLTexture | null) {
			gl.activeTexture(gl.TEXTURE0 + unit)
			gl.bindTexture(gl.TEXTURE_2D, t)
			gl.uniform1i(place(name), unit)
		},
		draw(width = gl.drawingBufferWidth, height = gl.drawingBufferHeight) {
			gl.viewport(0, 0, width, height)
			gl.drawArrays(gl.TRIANGLES, 0, 3)
		}
	}
}

/** A browser keeps some sixteen contexts and drops the oldest, which is the background: each page gives its own back. */
export const release = (gl: WebGLRenderingContext | null) =>
	gl?.getExtension('WEBGL_lose_context')?.loseContext()

export type Painter = NonNullable<Awaited<ReturnType<typeof createPainter>>>
