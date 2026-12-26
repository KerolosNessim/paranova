type Both = { ar: string; en: string };

export type Settings = {
  about?: { intro: Both; story: Both; vision: Both };
  social?: Record<"instagram" | "facebook" | "youtube" | "tiktok" | "email", string>;
  promo?: { url: string | null; poster?: string | null };
};

export type Member = {
  id: string;
  name_ar: string;
  name_en: string;
  role_ar: string | null;
  role_en: string | null;
  bio_ar: string | null;
  bio_en: string | null;
  photo_url: string | null;
  sort_order: number;
};
