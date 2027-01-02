/** Menjalankan adegan pembuka di luar jalur utama halaman. */
import { createScene, type Scene, type SceneSize } from "./scene-engine";

export type SceneMessage =
  | { type: "siap"; canvas: OffscreenCanvas; base: string; size: SceneSize }
  | { type: "ukuran"; size: SceneSize }
  | { type: "buka"; elapsed: number }
  | { type: "tampak"; isVisible: boolean };

let scene: Scene | null = null;

self.onmessage = async ({ data }: MessageEvent<SceneMessage>) => {
  if (data.type === "siap") {
    scene = await createScene(data.canvas, data.base, data.size).catch(
      () => null,
    );
    self.postMessage(scene !== null);
  } else if (data.type === "ukuran") scene?.resize(data.size);
  else if (data.type === "buka") scene?.open(data.elapsed);
  else if (data.isVisible) scene?.play();
  else scene?.pause();
};
