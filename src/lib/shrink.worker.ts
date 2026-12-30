/** Downloads and resizes photos off the main thread so scrolling never waits for them. */
type Job = { id: string; url: string; width: number };

const port = self as unknown as Worker;
const queue: Job[] = [];
let running = 0;

async function run({ id, url, width }: Job) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(String(response.status));
    const bitmap = await createImageBitmap(await response.blob(), { resizeWidth: width, resizeQuality: "high" });
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0);
    bitmap.close();
    port.postMessage({ id, blob: await canvas.convertToBlob({ type: "image/jpeg", quality: 0.84 }) });
  } catch {
    port.postMessage({ id }); // the page falls back to the original file
  }
}

function next() {
  while (running < 3 && queue.length) {
    running++;
    run(queue.shift()!).finally(() => {
      running--;
      next();
    });
  }
}

port.onmessage = (e: MessageEvent<Job>) => {
  queue.push(e.data);
  next();
};
