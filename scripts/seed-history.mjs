// Real history stories with period photographs and no video. Needs the history_stories migration.
//   node --env-file=.env.local scripts/seed-history.mjs            adds them as drafts
//   node --env-file=.env.local scripts/seed-history.mjs --publish  adds them published
//   node --env-file=.env.local scripts/seed-history.mjs --clean    removes only what it added
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

const env = process.env;
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
cloudinary.config({ cloud_name: env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, api_key: env.NEXT_PUBLIC_CLOUDINARY_API_KEY, api_secret: env.CLOUDINARY_API_SECRET });
const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

const record = new URL("./.seed-history.json", import.meta.url);
const made = existsSync(record) ? JSON.parse(readFileSync(record, "utf8")) : { contents: [], shows: [], images: [] };
const save = () => writeFileSync(record, JSON.stringify(made));

if (process.argv.includes("--clean")) {
  if (made.contents.length) ok(await db.from("contents").delete().in("id", made.contents));
  if (made.shows.length) ok(await db.from("shows").delete().in("id", made.shows));
  for (const id of made.images) await cloudinary.uploader.destroy(id, { invalidate: true });
  rmSync(record, { force: true });
  console.log("History stories removed.");
  process.exit(0);
}
if (existsSync(record)) { console.log("Already added. Run with --clean first."); process.exit(0); }

// [Met Museum object id (Open Access, CC0), episode in the series or null, title, description, photographer and year]
const STORIES = [
  [291694, 1, "أهرامات الجيزة: جبل صنعه البشر", "بنى ملوك الأسرة الرابعة أهرامات الجيزة قبل حوالي 4500 سنة. أكبرها هرم الملك خوفو، وكان أطول مبنى صنعه الإنسان في العالم لقرابة 3800 سنة.", "جوستاف لو جراي، 1865–1869"],
  [261882, 2, "أبو الهول: حارس الهضبة", "تمثال بجسم أسد ورأس إنسان منحوت من صخر الهضبة نفسها، وأغلب العلماء بينسبوه للملك خفرع. قضى قرون طويلة والرمال مغطية جزء كبير من جسمه.", "فيليكس تينار، 1851–1852"],
  [260967, 3, "الكرنك: معبد اتبنى على مدار قرون", "مجمع معابد الكرنك في الأقصر فضل يكبر حوالي ألفين سنة، وكل ملك يضيف له. وأشهر ما فيه صالة الأعمدة الكبرى بأعمدتها الـ134.", "أدولف براون، حوالي 1870"],
  [283143, 4, "أبو سمبل: معبد اتنقل من مكانه", "نحت رمسيس الثاني معبديه في صخر النوبة في القرن 13 قبل الميلاد. وفي الستينيات اتقطعوا لكتل واترفعوا لمكان أعلى عشان مياه السد العالي ما تغرقهمش.", "مكسيم دو كام، 1850"],
  [286143, 5, "فيلة: جزيرة إيزيس", "كانت جزيرة فيلة مركز مهم لعبادة إيزيس. بعد بناء السد العالي اتفك المعبد حجر حجر واتبنى من جديد على جزيرة أجيليكا القريبة.", "فرانسيس فريث، 1858"],
  [285872, null, "البتراء: المدينة الوردية", "نحت الأنباط عاصمتهم في صخر وردي جنوب الأردن، وعاشت على طرق تجارة البخور والتوابل. وفي 1812 عرّف الرحالة السويسري بوركهارت أوروبا بمكانها.", "ليفيت هنت، 1852"],
];

const publish = process.argv.includes("--publish");
// The series goes in first: without the migration this fails before anything is uploaded.
const [series] = ok(await db.from("shows").insert({ kind: "history_series", name_ar: "حكايات من مصر القديمة", name_en: "Tales of Ancient Egypt", description_ar: "أماكن لسه واقفة، وحكاية كل واحد فيها.", description_en: "Places still standing, and the story of each." }).select("id"));
made.shows.push(series.id);
save();

for (const [i, [objectId, episode, title, description, credit]] of STORIES.entries()) {
  const object = await (await fetch(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${objectId}`, { headers: { "User-Agent": "content-seed-script/1.0" } })).json();
  if (!object.isPublicDomain || !object.primaryImageSmall) throw new Error(`Object ${objectId} has no open image`);
  const image = await cloudinary.uploader.upload(object.primaryImageSmall, { folder: "paranova/history", transformation: { width: 1600, height: 900, crop: "fill", gravity: "auto" } });
  made.images.push(image.public_id);
  save();
  const row = ok(await db.from("contents").insert({
    type: "history", language: "ar", title,
    description: `${description}\n\nالصورة: ${credit} (متحف المتروبوليتان، ملكية عامة).`,
    cover_url: image.secure_url,
    status: publish ? "published" : "draft",
    // One minute apart, so episode 1 is the newest and leads the home rail.
    published_at: publish ? new Date(Date.now() - i * 60_000).toISOString() : null,
    show_id: episode ? series.id : null,
    episode_number: episode,
  }).select("id").single());
  made.contents.push(row.id);
  save();
  console.log("added", i + 1, "/", STORIES.length);
}
