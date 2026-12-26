export type Asset = { source: "cloudinary" | "mux"; id: string; kind: "image" | "video" };

/** The public_id of a file this app uploaded. Anything outside our `paranova/` folder is never ours to delete. */
export function cloudinaryAsset(url: string | null | undefined): Asset | null {
  const found = url?.match(/^https:\/\/res\.cloudinary\.com\/[^/]+\/(image|video)\/upload\/v\d+\/(paranova\/[^?#]+)\.\w+$/);
  return found ? { source: "cloudinary", kind: found[1] as Asset["kind"], id: found[2] } : null;
}

type ContentFiles = { cover_url: string | null; media_source: "cloudinary" | "mux" | null; media_asset_id: string | null };

/** Every hosted file a content row points at: its cover and its media. Audio counts as video on both hosts. */
export function contentAssets({ cover_url, media_source, media_asset_id }: ContentFiles): Asset[] {
  const media: Asset | null = media_source && media_asset_id ? { source: media_source, id: media_asset_id, kind: "video" } : null;
  return [cloudinaryAsset(cover_url), media].filter((a) => a !== null);
}
