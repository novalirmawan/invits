/**
 * Menghidupkan gambar rumah dengan WebGL: langit mengalir di belakang, daun
 * tertiup angin, air mancur memercik, dan kamera bergeser pelan. Benda yang
 * dekat bergeser lebih jauh daripada yang jauh, jadi gambarnya terasa 3D.
 *
 * peta-*.webp berisi kedekatan (merah) dan daun (hijau). topeng-*.webp putih di
 * bagian langit.
 */

/** Letak air mancur pada gambar, dalam piksel gambar aslinya. */
type Fountain = {
  x: number;
  /** Puncak dan dasar semburan */
  jet: [number, number];
  /** Mangkuk atas dan bawah: tinggi bibir, jari-jari, tinggi jatuhnya air */
  bowls: [[number, number, number], [number, number, number]];
};

export const VIEWS = {
  tegak: {
    size: [1000, 1599],
    horizon: 0.72,
    fountain: {
      x: 501,
      jet: [1202, 1250],
      bowls: [
        [1255, 26, 1287],
        [1292, 47, 1333],
      ],
    },
  },
  lebar: {
    size: [1900, 1444],
    horizon: 0.66,
    fountain: {
      x: 951,
      jet: [1083, 1137],
      bowls: [
        [1144, 34, 1182],
        [1187, 56, 1238],
      ],
    },
  },
} satisfies Record<
  string,
  {
    size: [number, number];
    /** Tinggi cakrawala, 0 di atas dan 1 di bawah */
    horizon: number;
    fountain: Fountain;
  }
>;

const DROPS = 340;
const FRAME_MS = 1000 / 31;

/** Gerak kamera, dipakai pemandangan dan tetes air supaya tetap menempel. */
const CAMERA = `
uniform float t, amp;
const vec2 P = vec2(.5, .78);
const float HOUSE = .34;
vec2 cam() { return amp * vec2(sin(t * .42) * .034, sin(t * .31) * .01); }
float zoom() { return 1. + amp * (.055 + .018 * sin(t * .23)); }
`;

const QUAD = `
attribute vec2 p;
varying vec2 v;
void main() {
  v = vec2(p.x, 1. - p.y);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

const SCENE = `
precision highp float;
varying vec2 v;
uniform sampler2D view, map, mask, sky;
uniform vec4 water;
// Lebar dibanding tinggi gambar, dan tinggi cakrawala.
uniform vec2 shape;
${CAMERA}
float hash(vec2 q) { return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 q) {
  vec2 i = floor(q), f = fract(q);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float puffs(vec2 q) {
  float sum = 0., size = .5;
  for (int i = 0; i < 4; i++) {
    sum += noise(q) * size;
    q = q * 2.03 + vec2(17.3, 9.1);
    size *= .5;
  }
  return sum;
}
// Awan yang lewat di atas kepala: makin dekat cakrawala makin kecil dan pelan.
vec4 passing(vec2 s) {
  float depth = 1. / (max(shape.y - s.y, 0.) + .16);
  vec2 q = vec2((s.x - .5) * shape.x * depth * 2., depth * 3.4);
  q.x -= t * .24;
  float warp = noise(q * .8 + vec2(t * .05, 4.));
  float body = puffs(q + warp * .7);
  float shade = puffs(q + warp * .7 + vec2(.16, -.14));
  float cover = smoothstep(.36, .6, body) * smoothstep(shape.y, shape.y - .22, s.y);
  // Sisi yang terkena senja lebih terang.
  float lit = clamp(.55 + (body - shade) * 3.6, 0., 1.);
  return vec4(mix(vec3(.8, .62, .72), vec3(1., .96, .9), lit), cover * .92);
}
void main() {
  vec2 u = P + (v - P) / zoom(), c = cam();

  // Cari titik gambar yang terlihat setelah kamera bergeser.
  vec2 q = u;
  for (int i = 0; i < 3; i++) q = u - c * (texture2D(map, q).r - HOUSE);

  // Angin: dahan mengayun pelan, daun bergetar kecil.
  float wind = texture2D(map, q).g * amp;
  float gust = .65 + .35 * sin(t * .6 + q.x * 5.);
  q += wind * gust * vec2(
    sin(t * 1.1 + q.y * 7.) * .0045 + sin(t * 2.3 + q.x * 31. + q.y * 23.) * .0021
      + sin(t * 4.1 + q.x * 83. - q.y * 61.) * .0009,
    sin(t * 1.7 + q.x * 19.) * .0018 + sin(t * 3.7 + q.x * 71. + q.y * 47.) * .0007);

  vec3 col = texture2D(view, q).rgb;

  // Air: gambarnya mengalir turun, ditambah kilau yang ikut jatuh.
  vec2 w = (q - water.xy) / water.zw;
  float wet = smoothstep(1., .55, length(w)) * amp;
  if (wet > 0.) {
    float a = fract(t * .9), b = fract(a + .5);
    vec2 fall = vec2(0., water.w * .22);
    vec3 flow = mix(texture2D(view, q - fall * (a - .5)).rgb,
                    texture2D(view, q - fall * (b - .5)).rgb, abs(a * 2. - 1.));
    float bright = smoothstep(.62, .95, flow.r);
    col = mix(col, flow, wet * .7 * bright);
    float streak = noise(vec2(w.x * 26., w.y * 7. - t * 7.));
    col += wet * bright * smoothstep(.55, .95, streak) * vec3(.3, .25, .16);
  }

  // Cahaya jendela dan lampu taman berdenyut pelan.
  float glow = smoothstep(.55, 1., col.r - col.b) * smoothstep(.8, 1., col.r);
  col += glow * amp * .14 * sin(t * 1.9 + floor(q.x * 24.) * 2.4);

  // Langit sendiri di belakang, mengalir tanpa henti, dengan awan yang lewat.
  float open = texture2D(mask, q).r;
  if (open > .01) {
    vec2 s = u + c * .35;
    float a = fract(t * .06), b = fract(a + .5);
    vec2 drift = vec2(.24, -.02) * amp;
    vec3 clouds = mix(texture2D(sky, s - drift * (a - .5)).rgb,
                      texture2D(sky, s - drift * (b - .5)).rgb, abs(a * 2. - 1.));
    vec4 cloud = passing(s);
    clouds = mix(clouds, cloud.rgb, cloud.a * amp);
    col = mix(col, clouds, smoothstep(.12, .88, open));
  }
  gl_FragColor = vec4(col, 1.);
}`;

const DROP = `
attribute vec4 a;
uniform vec2 size;
uniform vec3 jet, upper, lower;
uniform float px;
varying float alpha;
${CAMERA}
void main() {
  float p = fract(t * mix(.75, 1.15, a.w) + a.z);
  vec2 q;
  if (a.x < .36) {
    // Semburan di tengah: naik, lalu jatuh melengkung.
    float h = (jet.z - jet.y) * mix(.75, 1.3, a.w);
    q = vec2(jet.x + (a.y - .5) * upper.y * 1.9 * p, jet.z - h * 4. * p * (1. - p));
  } else {
    // Air yang meluap dari bibir mangkuk.
    vec3 bowl = a.x < .62 ? upper : lower;
    float turn = a.y * 6.283;
    q = vec2(jet.x + cos(turn) * bowl.y * (1. + .3 * p),
             bowl.x + sin(turn) * bowl.y * .15 + (bowl.z - bowl.x) * p * p);
  }
  q /= size;
  vec2 u = P + (q + cam() * .03 - P) * zoom();
  gl_Position = vec4(u.x * 2. - 1., 1. - u.y * 2., 0., 1.);
  gl_PointSize = px * mix(.9, 1.9, fract(a.w * 7.));
  alpha = amp * smoothstep(0., .1, p) * smoothstep(1., .75, p) * mix(.2, .7, a.z);
}`;

const DROP_COLOR = `
precision mediump float;
varying float alpha;
void main() {
  float d = smoothstep(.5, .1, length(gl_PointCoord - .5));
  gl_FragColor = vec4(vec3(1., .95, .82) * alpha * d, 0.);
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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  return {
    program,
    at: (name: string) => gl.getUniformLocation(program, name),
  };
}

type Images = Record<"view" | "map" | "mask" | "sky", TexImageSource>;

/**
 * Menyiapkan kanvas. Hasilnya fungsi untuk memulai gerak dan membersihkannya,
 * atau `null` kalau HP-nya tidak mendukung (gambar biasa tetap tampil).
 */
export function createLiveView(
  canvas: HTMLCanvasElement,
  kind: keyof typeof VIEWS,
  images: Images,
) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const scene = link(gl, QUAD, SCENE);
  const drops = link(gl, DROP, DROP_COLOR);
  if (!scene || !drops) return null;

  const {
    size: [width, height],
    horizon,
    fountain: { x, jet, bowls },
  } = VIEWS[kind];

  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.useProgram(scene.program);
  (["view", "map", "mask", "sky"] as const).forEach((name, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGB,
      gl.RGB,
      gl.UNSIGNED_BYTE,
      images[name],
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(scene.at(name), unit);
  });
  gl.uniform2f(scene.at("shape"), width / height, horizon);
  const waterTop = jet[0] - 8;
  const waterBottom = bowls[1][2] + 4;
  gl.uniform4f(
    scene.at("water"),
    x / width,
    (waterTop + waterBottom) / 2 / height,
    (bowls[1][1] * 1.6) / width,
    ((waterBottom - waterTop) * 0.62) / height,
  );

  gl.useProgram(drops.program);
  gl.uniform2f(drops.at("size"), width, height);
  gl.uniform3f(drops.at("jet"), x, ...jet);
  gl.uniform3f(drops.at("upper"), ...bowls[0]);
  gl.uniform3f(drops.at("lower"), ...bowls[1]);

  const buffer = (data: number[]) => {
    const created = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, created);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    return created;
  };
  const quad = buffer([0, 0, 1, 0, 0, 1, 1, 1]);
  // Deret tetap, bukan acak, supaya tetesnya tersebar rata.
  const seeds = buffer(
    Array.from({ length: DROPS }, (_, index) =>
      [0.618034, 0.754878, 0.56984, 0.819173].map(
        (step) => ((index + 1) * step) % 1,
      ),
    ).flat(),
  );
  gl.blendFunc(gl.ONE, gl.ONE);

  /** `time` dalam detik, `strength` 0 berarti sama persis dengan gambarnya. */
  function draw(time: number, strength: number) {
    if (!gl || !scene || !drops) return;
    const target = Math.round(
      Math.min(width, canvas.clientWidth * Math.min(devicePixelRatio, 2)),
    );
    if (canvas.width !== target) {
      canvas.width = target;
      canvas.height = Math.round((target * height) / width);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);

    const prepare = (
      { program, at }: typeof scene,
      attribute: string,
      data: WebGLBuffer | null,
      parts: number,
    ) => {
      gl.useProgram(program);
      gl.uniform1f(at("t"), time);
      gl.uniform1f(at("amp"), strength);
      gl.bindBuffer(gl.ARRAY_BUFFER, data);
      const index = gl.getAttribLocation(program, attribute);
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, parts, gl.FLOAT, false, 0, 0);
    };
    gl.disable(gl.BLEND);
    prepare(scene, "p", quad, 2);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.enable(gl.BLEND);
    prepare(drops, "a", seeds, 4);
    gl.uniform1f(drops.at("px"), Math.max(1, (canvas.width / width) * 1.5));
    gl.drawArrays(gl.POINTS, 0, DROPS);
  }

  let frame = 0;
  let last = 0;
  let clock = 0;

  return {
    draw,
    play(rampMs: number) {
      cancelAnimationFrame(frame);
      last = 0;
      const step = (now: number) => {
        frame = requestAnimationFrame(step);
        // 30 gambar per detik cukup halus dan menghemat baterai.
        if (last && now - last < FRAME_MS - 4) return;
        // Setelah berhenti sebentar, geraknya lanjut dari posisi terakhir.
        clock += last ? Math.min(now - last, 100) : 0;
        last = now;
        const progress = Math.min(1, clock / rampMs);
        draw(clock / 1000, progress * progress * (3 - 2 * progress));
      };
      frame = requestAnimationFrame(step);
    },
    pause: () => cancelAnimationFrame(frame),
    destroy() {
      cancelAnimationFrame(frame);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
