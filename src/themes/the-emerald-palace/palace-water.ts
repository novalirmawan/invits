/**
 * Menghidupkan gambar istana dengan WebGL: air kolam beriak, pantulan lampu
 * bergoyang, air mancur naik, awan lewat, dan pohon palem tertiup angin.
 */

/** Letak benda pada gambar, 0 di kiri atas dan 1 di kanan bawah. */
export const VIEWS = {
  tegak: {
    size: [941, 1672],
    /** Garis air, dari 0 di atas sampai 1 di bawah */
    shore: 0.468,
    // Kolamnya selebar gambar, jadi tepinya jauh di luar.
    pool: [-1, 2, -1, 2],
    fountain: [0.5, 0.487, 0.135],
    /** Tengah pangkal batang, dan tinggi pohonnya */
    palm: [0.1, 0.459, 0.25],
  },
  lebar: {
    size: [1672, 1080],
    shore: 0.6085,
    // Tepi kiri dan kanan di garis air, lalu di dasar gambar.
    pool: [0.411, 0.589, 0.067, 0.929],
    fountain: [0.5, 0.645, 0.24],
    palm: [0.165, 0.56, 0.36],
  },
} satisfies Record<string, View>;

type View = {
  size: [number, number];
  shore: number;
  pool: [number, number, number, number];
  fountain: [number, number, number];
  palm: [number, number, number];
};

/** Lebar dibanding tinggi gambar palem.webp */
export const PALM_RATIO = 440 / 822;
const DROPS = 900;
const FRAME_MS = 1000 / 31;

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
uniform sampler2D view, sky, palmTree;
uniform float t, amp, rise, shore, ratio, tall;
uniform vec4 pool, palm;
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
// Satu pohon palem. Daunnya bergerak, batangnya diam.
vec4 tree(vec2 at, float side) {
  vec2 c = vec2(mix(palm.x, 1. - palm.x, side), palm.y);
  vec2 q = vec2((v.x - c.x) / palm.w + .5, (v.y - c.y) / palm.z + 1.);
  if (side > .5) q.x = 1. - q.x;
  vec2 d = q - vec2(.52, .34);
  float leaf = smoothstep(.06, .5, length(d)) * smoothstep(.62, .4, q.y) * amp;
  float gust = .6 + .4 * sin(t * .55 + side * 2.);
  float turn = gust * leaf * (.075 * sin(t * 1.25 + side * 1.7 + d.x * 3.)
    + .03 * sin(t * 2.7 + d.x * 9. + d.y * 7.));
  q += vec2(-d.y, d.x) * turn;
  q += leaf * .005 * vec2(sin(t * 5.1 + q.y * 46.), sin(t * 4.3 + q.x * 52.));
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return vec4(0.);
  return texture2D(palmTree, q);
}
void main() {
  vec2 q = v;
  float depth = (v.y - shore) / (1. - shore);
  float left = mix(pool.x, pool.z, depth), right = mix(pool.y, pool.w, depth);
  float wet = step(0., depth) * smoothstep(0., .012, min(v.x - left, right - v.x));
  vec3 col;
  if (wet > 0.) {
    // Riak makin besar di dekat kamera.
    float near = 1. / (depth * .9 + .07);
    vec2 w = vec2((v.x - .5) * ratio * near * 3.2, near * 5.);
    float a = noise(w * vec2(1.3, 2.6) + vec2(t * .25, t * 1.1));
    float b = noise(w * vec2(2.9, 5.1) - vec2(t * .4, t * -1.7));
    float wave = (a * .65 + b * .35 - .5) * amp;
    // Gelombang melingkar dari air mancur.
    vec2 r = (v - jet) * vec2(ratio, 3.4);
    float far = length(r);
    float ring = sin(far * 85. - t * 6.) * exp(-far * 6.) * rise;
    wave += ring * .35;
    float calm = smoothstep(0., .06, depth);
    q.x += wave * (.008 + .03 * depth) / ratio;
    q.y = max(shore + .003, q.y + wave * .03 * calm);
    col = texture2D(view, q).rgb;
    float light = smoothstep(.28, .8, col.r);
    // Kilau emas di puncak riak.
    float spark = smoothstep(.63, .86, noise(w * vec2(4.5, 6.) + vec2(t * .5, t * 2.3)));
    col += amp * spark * (light * .7 + .05) * vec3(1., .78, .4);
    col += amp * wave * vec3(.05, .16, .11);
    col += rise * (smoothstep(.5, 1., ring * .5 + .5) * exp(-far * 7.) * .4
      + exp(-far * far * 260.) * .5) * vec3(1., .84, .55);
    col = mix(texture2D(view, v).rgb, col, wet);
  } else {
    col = texture2D(view, q).rgb;
    // Jendela dan lentera berdenyut pelan.
    float glow = smoothstep(.45, 1., col.r - col.b) * smoothstep(.8, 1., col.r);
    col += glow * amp * .16 * sin(t * 1.7 + floor(q.x * 22.) * 2.4);
    // Awan senja lewat di belakang istana.
    float open = texture2D(sky, v).r * amp;
    if (open > .01) {
      float far = 1. / (max(shore - v.y, 0.) * 1.6 + .25);
      vec2 s = vec2((v.x - .5) * ratio * far * 1.5 - t * .07, far * 2.6);
      float cloud = smoothstep(.5, .78, puffs(s)) * smoothstep(.95, .6, v.y / shore);
      col = mix(col, vec3(1., .86, .8), cloud * open * .55);
    }
  }
  // Cahaya lembut di sekeliling semburannya.
  vec2 glow = (v - jet) * vec2(ratio, 1.) / tall;
  float height = clamp(-glow.y, 0., 1.);
  col += rise * vec3(1., .86, .58) * (.38 * exp(-glow.x * glow.x * mix(160., 900., height)) * smoothstep(1.02, .75, -glow.y) * step(glow.y, .02)
    + .22 * exp(-dot(glow, glow) * 9.));
  vec4 trees = tree(v, 0.);
  col = col * (1. - trees.a) + trees.rgb;
  trees = tree(v, 1.);
  col = col * (1. - trees.a) + trees.rgb;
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
  if (a.x < .45) {
    // Semburan utama di tengah.
    q = vec2((a.y - .5) * .035 * p * (1. + p), -tall * mix(.8, 1., a.w) * 4. * p * (1. - p));
  } else {
    // Lengkungan air di sekelilingnya.
    float ring = a.x < .75 ? 1. : .6;
    q = vec2(cos(turn) * .11 * p * ring, sin(turn) * .012 * p
      - tall * (a.x < .75 ? .42 : .68) * 4. * p * (1. - p));
  }
  q = jet.xy + q * vec2(jet.z / .135 / ratio, 1.);
  gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.);
  gl_PointSize = px * mix(1.2, 2.8, fract(a.w * 7.));
  alpha = rise * smoothstep(0., .06, p) * smoothstep(1., .8, p) * mix(.45, 1., a.z);
}`;

const DROP_COLOR = `
precision mediump float;
varying float alpha;
void main() {
  float d = smoothstep(.5, .1, length(gl_PointCoord - .5));
  gl_FragColor = vec4(vec3(1., .9, .68) * alpha * d, 0.);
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

type Images = Record<"view" | "sky" | "palmTree", TexImageSource>;

/** `null` kalau HP-nya tidak mendukung, dan gambar diamnya tetap tampil. */
export function createPalaceWater(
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

  const { size, shore, pool, fountain, palm }: View = VIEWS[kind];
  const [width, height] = size;
  const ratio = width / height;

  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.useProgram(scene.program);
  (["view", "sky", "palmTree"] as const).forEach((name, unit) => {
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
    gl.uniform1i(scene.at(name), unit);
  });
  gl.uniform1f(scene.at("shore"), shore);
  gl.uniform1f(scene.at("ratio"), ratio);
  gl.uniform4f(scene.at("pool"), ...pool);
  gl.uniform2f(scene.at("jet"), fountain[0], fountain[1]);
  gl.uniform1f(scene.at("tall"), fountain[2]);
  gl.uniform4f(scene.at("palm"), ...palm, (palm[2] * PALM_RATIO) / ratio);
  gl.useProgram(drops.program);
  gl.uniform1f(drops.at("ratio"), ratio);
  gl.uniform3f(drops.at("jet"), ...fountain);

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

  /** `amp` 0 berarti sama persis dengan gambar diamnya. */
  function draw(time: number, amp: number, rise: number) {
    if (!gl || !scene || !drops) return;
    const target = Math.round(
      Math.min(width, canvas.clientWidth * Math.min(devicePixelRatio, 2)),
    );
    if (target && canvas.width !== target) {
      canvas.width = target;
      canvas.height = Math.round(target / ratio);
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
      gl.uniform1f(at("amp"), amp);
      gl.uniform1f(at("rise"), rise);
      gl.bindBuffer(gl.ARRAY_BUFFER, data);
      const index = gl.getAttribLocation(program, attribute);
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, parts, gl.FLOAT, false, 0, 0);
    };
    gl.disable(gl.BLEND);
    prepare(scene, "p", quad, 2);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (rise === 0) return;
    gl.enable(gl.BLEND);
    prepare(drops, "a", seeds, 4);
    gl.uniform1f(drops.at("px"), Math.max(1.2, canvas.height / 560));
    gl.drawArrays(gl.POINTS, 0, DROPS);
  }

  const ease = (value: number) => {
    const x = Math.min(1, Math.max(0, value));
    return x * x * (3 - 2 * x);
  };
  let frame = 0;
  let last = 0;
  let clock = 0;

  return {
    draw,
    /** Air mancur mulai naik setelah `fountainMs`. */
    play(fountainMs: number) {
      cancelAnimationFrame(frame);
      last = 0;
      const step = (now: number) => {
        frame = requestAnimationFrame(step);
        // 30 gambar per detik cukup halus dan menghemat baterai.
        if (last && now - last < FRAME_MS - 4) return;
        // Setelah berhenti sebentar, geraknya lanjut dari posisi terakhir.
        clock += last ? Math.min(now - last, 100) : 0;
        last = now;
        draw(
          clock / 1000,
          ease(clock / 1200),
          ease((clock - fountainMs) / 1500),
        );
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
