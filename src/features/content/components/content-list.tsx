import { getTranslations } from "next-intl/server";
import { ImageIcon, PlusIcon, SearchIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { createSupabase } from "@/lib/supabase";
import { STATUSES, TYPES, type ContentType } from "../schema";
import { RowActions } from "./row-actions";

const SORTS = { newest: ["created_at", false], oldest: ["created_at", true], views: ["view_count", false], title: ["title", true] } as const;
type Row = { id: string; title: string; type: ContentType; status: "draft" | "published"; view_count: number; is_featured: boolean; cover_url: string | null; language: "ar" | "en" };

/** All content with search, type and status filters and sorting (FR-AD-09). Filters live in the URL. */
export async function ContentList({ q = "", type = "all", status = "all", sort = "newest" }: { q?: string; type?: string; status?: string; sort?: string }) {
  const t = await getTranslations("content");
  const [column, ascending] = SORTS[sort as keyof typeof SORTS] ?? SORTS.newest;
  let query = (await createSupabase()).from("contents").select("id, title, type, status, view_count, is_featured, language, cover_url");
  if (q) query = query.ilike("title", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  if ((TYPES as readonly string[]).includes(type)) query = query.eq("type", type);
  if ((STATUSES as readonly string[]).includes(status)) query = query.eq("status", status);
  const { data, error } = await query.order(column, { ascending }).overrideTypes<Row[], { merge: false }>();

  const filter = (name: string, value: string, label: string, options: (readonly [string, string])[]) => (
    <Select name={name} defaultValue={value}>
      <SelectTrigger aria-label={label} className="min-w-36 data-[size=default]:h-11"><SelectValue /></SelectTrigger>
      <SelectContent>{options.map(([v, text]) => <SelectItem key={v} value={v}>{text}</SelectItem>)}</SelectContent>
    </Select>
  );

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-bold">{t("heading")}</h1>
        <Button asChild><Link href="/admin/content/new"><PlusIcon data-icon="inline-start" />{t("add")}</Link></Button>
      </div>

      <form className="flex flex-wrap gap-2">
        <Input name="q" type="search" defaultValue={q} aria-label={t("search")} placeholder={t("search")} dir="auto" className="h-11 max-w-xs" />
        {filter("type", type, t("type"), [["all", t("allTypes")], ...TYPES.map((v) => [v, t(`types.${v}`)] as const)])}
        {filter("status", status, t("status"), [["all", t("allStatuses")], ...STATUSES.map((v) => [v, t(`statuses.${v}`)] as const)])}
        {filter("sort", sort, t("sort"), (Object.keys(SORTS) as (keyof typeof SORTS)[]).map((v) => [v, t(`sorts.${v}`)] as const))}
        <Button type="submit" variant="outline"><SearchIcon data-icon="inline-start" />{t("apply")}</Button>
      </form>

      {error ? (
        <p role="alert">{t("failed")}</p>
      ) : data.length === 0 ? (
        <p className="text-muted-foreground">{t("noResults")}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("title")}</TableHead>
              <TableHead>{t("type")}</TableHead>
              <TableHead>{t("status")}</TableHead>
              <TableHead>{t("views")}</TableHead>
              <TableHead className="text-end">{t("actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    {c.cover_url ? (
                      // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
                      <img src={c.cover_url} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded-sm object-cover" />
                    ) : (
                      <span aria-hidden className="grid h-12 w-20 shrink-0 place-items-center rounded-sm bg-card text-muted-foreground"><ImageIcon className="size-4" /></span>
                    )}
                    <bdi lang={c.language}>{c.title}</bdi>
                  </div>
                </TableCell>
                <TableCell>{t(`types.${c.type}`)}</TableCell>
                <TableCell><Badge variant={c.status === "published" ? "default" : "outline"}>{t(`statuses.${c.status}`)}</Badge></TableCell>
                <TableCell>{c.view_count}</TableCell>
                <TableCell><RowActions id={c.id} title={c.title} published={c.status === "published"} featured={c.is_featured} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
