/**
 * Mesin gambar adegan pembuka: taman, tirai, dan kupu-kupu dalam satu kanvas.
 * Berjalan di worker kalau bisa, supaya halaman tetap ringan.
 *
 * Urutan waktu (detik sejak undangan dibuka), sama dengan theme.css:
 * 1 kamera mundur dari sayap, 3.6 kupu-kupu utuh lalu terbang menjauh,
 * 2.6-6.6 taman mengecil, 5 tirai masuk.
 */
export type SceneSize = {
  /** Ukuran kanvas dalam piksel CSS */
  width: number;
  height: number;
  /** Tinggi layar. Kanvas bisa lebih tinggi kalau tulisannya panjang. */
  view: number;
  ratio: number;
};

type Mesh = {
  n: number;
  scale: number;
  offset: [number, number];
  /** Letak tiap titik saat masih menjadi latar sampul (per 2000) */
  from: number[];
  /** Titik yang sama pada gambar tekstur sayap (per 1000) */
  wing: number[];
};

/** Ukuran gambar tekstur sayap di sampul */
const WING = [648, 1160];
/** Puncak air mancur pada gambar taman */
const TIP_Y = 985 / 1672;
export const NARROW_RATIO = 0.6;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** 0 sampai 1 dengan awal dan akhir yang halus */
const ease = (from: number, to: number, t: number) => {
  const x = clamp((t - from) / (to - from));
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const mix = (a: number, b: number, x: number) => a + (b - a) * x;

const GARDEN_VERTEX = `
attribute vec2 p;
varying vec2 v;
uniform vec4 box;
void main() {
  v = box.xy + p * box.zw;
  gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.);
}`;

const GARDEN_FRAGMENT = `
precision highp float;
varying vec2 v;
uniform sampler2D view, map;
uniform float t, wide;
float hash(vec2 p) {
  p = fract(p * vec2(.1031, .1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x * 7.);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
             mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
vec2 mirror(vec2 p) {
  return vec2(1. - abs(1. - abs(p.x)), p.y);
}
void main() {
  // x dihitung dengan satuan lebar gambar tegak, supaya gerakannya sama.
  vec2 q = vec2((v.x - .5) * wide, v.y);
  vec3 m = texture2D(map, v).rgb;
  vec2 o = vec2(0.);
  float sky = 1. - smoothstep(.34, .56, v.y);
  o.x += sky * .005 * sin(t * .5 + v.y * 17.);
  o.y += sky * .005 * sin(t * .4 + q.x * 7.);
  o.x += m.r * .0068 * sin(t * 1.9 + v.y * 60. + q.x * 9.);
  o.y += m.r * .0026 * sin(t * 1.9 + q.x * 50.);
  o.x += m.g * .004 * sin(t * 2.1 + v.y * 900.);
  o.x += m.b * .0012 * sin(v.y * 140. - t * 9.);
  o.x /= wide;
  // Awan terus bergeser: dua salinan bergantian memudar, jadi tanpa putus.
  float turn = fract(t / 11.);
  float drift = .34 * sky / wide;
  vec3 c = texture2D(view, mirror(v + o + vec2((.5 - turn) * drift, 0.))).rgb;
  if (sky > 0.)
    c = mix(c, texture2D(view, mirror(v + o + vec2((.5 - fract(turn + .5)) * drift, 0.))).rgb, abs(turn * 2. - 1.));
  // Air terjun: garis terang yang terus turun.
  float stream = noise(vec2(q.x * 210., v.y * 46. - t * 3.4));
  stream = stream * .6 + .4 * noise(vec2(q.x * 420. + 9., v.y * 90. - t * 5.2));
  c += m.b * (stream - .46) * vec3(.5, .47, .5);
  c += m.g * .2 * (noise(vec2(q.x * 60. + t * .6, v.y * 700. - t * 1.5)) - .42);
  gl_FragColor = vec4(c, 1.);
}`;

const SPRITE_FRAGMENT = `
precision mediump float;
varying vec2 v;
varying float shade;
uniform sampler2D view;
uniform float alpha;
void main() {
  vec4 c = texture2D(view, v);
  gl_FragColor = vec4(c.rgb * shade, c.a) * alpha;
}`;

const CURTAIN_VERTEX = `
attribute vec2 p;
varying vec2 v;
varying float shade;
uniform vec2 screen;
uniform vec4 box;
uniform float t, side;
void main() {
  v = p;
  float loose = .12 + p.y * p.y * .9 + .35 * p.x * smoothstep(0., .25, p.y);
  float wave = sin(t * 1.6 - p.y * 5.5 + side) + .45 * sin(t * 2.7 - p.y * 11. + p.x * 3.);
  vec2 a = box.xy + p * box.zw;
  a.x += side * box.z * .125 * wave * loose;
  a.y += box.w * .008 * sin(t * 1.4 + p.x * 5.) * loose;
  shade = 1.;
  gl_Position = vec4(a.x / screen.x * 2. - 1., 1. - a.y / screen.y * 2., 0., 1.);
}`;

const BUTTERFLY_VERTEX = `
attribute vec2 p, from, wing;
varying vec2 v, w;
varying float shade;
uniform vec2 screen, center, focus;
uniform float size, flap, pitch, turn, morph;
void main() {
  v = p;
  w = wing;
  vec2 q = mix(from, p, morph);
  // Sayap berengsel di badannya.
  float d = q.x - .5;
  float reach = max(abs(d) - .022, 0.);
  float lift = flap * smoothstep(0., .12, reach);
  vec3 a = vec3(sign(d) * (min(abs(d), .022) + reach * cos(lift)), q.y - .5, reach * sin(lift));
  a.xy -= focus;
  a.yz = vec2(a.y * cos(pitch) - a.z * sin(pitch), a.y * sin(pitch) + a.z * cos(pitch));
  a.xy = vec2(a.x * cos(turn) - a.y * sin(turn), a.x * sin(turn) + a.y * cos(turn));
  float near = 1. / (1. - clamp(a.z, -.6, .6) * .55);
  vec2 s = center + a.xy * size * near;
  shade = 1. - .16 * abs(sin(lift)) * (d > 0. ? 1. : .55);
  gl_Position = vec4((s.x / screen.x * 2. - 1.), 1. - s.y / screen.y * 2., 0., 1.);
}`;

const WING_FRAGMENT = `
precision mediump float;
varying vec2 v, w;
varying float shade;
uniform sampler2D view;
uniform float alpha, soft;
void main() {
  // Tepinya melebur selama kamera mundur, supaya tidak tampak sambungan.
  vec2 e = smoothstep(vec2(-.002), vec2(soft), w) * smoothstep(vec2(1.002), vec2(1. - soft), w);
  gl_FragColor = vec4(texture2D(view, w).rgb, 1.) * alpha * e.x * e.y;
}`;

async function loadImage(base: string, name: string) {
  const response = await fetch(`${base}/${name}.webp`);
  if (!response.ok) throw new Error(name);
  return createImageBitmap(await response.blob(), {
    premultiplyAlpha: "premultiply",
    colorSpaceConversion: "none",
  });
}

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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  const places = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!places.has(name))
      places.set(name, gl.getUniformLocation(program, name));
    return places.get(name) ?? null;
  };
  return { program, at };
}

function createTexture(
  gl: WebGLRenderingContext,
  image: ImageBitmap,
  isMipmapped = false,
) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  if (isMipmapped) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    isMipmapped ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  image.close();
  return texture;
}

/** Jaring kotak n x m: titik 0-1 dan urutan segitiganya */
function createGrid(columns: number, rows: number) {
  const points: number[] = [];
  const order: number[] = [];
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= columns; x++) {
      points.push(x / columns, y / rows);
      if (x === columns || y === rows) continue;
      const a = y * (columns + 1) + x;
      const b = a + columns + 1;
      order.push(a, a + 1, b, b, a + 1, b + 1);
    }
  return { points, order };
}

/** `null` kalau HP-nya tidak mendukung, dan gambar diamnya tetap tampil. */
export async function createScene(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  base: string,
  firstSize: SceneSize,
) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    powerPreference: "low-power",
  }) as WebGLRenderingContext | null;
  if (!gl) return null;
  const garden = link(gl, GARDEN_VERTEX, GARDEN_FRAGMENT);
  const curtain = link(gl, CURTAIN_VERTEX, SPRITE_FRAGMENT);
  const butterfly = link(gl, BUTTERFLY_VERTEX, SPRITE_FRAGMENT);
  const wing = link(gl, BUTTERFLY_VERTEX, WING_FRAGMENT);
  if (!garden || !curtain || !butterfly || !wing) return null;

  const loadGarden = async (isNarrow: boolean) => {
    const end = isNarrow ? "" : "-lebar";
    const [view, map] = await Promise.all([
      loadImage(base, `taman${end}`),
      loadImage(base, `peta${end}`),
    ]);
    const ratio = view.width / view.height;
    return {
      ratio,
      isNarrow,
      view: createTexture(gl, view),
      map: createTexture(gl, map),
    };
  };
  const isNarrow = ({ width, height }: SceneSize) =>
    width / height <= NARROW_RATIO;

  const [firstGarden, wingImage, butterflyImage, curtainImage, mesh] =
    await Promise.all([
      loadGarden(isNarrow(firstSize)),
      loadImage(base, "sayap"),
      loadImage(base, "kupu"),
      loadImage(base, "tirai"),
      fetch(`${base}/jaring.json`).then((r) => r.json() as Promise<Mesh>),
    ]);
  let scenery = firstGarden;
  const textures = {
    wing: createTexture(gl, wingImage),
    butterfly: createTexture(gl, butterflyImage, true),
    curtain: createTexture(gl, curtainImage),
  };

  const upload = (values: number[]) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
    return buffer;
  };
  const uploadOrder = (values: number[]) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(values),
      gl.STATIC_DRAW,
    );
    return buffer;
  };
  const quad = upload([0, 0, 1, 0, 0, 1, 1, 1]);
  const cloth = createGrid(8, 28);
  const clothPoints = upload(cloth.points);
  const clothOrder = uploadOrder(cloth.order);
  const body = createGrid(mesh.n, mesh.n);
  const bodyPoints = upload(body.points);
  const bodyFrom = upload(mesh.from.map((value) => value / 2000));
  const bodyWing = upload(mesh.wing.map((value) => value / 1000));
  const bodyOrder = uploadOrder(body.order);

  const attribute = (
    program: WebGLProgram,
    name: string,
    buffer: WebGLBuffer | null,
  ) => {
    const index = gl.getAttribLocation(program, name);
    if (index < 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, 2, gl.FLOAT, false, 0, 0);
  };
  const bind = (unit: number, texture: WebGLTexture | null) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  };
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let size = firstSize;
  const resize = (next: SceneSize) => {
    size = next;
    canvas.width = Math.max(1, Math.round(next.width * next.ratio));
    canvas.height = Math.max(1, Math.round(next.height * next.ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (isNarrow(next) !== scenery.isNarrow)
      loadGarden(isNarrow(next)).then(
        (loaded) => (scenery = loaded),
        () => {},
      );
  };

  /** Letak gambar taman di kanvas, sama dengan object-fit: cover 50% 70% */
  const frameGarden = () => {
    const height = Math.max(size.height, size.width / scenery.ratio);
    const width = height * scenery.ratio;
    const left = (size.width - width) / 2;
    const top = (size.height - height) * 0.7;
    return { width, height, left, top, tip: top + height * TIP_Y };
  };

  const drawButterfly = (pose: {
    x: number;
    y: number;
    size: number;
    focus: [number, number];
    flap: number;
    pitch: number;
    turn: number;
    morph: number;
    wing: number;
    soft: number;
  }) => {
    for (const [shader, texture, alpha] of [
      [butterfly, textures.butterfly, 1],
      [wing, textures.wing, pose.wing],
    ] as const) {
      if (alpha <= 0) continue;
      const { program, at } = shader;
      gl.useProgram(program);
      attribute(program, "p", bodyPoints);
      attribute(program, "from", bodyFrom);
      attribute(program, "wing", bodyWing);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bodyOrder);
      bind(0, texture);
      gl.uniform1i(at("view"), 0);
      gl.uniform1f(at("alpha"), alpha);
      gl.uniform1f(at("soft"), pose.soft);
      gl.uniform2f(at("screen"), size.width, size.height);
      gl.uniform2f(at("center"), pose.x, pose.y);
      gl.uniform2f(at("focus"), ...pose.focus);
      gl.uniform1f(at("size"), pose.size);
      gl.uniform1f(at("flap"), pose.flap);
      gl.uniform1f(at("pitch"), pose.pitch);
      gl.uniform1f(at("turn"), pose.turn);
      gl.uniform1f(at("morph"), pose.morph);
      gl.drawElements(gl.TRIANGLES, body.order.length, gl.UNSIGNED_SHORT, 0);
    }
  };

  /** `time` detik sejak undangan dibuka, 0 selama masih di sampul */
  const draw = (time: number) => {
    const { width, view } = size;
    // Taman
    const frame = frameGarden();
    const zoom = mix(2.5, 1, ease(1.8, 6.6, time));
    const shownWidth = frame.width * zoom;
    const shownHeight = frame.height * zoom;
    const left = width / 2 - shownWidth / 2;
    const top = frame.tip - shownHeight * TIP_Y;
    gl.disable(gl.BLEND);
    gl.useProgram(garden.program);
    attribute(garden.program, "p", quad);
    bind(0, scenery.view);
    bind(1, scenery.map);
    gl.uniform1i(garden.at("view"), 0);
    gl.uniform1i(garden.at("map"), 1);
    gl.uniform1f(garden.at("t"), time);
    gl.uniform1f(garden.at("wide"), (scenery.ratio * 1672) / 941);
    gl.uniform4f(
      garden.at("box"),
      -left / shownWidth,
      -top / shownHeight,
      width / shownWidth,
      size.height / shownHeight,
    );
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND);

    // Tirai
    const entered = ease(4.7, 6.9, time);
    if (entered > 0) {
      const arch = Math.min(width * 1.08, view * 0.64);
      const clothWidth = arch * 0.44;
      gl.useProgram(curtain.program);
      attribute(curtain.program, "p", clothPoints);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, clothOrder);
      bind(0, textures.curtain);
      gl.uniform1i(curtain.at("view"), 0);
      gl.uniform1f(curtain.at("alpha"), 0.92);
      gl.uniform2f(curtain.at("screen"), width, size.height);
      gl.uniform1f(curtain.at("t"), time);
      for (const side of [1, -1]) {
        const edge =
          width / 2 -
          side * (arch / 2 + arch * 0.09 + (1 - entered) * clothWidth * 1.4);
        gl.uniform1f(curtain.at("side"), side);
        gl.uniform4f(
          curtain.at("box"),
          edge,
          -size.height * 0.01,
          side * clothWidth,
          size.height * 1.04,
        );
        gl.drawElements(gl.TRIANGLES, cloth.order.length, gl.UNSIGNED_SHORT, 0);
      }
    }

    // Kupu-kupu utama: dari latar sampul sampai terbang di atas air mancur
    const cover = Math.max(width / WING[0], view / WING[1]);
    const firstScale = cover / mesh.scale;
    const wholeScale = Math.min(width, view * 0.62) * 0.94;
    const restScale = Math.min(width, view * 0.56) * 0.2;
    const back = ease(0.8, 3.7, time);
    const away = ease(3.3, 5.6, time);
    let scale = firstScale * (wholeScale / firstScale) ** back;
    const focusMix =
      (1 / scale - 1 / firstScale) / (1 / wholeScale - 1 / firstScale);
    scale *= (restScale / wholeScale) ** away;
    const firstFocus = [
      mesh.scale * (WING[0] / 2) + mesh.offset[0] - 0.5,
      mesh.scale * (WING[1] / 2) + mesh.offset[1] - 0.5,
    ];
    const hover = Math.max(0, time - 4.5);
    const restX = width / 2 + Math.sin(hover * 0.55) * restScale * 0.85;
    const restY =
      frame.tip - restScale * 0.25 + Math.sin(hover * 1.1) * restScale * 0.14;
    const awake = ease(2.5, 3.5, time);
    const beat = (t: number, speed: number) =>
      0.62 - 0.62 * Math.cos(t * speed);
    drawButterfly({
      x:
        mix(width / 2, restX, away) +
        Math.sin(Math.PI * away) * Math.min(width, view * 0.6) * 0.2,
      y: mix(view / 2, restY, away) - Math.sin(Math.PI * away) * view * 0.07,
      size: scale,
      focus: [mix(firstFocus[0], 0, focusMix), mix(firstFocus[1], 0, focusMix)],
      flap: awake * beat(Math.max(0, time - 2.5), mix(6.5, 8.5, away)),
      pitch: ease(2.6, 4.6, time) * 0.72,
      turn:
        Math.sin(Math.PI * away) * 0.5 +
        away * 0.32 * Math.cos(hover * 0.55) +
        0.07 * Math.sin(Math.PI * back),
      morph: ease(0.9, 2.3, time),
      wing: 1 - ease(1, 2, time),
      soft: 0.45 * ease(0.65, 1.5, time),
    });
    // Dua kupu-kupu lain menyusul dari samping.
    for (const [side, start, speed, height] of [
      [-1, 5.6, 0.47, 0.12],
      [1, 6.3, 0.4, 0.2],
    ]) {
      const arrived = ease(start, start + 2.4, time);
      if (!arrived) continue;
      const own = time * speed + side * 2;
      const reach = Math.min(width * 0.3, view * 0.24);
      drawButterfly({
        x:
          width / 2 +
          side *
            (mix(width * 0.7, reach, arrived) + Math.sin(own) * reach * 0.3),
        y:
          frame.tip +
          view * (height - 0.1) +
          Math.sin(own * 2.3) * view * 0.022,
        size: restScale * 0.62,
        focus: [0, 0],
        flap: beat(time + side, 8 + side),
        pitch: 0.75,
        turn: -side * mix(0.9, 0.35, arrived) + Math.cos(own) * 0.35,
        morph: 1,
        wing: 0,
        soft: 0,
      });
    }
  };

  let frameId = 0;
  let last = 0;
  let clock = 0;
  let isOpen = false;
  const step = (now: number) => {
    frameId = requestAnimationFrame(step);
    // Setelah adegan masuk selesai, 30 gambar per detik sudah cukup.
    if (last && clock > 9 && now - last < 29) return;
    clock += last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    draw(clock);
  };
  const pause = () => cancelAnimationFrame(frameId);
  const play = () => {
    pause();
    last = 0;
    if (isOpen) frameId = requestAnimationFrame(step);
  };
  resize(size);
  draw(0);
  return {
    play,
    pause,
    /** `elapsed` detik yang sudah lewat kalau gambarnya telat siap */
    open(elapsed: number) {
      isOpen = true;
      clock = elapsed;
      play();
    },
    resize(next: SceneSize) {
      resize(next);
      draw(clock);
    },
    destroy() {
      pause();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

export type Scene = NonNullable<Awaited<ReturnType<typeof createScene>>>;
