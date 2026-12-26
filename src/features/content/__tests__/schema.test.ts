import { contentSchema, forType } from "../schema";

const base = {
  title: "t", type: "sketch", language: "ar", status: "draft", description: "", cover_url: null,
  media_source: null, media_kind: "video", media_asset_id: null, media_url: null, duration_seconds: "",
  production_year: "2026", orientation: "portrait", show_id: null, season_number: "2", episode_number: "",
  credits: [], timestamps: [{ time_seconds: 5, label: "a" }],
};

test("keeps only the fields of the chosen type", () => {
  const sketch = forType(contentSchema.parse(base));
  expect(sketch).toMatchObject({ orientation: "portrait", production_year: null, season_number: null, timestamps: [], duration_seconds: null });
  const podcast = forType(contentSchema.parse({ ...base, type: "podcast" }));
  expect(podcast).toMatchObject({ season_number: 2, orientation: "landscape" });
  expect(podcast.timestamps).toHaveLength(1);
});

test("refuses empty titles and media outside Cloudinary and Mux", () => {
  expect(contentSchema.safeParse({ ...base, title: "  " }).success).toBe(false);
  expect(contentSchema.safeParse({ ...base, media_url: "https://youtube.com/x" }).success).toBe(false);
  expect(contentSchema.safeParse({ ...base, cover_url: "javascript:alert(1)" }).success).toBe(false);
  expect(contentSchema.safeParse({ ...base, media_url: "https://stream.mux.com/a.m3u8" }).success).toBe(true);
});
