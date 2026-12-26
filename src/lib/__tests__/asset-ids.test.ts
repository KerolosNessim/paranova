import { cloudinaryAsset, contentAssets } from "../asset-ids";

const base = "https://res.cloudinary.com/demo";

test("reads the public_id of our own uploads only", () => {
  expect(cloudinaryAsset(`${base}/image/upload/v1/paranova/mock/a.b.jpg`)).toEqual({ source: "cloudinary", kind: "image", id: "paranova/mock/a.b" });
  expect(cloudinaryAsset(`${base}/video/upload/v1/paranova/x.mp3`)?.kind).toBe("video");
  expect(cloudinaryAsset(`${base}/image/upload/v1/other/x.jpg`)).toBeNull();
  expect(cloudinaryAsset("https://stream.mux.com/abc.m3u8")).toBeNull();
  expect(cloudinaryAsset(null)).toBeNull();
});

test("a content row owns its cover and its media", () => {
  const cover_url = `${base}/image/upload/v1/paranova/c.jpg`;
  expect(contentAssets({ cover_url, media_source: "mux", media_asset_id: "m1" }).map((a) => [a.source, a.id])).toEqual([["cloudinary", "paranova/c"], ["mux", "m1"]]);
  expect(contentAssets({ cover_url: null, media_source: null, media_asset_id: null })).toEqual([]);
});
