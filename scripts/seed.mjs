// Sample data for trying the dashboard and the site.
//   node --env-file=.env.local scripts/seed.mjs          adds it
//   node --env-file=.env.local scripts/seed.mjs --clean  removes only what it added
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

const env = process.env;
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
cloudinary.config({ cloud_name: env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, api_key: env.NEXT_PUBLIC_CLOUDINARY_API_KEY, api_secret: env.CLOUDINARY_API_SECRET });
const muxAuth = { Authorization: `Basic ${Buffer.from(`${env.MUX_TOKEN_ID}:${env.MUX_TOKEN_SECRET}`).toString("base64")}`, "Content-Type": "application/json" };
const mux = async (path, init) => {
  const res = await fetch(`https://api.mux.com/video/v1/${path}`, { headers: muxAuth, ...init });
  if (!res.ok) throw new Error(`Mux ${res.status}`);
  return (await res.json()).data;
};
const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

const record = new URL("./.seed.json", import.meta.url);
const marker = existsSync(record) ? JSON.parse(readFileSync(record, "utf8")) : null;

if (process.argv.includes("--clean")) {
  if (!marker) { console.log("Nothing to remove."); process.exit(0); }
  for (const table of ["contents", "shows", "team_members"]) if (marker[table].length) ok(await db.from(table).delete().in("id", marker[table]));
  for (const [id, type] of marker.cloudinary) await cloudinary.uploader.destroy(id, { resource_type: type, invalidate: true });
  for (const id of marker.mux) await fetch(`https://api.mux.com/video/v1/assets/${id}`, { method: "DELETE", headers: muxAuth });
  if (marker.settings.length) ok(await db.from("site_settings").delete().in("key", marker.settings));
  rmSync(record);
  console.log("Sample data removed.");
  process.exit(0);
}
if (marker) { console.log("Already seeded. Run with --clean first."); process.exit(0); }

const made = { contents: [], shows: [], team_members: [], cloudinary: [], mux: [], settings: [] };
const saveMarker = async () => writeFileSync(record, JSON.stringify(made));
const dir = mkdtempSync(join(tmpdir(), "paranova-"));
const ffmpeg = (...args) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args]);

async function upload(file, resource_type) {
  const r = await cloudinary.uploader.upload(file, { resource_type, folder: "paranova/mock" });
  made.cloudinary.push([r.public_id, resource_type]);
  await saveMarker();
  return r;
}

// Free-licence photographs (CC0 / public domain) found through Openverse.
const PHOTOS = {
  covers: [
    "https://cdn.stocksnap.io/img-thumbs/960w/GWIDWSKJJJ.jpg", // stocksnap, cc0
    "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvdXB3azYxNzk2MjQyLXdpa2ltZWRpYS1pbWFnZS1rb3dib2JtZS5qcGc.jpg", // rawpixel, cc0
    "https://cdn.stocksnap.io/img-thumbs/960w/OUEV60QGR4.jpg", // stocksnap, cc0
    "https://cdn.stocksnap.io/img-thumbs/960w/6UHHE19YG7.jpg", // stocksnap, cc0
    "https://cdn.stocksnap.io/img-thumbs/960w/6XANS2384I.jpg", // stocksnap, cc0
    "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9zdGF0aWMvaW1hZ2Uvd2Vic2l0ZS8yMDIyLTA0L2xyL2ZyY2FtZXJhX2RzbHJfcGhvdG9ncmFwaHlfOTI1NjMzLWltYWdlLWt5YmU0Mm5xLmpwZw.jpg", // rawpixel, cc0
    "https://cdn.stocksnap.io/img-thumbs/960w/8KQC04JDT0.jpg", // stocksnap, cc0
    "https://cdn.stocksnap.io/img-thumbs/960w/P20RXZ8QAB.jpg", // stocksnap, cc0
    "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9zdGF0aWMvaW1hZ2Uvd2Vic2l0ZS8yMDIyLTA0L2xyL3B4NDc5OTcwLWltYWdlLWt6MmU4bHNwLmpwZw.jpg", // rawpixel, cc0
    "https://cdn.stocksnap.io/img-thumbs/960w/W3BH3CZIGG.jpg", // stocksnap, cc0
    "https://cdn.stocksnap.io/img-thumbs/960w/2H0QPGDVGZ.jpg", // stocksnap, cc0
  ],
  team: [
    "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9zdGF0aWMvaW1hZ2Uvd2Vic2l0ZS8yMDIyLTA0L2xyL2ZyZWVyYW5nZXBleGVsczAwMjM4LWltYWdlLWt6MmUzbnV1LmpwZw.jpg", // rawpixel, cc0
    "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9zdGF0aWMvaW1hZ2Uvd2Vic2l0ZS8yMDIyLTA0L2xyL2ZydHJpcG9kX2NhbWVyYV9lcXVpcG1lbnRfMTQzNjM2Ny1pbWFnZS1rejJlNzJmai5qcGc.jpg", // rawpixel, cc0
    "https://cdn.stocksnap.io/img-thumbs/960w/UNB7V2H5L4.jpg", // stocksnap, cc0
  ],
  promo: "https://cdn.stocksnap.io/img-thumbs/960w/LWKE5NGA77.jpg", // stocksnap, cc0
};

/** Cloudinary fetches the photo and crops it to size. */
async function photo(url, width = 1600, height = 900) {
  const r = await cloudinary.uploader.upload(url, { folder: "paranova/mock", transformation: { width, height, crop: "fill", gravity: "auto" } });
  made.cloudinary.push([r.public_id, "image"]);
  await saveMarker();
  return r.secure_url;
}

function clip(name, size, seconds) {
  const file = join(dir, `${name}.mp4`);
  ffmpeg("-f", "lavfi", "-i", `testsrc2=size=${size}:rate=24:duration=${seconds}`, "-f", "lavfi", "-i", `sine=frequency=330:duration=${seconds}`, "-shortest", "-pix_fmt", "yuv420p", "-c:v", "libx264", "-c:a", "aac", file);
  return file;
}
function tone(name, seconds) {
  const file = join(dir, `${name}.mp3`);
  ffmpeg("-f", "lavfi", "-i", `sine=frequency=220:duration=${seconds}`, file);
  return file;
}

async function toMux(file) {
  const up = await mux("uploads", { method: "POST", body: JSON.stringify({ cors_origin: env.NEXT_PUBLIC_SITE_URL, new_asset_settings: { playback_policies: ["public"], video_quality: "basic" } }) });
  await fetch(up.url, { method: "PUT", body: readFileSync(file) });
  for (let i = 0; i < 100; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const assetId = (await mux(`uploads/${up.id}`)).asset_id;
    if (!assetId) continue;
    const asset = await mux(`assets/${assetId}`);
    if (asset.status === "ready") {
      made.mux.push(asset.id);
      return { media_source: "mux", media_asset_id: asset.id, media_url: `https://stream.mux.com/${asset.playback_ids[0].id}.m3u8`, duration_seconds: Math.round(asset.duration) };
    }
  }
  throw new Error("Mux did not finish processing");
}

try {
  const shows = ok(await db.from("shows").insert([
    { kind: "podcast", name_ar: "ميكروفون مفتوح (تجريبي)", name_en: "Open Mic (sample)", description_ar: "حوارات طلبة.", description_en: "Student conversations." },
    { kind: "sketch_series", name_ar: "يوميات (تجريبي)", name_en: "Diaries (sample)", description_ar: "", description_en: "" },
  ]).select("id, kind"));
  made.shows = shows.map((s) => s.id);
  await saveMarker();
  const show = (kind) => shows.find((s) => s.kind === kind).id;

  // [type, title, language, extra]
  const items = [
    ["documentary", "آخر ورشة في الحي", "ar", { featured: true, mux: true }],
    ["documentary", "صباح السوق", "ar", { featured: true }],
    ["documentary", "The Metro Line", "en", {}],
    ["podcast", "أول يوم شغل", "ar", { featured: true }],
    ["podcast", "Study and Work", "en", { audio: true }],
    ["podcast", "ورا الكاميرا", "ar", { audio: true }],
    ["sketch", "الميكروفون مقفول", "ar", { portrait: true }],
    ["sketch", "تسليم المشروع", "ar", { portrait: true }],
    ["sketch", "One Last Take", "en", {}],
    ["sketch", "الشاحن فين؟", "ar", { portrait: true }],
    ["documentary", "مسودة للتجربة", "ar", { draft: true }],
  ];

  for (const [n, [type, title, language, x]] of items.entries()) {
    let media;
    if (x.mux) media = await toMux(clip(`m${n}`, "1280x720", 8));
    else {
      const file = x.audio ? tone(`a${n}`, 20 + n) : clip(`v${n}`, x.portrait ? "360x640" : "640x360", 5 + n);
      const r = await upload(file, "video");
      media = { media_source: "cloudinary", media_asset_id: r.public_id, media_url: r.secure_url, duration_seconds: Math.round(r.duration) };
    }
    const row = ok(await db.from("contents").insert({
      type, title, language, ...media,
      media_kind: x.audio ? "audio" : "video",
      cover_url: await photo(PHOTOS.covers[n], ...(x.portrait ? [900, 1600] : [1600, 900])),
      description: language === "ar" ? "وصف تجريبي لتجربة الموقع ولوحة التحكم." : "Sample description for trying the site and the dashboard.",
      status: x.draft ? "draft" : "published",
      published_at: x.draft ? null : new Date(Date.now() - n * 3600_000).toISOString(),
      is_featured: !!x.featured,
      orientation: x.portrait ? "portrait" : "landscape",
      production_year: type === "documentary" ? 2026 : null,
      show_id: type === "podcast" ? show("podcast") : type === "sketch" ? show("sketch_series") : null,
      season_number: type === "podcast" ? 1 : null,
      episode_number: type === "podcast" ? n - 2 : null,
    }).select("id").single());
    made.contents.push(row.id);
    await saveMarker();
    ok(await db.from("credits").insert([
      { content_id: row.id, person_name: "طالب تجريبي", role: "director" },
      { content_id: row.id, person_name: "Sample Student", role: "camera" },
    ]));
    if (type === "podcast") ok(await db.from("timestamps").insert([
      { content_id: row.id, time_seconds: 0, label: language === "ar" ? "المقدمة" : "Introduction" },
      { content_id: row.id, time_seconds: 10, label: language === "ar" ? "أسئلة المستمعين" : "Listener questions" },
    ]));
    console.log("added", type, n + 1, "/", items.length);
  }

  const people = [["عضو تجريبي 1", "Sample Member 1", "إخراج", "Director"], ["عضو تجريبي 2", "Sample Member 2", "تصوير", "Camera"], ["عضو تجريبي 3", "Sample Member 3", "مونتاج", "Editor"]];
  const team = [];
  for (const [i, [name_ar, name_en, role_ar, role_en]] of people.entries()) {
    team.push({ name_ar, name_en, role_ar, role_en, bio_ar: "طالب إعلام.", bio_en: "Media student.", photo_url: await photo(PHOTOS.team[i], 800, 800), sort_order: i });
  }
  made.team_members = ok(await db.from("team_members").insert(team).select("id")).map((r) => r.id);
  await saveMarker();

  const existing = ok(await db.from("site_settings").select("key")).map((r) => r.key);
  const promo = await upload(clip("promo", "1280x720", 8), "video");
  const settings = {
    about: {
      intro: { ar: "فريق من طلبة أكاديمية الإعلام. وثائقيات وبودكاست واسكتشات من صنعنا.", en: "A team of Media Academy students. Documentaries, podcasts and sketches, made by us." },
      story: { ar: "نص تجريبي لقصة الفريق. اتكتب من لوحة التحكم.", en: "Sample founding story. Written from the dashboard." },
      vision: { ar: "نص تجريبي للرؤية.", en: "Sample content vision." },
    },
    social: { instagram: "https://instagram.com", facebook: "", youtube: "", tiktok: "", email: "team@example.com" },
    promo: { url: promo.secure_url, poster: await photo(PHOTOS.promo) },
  };
  for (const [key, value] of Object.entries(settings)) {
    if (existing.includes(key)) continue;
    ok(await db.from("site_settings").insert({ key, value }));
    made.settings.push(key);
  }
  await saveMarker();
  console.log("Done.");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
