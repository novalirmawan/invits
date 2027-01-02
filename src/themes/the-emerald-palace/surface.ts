/** Bagian WebGL yang dipakai bersama oleh sampul dan istana. */

const VERTEX = `
attribute vec2 p;
varying vec2 v;
void main() {
  v = vec2(p.x, 1. - p.y);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

const FRAME_MS = 1000 / 31;

export function link(
  gl: WebGLRenderingContext,
  vertex: string,
  fragment: string,
) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  return {
    program,
    at: (name: string) => gl.getUniformLocation(program, name),
  };
}

/** Satu bidang penuh dengan gambar `view` dan peta geraknya `map`. */
export function createSurface(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  fragment: string,
  images: { view: TexImageSource; map: TexImageSource },
  alpha: boolean,
) {
  const gl = canvas.getContext("webgl", {
    alpha,
    antialias: false,
    powerPreference: "low-power",
  }) as WebGLRenderingContext | null;
  if (!gl) return null;
  const linked = link(gl, VERTEX, fragment);
  if (!linked) return null;
  const { program, at } = linked;
  gl.useProgram(program);
  (["view", "map"] as const).forEach((name, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      images[name],
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(at(name), unit);
  });
  const corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const index = gl.getAttribLocation(program, "p");
  return {
    gl,
    program,
    at,
    quad() {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, corners);
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    destroy: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/** 30 gambar per detik cukup halus dan menghemat baterai. */
export function startLoop(draw: (seconds: number) => void) {
  let frame = 0;
  let last = 0;
  let clock = 0;
  const step = (now: number) => {
    frame = requestAnimationFrame(step);
    if (last && now - last < FRAME_MS - 4) return;
    // Setelah berhenti sebentar, geraknya lanjut dari posisi terakhir.
    clock += last ? Math.min(now - last, 100) : 0;
    last = now;
    draw(clock / 1000);
  };
  const pause = () => cancelAnimationFrame(frame);
  return {
    play() {
      pause();
      last = 0;
      frame = requestAnimationFrame(step);
    },
    pause,
  };
}

/** Gambar disiapkan di luar jalur utama, supaya halaman tidak tersendat. */
export async function loadTexture(src: string): Promise<ImageBitmap> {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`Gambar gagal dimuat: ${src}`);
  return createImageBitmap(await response.blob(), {
    premultiplyAlpha: "premultiply",
    colorSpaceConversion: "none",
  });
}
