/**
 * Foto sampul yang pudar terbawa angin. Foto dipecah menjadi butiran dari kiri
 * ke kanan, lalu butirannya berubah menjadi debu emas dan terbang.
 */

const COLUMNS = 92;
const DURATION_S = 2.3;

const SHARED = `
precision highp float;
uniform float t;
uniform vec2 grid;
float hash(vec2 q) { return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); }
// Kapan satu butiran lepas dari foto.
float leave(vec2 cell) {
  vec2 c = cell / grid;
  return .1 + c.x * .62 + (1. - c.y) * .12 + hash(cell) * .34
    + .07 * sin(c.y * 13. + c.x * 5.);
}`;

const PHOTO_VERTEX = `
attribute vec2 a;
uniform vec4 box;
varying vec2 v;
void main() {
  v = a;
  vec2 p = box.xy + a * box.zw;
  gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.);
}`;

const PHOTO_FRAGMENT = `${SHARED}
varying vec2 v;
uniform sampler2D photo, mask;
uniform vec4 crop;
void main() {
  float left = leave(floor(v * grid));
  if (t > left) discard;
  float a = texture2D(mask, v).a;
  vec3 col = texture2D(photo, crop.xy + v * crop.zw).rgb;
  // Tepinya menyala emas sesaat sebelum lepas.
  col = mix(col, vec3(1., .84, .5), smoothstep(.16, 0., left - t) * .75);
  gl_FragColor = vec4(col * a, a);
}`;

const GRAIN_VERTEX = `${SHARED}
attribute vec2 a;
uniform vec4 box;
uniform vec2 canvas;
varying vec2 v;
varying float life, seed;
void main() {
  seed = hash(a + 3.7);
  float age = t - leave(a);
  life = clamp(age / (.8 + seed * .7), 0., 1.);
  v = (a + .5) / grid;
  vec2 p = (box.xy + v * box.zw) * canvas;
  float go = life * life;
  float w = box.z * canvas.x;
  p.x += w * go * (.55 + .9 * seed) + w * .03 * sin(life * 9. + seed * 20.);
  p.y += w * (-.34 * go * (.3 + seed) + .07 * sin(life * 6. + v.x * 9. + seed * 4.) * life);
  p /= canvas;
  gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.);
  float size = box.z * canvas.x / grid.x;
  gl_PointSize = age < 0. ? 0. : size * mix(1.5, .5 + seed * .7, life);
}`;

const GRAIN_FRAGMENT = `
precision mediump float;
varying vec2 v;
varying float life, seed;
uniform sampler2D photo, mask;
uniform vec4 crop;
void main() {
  if (life <= 0. || life >= 1.) discard;
  float round = smoothstep(.5, .32, length(gl_PointCoord - .5) * mix(.6, 1., life));
  float a = texture2D(mask, v).a * round * smoothstep(1., .55, life);
  vec3 col = texture2D(photo, crop.xy + v * crop.zw).rgb;
  vec3 gold = mix(vec3(.93, .68, .3), vec3(1., .93, .7), seed);
  col = mix(col, gold, smoothstep(0., .45, life));
  gl_FragColor = vec4(col * a, a * (1. - .55 * life));
}`;

function link(gl: WebGLRenderingContext, vertex: string, fragment: string) {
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
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/**
 * Menjalankan animasinya sekali. Hasilnya `false` kalau HP-nya tidak
 * mendukung, supaya pemanggil bisa memudarkan fotonya dengan cara biasa.
 */
export function blowAway(
  canvas: HTMLCanvasElement,
  photo: HTMLImageElement,
  mask: HTMLImageElement,
): boolean {
  if (!photo.naturalWidth || !mask.naturalWidth) return false;
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true });
  if (!gl) return false;
  const photoProgram = link(gl, PHOTO_VERTEX, PHOTO_FRAGMENT);
  const grainProgram = link(gl, GRAIN_VERTEX, GRAIN_FRAGMENT);
  if (!photoProgram || !grainProgram) return false;

  const area = canvas.getBoundingClientRect();
  const frame = photo.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(area.width * scale);
  canvas.height = Math.round(area.height * scale);
  gl.viewport(0, 0, canvas.width, canvas.height);

  [photo, mask].forEach((image, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });

  // Potongan foto yang sama dengan object-fit: cover di halaman.
  const [focusX, focusY] = getComputedStyle(photo)
    .objectPosition.split(" ")
    .map((part) => parseFloat(part) / 100);
  const zoom = Math.max(
    frame.width / photo.naturalWidth,
    frame.height / photo.naturalHeight,
  );
  const shownWidth = frame.width / zoom / photo.naturalWidth;
  const shownHeight = frame.height / zoom / photo.naturalHeight;
  const rows = Math.round((COLUMNS * frame.height) / frame.width);

  const buffer = (data: number[]) => {
    const created = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, created);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    return created;
  };
  const corners = buffer([0, 0, 1, 0, 0, 1, 1, 1]);
  const cells = buffer(
    Array.from({ length: COLUMNS * rows }, (_, index) => [
      index % COLUMNS,
      Math.floor(index / COLUMNS),
    ]).flat(),
  );

  for (const program of [photoProgram, grainProgram]) {
    gl.useProgram(program);
    const at = (name: string) => gl.getUniformLocation(program, name);
    gl.uniform1i(at("photo"), 0);
    gl.uniform1i(at("mask"), 1);
    gl.uniform2f(at("grid"), COLUMNS, rows);
    gl.uniform2f(at("canvas"), canvas.width, canvas.height);
    gl.uniform4f(
      at("box"),
      (frame.left - area.left) / area.width,
      (frame.top - area.top) / area.height,
      frame.width / area.width,
      frame.height / area.height,
    );
    gl.uniform4f(
      at("crop"),
      (1 - shownWidth) * focusX,
      (1 - shownHeight) * focusY,
      shownWidth,
      shownHeight,
    );
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const paint = (
    program: WebGLProgram,
    data: WebGLBuffer | null,
    mode: number,
    count: number,
    time: number,
  ) => {
    gl.useProgram(program);
    gl.uniform1f(gl.getUniformLocation(program, "t"), time);
    gl.bindBuffer(gl.ARRAY_BUFFER, data);
    const index = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(mode, 0, count);
  };

  let start = 0;
  const step = (now: number) => {
    start ||= now;
    const time = (now - start) / 1000;
    if (time > DURATION_S + 0.3) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.style.display = "none";
      return;
    }
    requestAnimationFrame(step);
    gl.clear(gl.COLOR_BUFFER_BIT);
    paint(photoProgram, corners, gl.TRIANGLE_STRIP, 4, time);
    paint(grainProgram, cells, gl.POINTS, COLUMNS * rows, time);
  };
  // Gambar pertama langsung, supaya tidak ada jeda kosong.
  paint(photoProgram, corners, gl.TRIANGLE_STRIP, 4, 0);
  requestAnimationFrame(step);
  return true;
}
