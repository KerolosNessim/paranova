/** XHR instead of fetch: only XHR reports how much of the body has been sent. */
export function send(method: "POST" | "PUT", url: string, body: XMLHttpRequestBodyInit, onProgress: (percent: number) => void, range?: string) {
  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    if (range) xhr.setRequestHeader("Content-Range", range);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    // 308 is how a resumable upload says "got this part, send the next".
    xhr.onload = () => ((xhr.status >= 200 && xhr.status < 300) || (range && xhr.status === 308) ? resolve(xhr.responseText) : reject(new Error(`HTTP ${xhr.status}`)));
    xhr.onerror = xhr.onabort = () => reject(new Error("network"));
    xhr.send(body);
  });
}

/** Must be a multiple of 256 KB. */
export const CHUNK = 8 * 1024 * 1024;

/** A resumable upload (Mux): part by part, so a dropped connection costs one part and not the whole file. */
export async function sendInChunks(url: string, file: Blob, onProgress: (percent: number) => void, wait = 2000) {
  for (let start = 0; start < file.size; start += CHUNK) {
    const end = Math.min(start + CHUNK, file.size);
    const progress = (percent: number) => onProgress(Math.round(((start + ((end - start) * percent) / 100) / file.size) * 100));
    for (let attempt = 1; ; attempt++) {
      try {
        await send("PUT", url, file.slice(start, end), progress, `bytes ${start}-${end - 1}/${file.size}`);
        break;
      } catch (error) {
        if (attempt === 5) throw error;
        await new Promise((r) => setTimeout(r, wait * attempt));
      }
    }
    progress(100);
  }
}
