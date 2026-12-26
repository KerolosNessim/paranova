import { CHUNK, sendInChunks } from "../send";

/** Answers each request with the next status in the list. */
function fakeXhr(statuses: number[]) {
  const ranges: string[] = [];
  global.XMLHttpRequest = class {
    status = 0;
    responseText = "";
    upload = {};
    onload = () => {};
    open() {}
    setRequestHeader(_: string, value: string) {
      ranges.push(value);
    }
    send() {
      this.status = statuses.shift()!;
      queueMicrotask(this.onload);
    }
  } as unknown as typeof XMLHttpRequest;
  return ranges;
}

const file = { size: CHUNK + 10, slice: () => new Blob() } as unknown as Blob;

test("sends the file in ranges and repeats only the part that failed", async () => {
  const ranges = fakeXhr([308, 503, 200]);
  const seen: number[] = [];
  await sendInChunks("u", file, (p) => seen.push(p), 0);
  const total = CHUNK + 10;
  const last = `bytes ${CHUNK}-${total - 1}/${total}`;
  expect(ranges).toEqual([`bytes 0-${CHUNK - 1}/${total}`, last, last]);
  expect(seen.at(-1)).toBe(100);
});

test("gives up after five tries and says why", async () => {
  fakeXhr([500, 500, 500, 500, 500]);
  await expect(sendInChunks("u", file, () => {}, 0)).rejects.toThrow("HTTP 500");
});
