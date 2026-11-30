// Minimal WebGL renderer that draws the aurora shader across a canvas.
import { FRAGMENT, VERTEX } from "./shader.ts";

export type Rgb = readonly [number, number, number];

export interface AuroraColors {
	tintA: Rgb;
	tintB: Rgb;
	tintC: Rgb;
	base: Rgb;
}

export interface AuroraFrame {
	time: number;
	sway: readonly [number, number];
	fade: number;
}

export interface AuroraRenderer {
	resize(width: number, height: number): void;
	draw(frame: AuroraFrame, colors: AuroraColors): void;
	destroy(): void;
}

const UNIFORMS = [
	"uSize",
	"uTime",
	"uSway",
	"uFade",
	"uTintA",
	"uTintB",
	"uTintC",
	"uBase",
] as const;

type Uniform = (typeof UNIFORMS)[number];

function compile(
	gl: WebGLRenderingContext,
	type: number,
	source: string,
): WebGLShader {
	const shader = gl.createShader(type);
	if (!shader) throw new Error("Could not create aurora shader");
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		const log = gl.getShaderInfoLog(shader);
		gl.deleteShader(shader);
		throw new Error(`Aurora shader failed to compile: ${log}`);
	}
	return shader;
}

function link(gl: WebGLRenderingContext): WebGLProgram {
	const program = gl.createProgram();
	if (!program) throw new Error("Could not create aurora program");
	gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
	gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		throw new Error(
			`Aurora program failed to link: ${gl.getProgramInfoLog(program)}`,
		);
	}
	return program;
}

export function createAuroraRenderer(
	canvas: HTMLCanvasElement,
): AuroraRenderer | null {
	if (typeof WebGLRenderingContext === "undefined") return null;
	const gl = canvas.getContext("webgl", {
		alpha: false,
		antialias: false,
		depth: false,
		powerPreference: "low-power",
	});
	if (!gl) return null;

	const program = link(gl);
	gl.useProgram(program);

	const buffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
	gl.bufferData(
		gl.ARRAY_BUFFER,
		new Float32Array([-1, -1, 3, -1, -1, 3]),
		gl.STATIC_DRAW,
	);
	const position = gl.getAttribLocation(program, "aPosition");
	gl.enableVertexAttribArray(position);
	gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

	const at = Object.fromEntries(
		UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
	) as Record<Uniform, WebGLUniformLocation | null>;

	return {
		resize(width, height) {
			canvas.width = width;
			canvas.height = height;
			gl.viewport(0, 0, width, height);
			gl.uniform2f(at.uSize, width, height);
		},
		draw({ time, sway, fade }, { tintA, tintB, tintC, base }) {
			gl.uniform1f(at.uTime, time);
			gl.uniform2f(at.uSway, sway[0], sway[1]);
			gl.uniform1f(at.uFade, fade);
			gl.uniform3f(at.uTintA, ...tintA);
			gl.uniform3f(at.uTintB, ...tintB);
			gl.uniform3f(at.uTintC, ...tintC);
			gl.uniform3f(at.uBase, ...base);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
		destroy() {
			gl.deleteBuffer(buffer);
			gl.deleteProgram(program);
			gl.getExtension("WEBGL_lose_context")?.loseContext();
		},
	};
}
