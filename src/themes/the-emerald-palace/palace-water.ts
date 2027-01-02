/**
 * Menghidupkan gambar istana: air kolam beriak, pantulan lampu bergoyang, air
 * mancur mengalir, awan lewat, dan pohon palem tertiup angin. Bagian yang
 * bergerak ditentukan oleh peta: merah daun, hijau langit, biru air.
 */
import { createSurface, link, startLoop } from "./surface";

type View = {
  size: [number, number];
  /** Garis air, dari 0 di atas sampai 1 di bawah */
  shore: number;
  /** Pangkal air mancur, lalu tingginya */
  fountain: [number, number, number];
};

const VIEWS = {
  tegak: {
    size: [940, 1942],
    shore: 0.589,
    fountain: [0.5, 0.583, 0.108],
  },
  lebar: {
    size: [1672, 1080],
    shore: 0.609,
    fountain: [0.5, 0.645, 0.2],
  },
} satisfies Record<string, View>;

const DROPS = 700;

const SCENE = `
precision highp float;
varying vec2 v;
uniform sampler2D view, map;
uniform float t, amp, rise, shore, ratio, tall;
uniform vec2 jet;
float hash(vec2 q) { return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 q) {
  vec2 i = floor(q), f = fract(q);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float puffs(vec2 q) {
  return noise(q) * .55 + noise(q * 2.1 + 7.3) * .28 + noise(q * 4.3 + 1.7) * .17;
}
void main() {
  vec3 m = texture2D(map, v).rgb;
  vec2 q = v;
  vec3 col;
  if (m.b > .02 && v.y > shore - .004) {
    float depth = max(v.y - shore, 0.) / (1. - shore);
    // Riak makin besar di dekat kamera.
    float near = 1. / (depth * .9 + .07);
    vec2 w = vec2((v.x - .5) * ratio * near * 3.2, near * 5.);
    float a = noise(w * vec2(1.3, 2.6) + vec2(t * .25, t * 1.1));
    float b = noise(w * vec2(2.9, 5.1) - vec2(t * .4, t * -1.7));
    float wave = (a * .65 + b * .35 - .5) * amp;
    // Gelombang melingkar dari air mancur.
    vec2 r = (v - vec2(jet.x, shore)) * vec2(ratio, 3.4);
    float far = length(r);
    float ring = sin(far * 85. - t * 6.) * exp(-far * 6.) * rise;
    wave += ring * .35;
    q.x += m.b * wave * (.008 + .03 * depth) / ratio;
    q.y = max(shore + .003, q.y + m.b * wave * .03 * smoothstep(0., .06, depth));
    col = texture2D(view, q).rgb;
    float light = smoothstep(.28, .8, col.r);
    // Kilau emas di puncak riak.
    float spark = smoothstep(.63, .86, noise(w * vec2(4.5, 6.) + vec2(t * .5, t * 2.3)));
    col += m.b * amp * spark * (light * .6 + .035) * vec3(1., .78, .4);
    col += m.b * amp * wave * vec3(.05, .13, .1);
    col += m.b * rise * smoothstep(.5, 1., ring * .5 + .5) * exp(-far * 7.) * .3
      * vec3(1., .84, .55);
  } else {
    // Daun bergoyang bersama embusan angin yang merambat.
    float gust = .55 + .45 * sin(t * .6 + v.x * 3.);
    q.x += amp * m.r * gust * (.011 * sin(t * 1.3 + v.y * 9. + v.x * 6.)
      + .0035 * sin(t * 3.7 + v.y * 60. + v.x * 40.)) / ratio;
    q.y += amp * m.r * gust * (.006 * sin(t * 1.1 + v.x * 14.)
      + .0025 * sin(t * 4.3 + v.x * 70.));
    col = texture2D(view, q).rgb;
    // Jendela dan lentera berdenyut pelan.
    float lamp = smoothstep(.35, .8, col.r - col.b) * smoothstep(.75, 1., col.r);
    col += lamp * amp * .13 * sin(t * 1.7 + floor(v.x * 17.) * 2.4) * vec3(1., .8, .45);
    if (m.g > .02) {
      float far = 1. / (max(shore - v.y, 0.) * 1.6 + .25);
      vec2 s = vec2((v.x - .5) * ratio * far * 1.5 - t * .06, far * 2.6);
      col = mix(col, vec3(1., .85, .74),
        smoothstep(.48, .8, puffs(s)) * m.g * amp * .4);
    }
  }
  // Cahaya lembut di sekeliling semburannya.
  vec2 glow = (v - jet) * vec2(ratio, 1.) / tall;
  float height = clamp(-glow.y, 0., 1.);
  float flow = .7 + .3 * noise(vec2(glow.x * 30., glow.y * 9. + t * 7.));
  col += rise * flow * vec3(1., .86, .6) * (.3 * exp(-glow.x * glow.x * mix(130., 1500., height))
      * smoothstep(1.02, .7, -glow.y) * step(glow.y, .02)
    + .1 * exp(-dot(glow, glow) * 9.));
  gl_FragColor = vec4(col, 1.);
}`;

const DROP = `
precision highp float;
attribute vec4 a;
uniform float t, rise, ratio, px;
uniform vec3 jet;
varying float alpha;
void main() {
  float p = fract(t * mix(.55, .8, a.w) + a.z);
  float turn = a.y * 6.283, tall = jet.z * rise;
  vec2 q;
  if (a.x < .5) {
    // Semburan utama di tengah.
    q = vec2((a.y - .5) * .24 * p * (.4 + p), -mix(.8, 1., a.w) * 4. * p * (1. - p));
  } else {
    // Lengkungan air di sekelilingnya.
    float ring = a.x < .78 ? 1. : .6;
    q = vec2(cos(turn) * .55 * p * ring, sin(turn) * .07 * p
      - (a.x < .78 ? .36 : .6) * 4. * p * (1. - p));
  }
  q = jet.xy + q * vec2(jet.z / ratio, tall);
  gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.);
  gl_PointSize = px * mix(1., 2.2, fract(a.w * 7.));
  alpha = rise * smoothstep(0., .06, p) * smoothstep(1., .8, p) * mix(.3, .8, a.z);
}`;

const DROP_COLOR = `
precision mediump float;
varying float alpha;
void main() {
  float d = smoothstep(.5, .1, length(gl_PointCoord - .5));
  gl_FragColor = vec4(vec3(1., .93, .78) * alpha * d, 0.);
}`;

const ease = (value: number) => {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
};

/**
 * `null` kalau HP-nya tidak mendukung, dan gambar diamnya tetap tampil. Air
 * mancur mulai mengalir setelah `fountainMs`.
 */
export function createPalaceWater(
  canvas: HTMLCanvasElement,
  kind: keyof typeof VIEWS,
  images: { view: TexImageSource; map: TexImageSource },
  fountainMs: number,
) {
  const surface = createSurface(canvas, SCENE, images, false);
  if (!surface) return null;
  const { gl, at, quad } = surface;
  const drops = link(gl, DROP, DROP_COLOR);
  if (!drops) return null;

  const { size, shore, fountain }: View = VIEWS[kind];
  const ratio = size[0] / size[1];
  gl.uniform1f(at("shore"), shore);
  gl.uniform1f(at("ratio"), ratio);
  gl.uniform2f(at("jet"), fountain[0], fountain[1]);
  gl.uniform1f(at("tall"), fountain[2]);
  gl.useProgram(drops.program);
  gl.uniform1f(drops.at("ratio"), ratio);
  gl.uniform3f(drops.at("jet"), ...fountain);

  // Deret tetap, bukan acak, supaya tetesnya tersebar rata.
  const seeds = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, seeds);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array(
      Array.from({ length: DROPS }, (_, index) =>
        [0.618034, 0.754878, 0.56984, 0.819173].map(
          (step) => ((index + 1) * step) % 1,
        ),
      ).flat(),
    ),
    gl.STATIC_DRAW,
  );
  const seed = gl.getAttribLocation(drops.program, "a");
  gl.blendFunc(gl.ONE, gl.ONE);

  const draw = (seconds: number) => {
    const target = Math.round(
      Math.min(size[0], canvas.clientWidth * Math.min(devicePixelRatio, 2)),
    );
    if (target && canvas.width !== target) {
      canvas.width = target;
      canvas.height = Math.round(target / ratio);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    // Awalnya sama persis dengan gambar diamnya.
    const rise = ease((seconds * 1000 - fountainMs) / 1500);
    gl.disable(gl.BLEND);
    gl.disableVertexAttribArray(seed);
    quadWith(seconds, rise);
    if (rise === 0) return;
    gl.enable(gl.BLEND);
    gl.useProgram(drops.program);
    gl.uniform1f(drops.at("t"), seconds);
    gl.uniform1f(drops.at("rise"), rise);
    gl.uniform1f(drops.at("px"), Math.max(1, canvas.height / 760));
    gl.bindBuffer(gl.ARRAY_BUFFER, seeds);
    gl.enableVertexAttribArray(seed);
    gl.vertexAttribPointer(seed, 4, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.POINTS, 0, DROPS);
  };
  const quadWith = (seconds: number, rise: number) => {
    gl.useProgram(surface.program);
    gl.uniform1f(at("t"), seconds);
    gl.uniform1f(at("amp"), ease(seconds / 1.2));
    gl.uniform1f(at("rise"), rise);
    quad();
  };
  draw(0);
  return { ...startLoop(draw), destroy: surface.destroy };
}
