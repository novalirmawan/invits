/**
 * Menghidupkan gambar gapura pada sampul: tirai bergelombang, lentera gantung
 * berayun, bunga bergoyang, dan semua lampu berdenyut pelan. Yang bergerak
 * adalah gambarnya sendiri, jadi cahayanya tetap menyatu.
 */
import { createSurface, startLoop } from "./surface";

const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform sampler2D view, map;
uniform float t, amp, tiles;
void main() {
  // Di layar lebar gapuranya berjajar, berselang-seling dicerminkan.
  float x = (v.x - .5) * tiles + .5;
  float cell = floor(x), odd = mod(cell, 2.);
  vec2 q = vec2(mix(fract(x), 1. - fract(x), odd), v.y);
  vec3 m = texture2D(map, q).rgb;
  float side = q.x < .5 ? -1. : 1.;
  float shift = cell * 1.7 + side;
  // Lipatan tirai merambat dari atas ke bawah.
  float cloth = sin(q.y * 15. - t * 1.5 + shift) * .0042
    + sin(q.y * 31. - t * 2.3 + q.x * 24. + shift) * .0018;
  // Lentera berayun dari kaitnya.
  float swing = sin(t * 1.15 + shift * 1.4) * max(q.y - .12, 0.) * .05;
  q.x += amp * (m.r * cloth + m.g * swing);
  q.y += amp * m.r * sin(t * 1.3 + q.x * 30. + shift) * .0012;
  vec4 col = texture2D(view, q);
  float lamp = smoothstep(.72, 1., col.r) * smoothstep(.25, .6, col.r - col.b);
  col.rgb += amp * lamp * col.a * vec3(1., .78, .4)
    * (.12 * sin(t * 1.9 + shift * 2.) + .05 * sin(t * 5.3 + q.y * 9.));
  gl_FragColor = col;
}`;

/** Ukuran kanvas dalam piksel, dan jumlah gapura yang berjajar */
export type GateSize = { width: number; height: number; tiles: number };
export type GateImages = { view: ImageBitmap; map: ImageBitmap };

/** `null` kalau HP-nya tidak mendukung, dan gambar diamnya tetap tampil. */
export function createGateMotion(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  images: GateImages,
  size: GateSize,
) {
  const surface = createSurface(canvas, FRAGMENT, images, true);
  if (!surface) return null;
  const { gl, at, quad } = surface;
  gl.uniform1f(at("amp"), 1);
  const resize = ({ width, height, tiles }: GateSize) => {
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.uniform1f(at("tiles"), tiles);
  };
  const draw = (seconds: number) => {
    gl.uniform1f(at("t"), seconds);
    quad();
  };
  resize(size);
  draw(0);
  const loop = startLoop(draw);
  return {
    play: loop.play,
    resize,
    stop() {
      loop.pause();
      surface.destroy();
    },
  };
}
