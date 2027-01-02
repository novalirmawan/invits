/** Menggambar gerakan sampul di luar jalur utama halaman. */
import {
  createGateMotion,
  type GateImages,
  type GateSize,
} from "./gate-motion";

type Message =
  | { canvas: OffscreenCanvas; images: GateImages; size: GateSize }
  | { size: GateSize };

let motion: ReturnType<typeof createGateMotion> = null;

self.onmessage = ({ data }: MessageEvent<Message>) => {
  if (!("canvas" in data)) {
    motion?.resize(data.size);
    return;
  }
  motion = createGateMotion(data.canvas, data.images, data.size);
  motion?.play();
  self.postMessage(motion !== null);
};
