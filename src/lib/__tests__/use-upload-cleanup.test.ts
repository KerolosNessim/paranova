import { renderHook } from "@testing-library/react";
import { useUploadCleanup } from "../use-upload-cleanup";

const asset = { source: "mux", id: "a1", kind: "video" } as const;
const send = jest.fn<Promise<void>, unknown[]>(() => Promise.resolve());

beforeEach(() => {
  send.mockClear();
  global.fetch = send as unknown as typeof fetch;
});

test("leaving the form sends what it uploaded, including a late upload", () => {
  const { result, unmount } = renderHook(useUploadCleanup);
  result.current.track(asset);
  expect(send).not.toHaveBeenCalled();
  unmount();
  result.current.track({ ...asset, id: "a2" });
  expect(send).toHaveBeenCalledTimes(2);
});

test("leaving during a save waits for the save to finish", async () => {
  const { result, unmount } = renderHook(useUploadCleanup);
  result.current.track(asset);
  let finish = () => {};
  const saved = result.current.saving(() => new Promise<void>((done) => (finish = done)));
  unmount();
  expect(send).not.toHaveBeenCalled();
  finish();
  await saved;
  expect(send).toHaveBeenCalledTimes(1);
});
