import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createSupabase } from "@/lib/supabase";

type Row = { id: string; title: string; type: "documentary" | "podcast" | "sketch" | "history"; status: "draft" | "published"; view_count: number; language: "ar" | "en" };

/** The free Mux plan holds 10 videos. */
async function muxAssetCount() {
  const auth = Buffer.from(`${process.env.MUX_TOKEN_ID}:${process.env.MUX_TOKEN_SECRET}`).toString("base64");
  const res = await fetch("https://api.mux.com/video/v1/assets?limit=100", { headers: { Authorization: `Basic ${auth}` }, cache: "no-store" }).catch(() => null);
  return res?.ok ? ((await res.json()).data as unknown[]).length : null;
}

export async function Dashboard() {
  const t = await getTranslations("admin");
  const supabase = await createSupabase();
  const { data, error } = await supabase
    .from("contents")
    .select("id, title, type, status, view_count, language")
    .order("view_count", { ascending: false })
    .overrideTypes<Row[], { merge: false }>();

  if (error) return <p role="alert">{t("loadFailed")}</p>;

  const stats = [
    [t("total"), data.length],
    [t("statuses.published"), data.filter((c) => c.status === "published").length],
    [t("statuses.draft"), data.filter((c) => c.status === "draft").length],
    [t("views"), data.reduce((sum, c) => sum + c.view_count, 0)],
    [t("mux"), `${(await muxAssetCount()) ?? "?"} / 10`],
  ] as const;

  return (
    <div className="grid gap-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {stats.map(([label, value]) => (
          <Card key={label}>
            <CardHeader><CardTitle className="text-muted-foreground">{label}</CardTitle></CardHeader>
            <CardContent className="text-3xl font-bold">{value}</CardContent>
          </Card>
        ))}
      </div>

      <h2 className="font-bold">{t("mostViewed")}</h2>
      {data.length === 0 ? (
        <p className="text-muted-foreground">{t("empty")}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("columns.title")}</TableHead>
              <TableHead>{t("columns.type")}</TableHead>
              <TableHead>{t("columns.status")}</TableHead>
              <TableHead>{t("views")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.slice(0, 10).map((c) => (
              <TableRow key={c.id}>
                <TableCell><bdi lang={c.language}>{c.title}</bdi></TableCell>
                <TableCell>{t(`types.${c.type}`)}</TableCell>
                <TableCell><Badge variant={c.status === "published" ? "default" : "outline"}>{t(`statuses.${c.status}`)}</Badge></TableCell>
                <TableCell>{c.view_count}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
