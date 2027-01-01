"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { SearchIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Command, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useRouter } from "@/i18n/navigation";
import { formatDuration } from "@/lib/format";
import { searchContents, type Result } from "../actions";

const TYPES = ["all", "documentary", "podcast", "sketch", "history"] as const;

export function SearchDialog() {
  const t = useTranslations("search");
  const nav = useTranslations("nav");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("all");
  // The answer is kept with its query, so an old answer never shows under new text.
  const [answer, setAnswer] = useState<{ q: string; results: Result[]; failed?: boolean }>({ q: "", results: [] });
  const [active, setActive] = useState("");
  const q = query.trim();

  // Debounce: ask only after typing pauses.
  useEffect(() => {
    if (!q) return;
    let live = true;
    const timer = setTimeout(() => {
      searchContents(q).then(
        (results) => live && setAnswer({ q, results }),
        () => live && setAnswer({ q, results: [], failed: true }),
      );
    }, 300);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [q]);

  const waiting = q !== "" && answer.q !== q;
  const results = q && !waiting ? answer.results.filter((r) => type === "all" || r.type === type) : [];
  // The highlighted row must be one that is still listed, or Enter does nothing.
  const highlighted = results.some((r) => r.id === active) ? active : (results[0]?.id ?? "");
  const message = !q ? t("hint") : waiting ? t("loading") : answer.failed ? t("failed") : results.length === 0 ? t("empty") : t("count", { count: results.length });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setQuery("");
          setType("all");
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={nav("search")}>
          <SearchIcon />
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="top-24 translate-y-0 gap-0 rounded-3xl border border-foreground/10 bg-popover/80 p-2 shadow-2xl shadow-black/40 backdrop-blur-2xl backdrop-saturate-150 sm:max-w-2xl"
      >
        <DialogTitle className="sr-only">{nav("search")}</DialogTitle>
        <Command shouldFilter={false} loop value={highlighted} onValueChange={setActive} className="bg-transparent">
          <CommandInput value={query} onValueChange={setQuery} maxLength={100} placeholder={t("placeholder")} />
          <div role="group" aria-label={t("filter")} onKeyDown={(e) => e.key === "Enter" && e.stopPropagation()} className="flex flex-wrap gap-2 px-1 py-3">
            {TYPES.map((value) => (
              <Button key={value} type="button" size="sm" variant={type === value ? "default" : "outline"} aria-pressed={type === value} className="h-9 rounded-full px-4" onClick={() => setType(value)}>
                {t(value)}
              </Button>
            ))}
          </div>
          <p role="status" className="px-3 pb-2 text-sm text-muted-foreground">{message}</p>
          <CommandList className="max-h-[min(24rem,55dvh)]">
            {results.map((item) => (
              <CommandItem
                key={item.id}
                value={item.id}
                className="gap-4 rounded-2xl p-2"
                onSelect={() => {
                  setOpen(false);
                  router.push(`/watch/${item.id}`);
                }}
              >
                <span className="relative block aspect-video w-24 shrink-0 overflow-hidden rounded-xl bg-muted sm:w-32">
                  {item.cover_url && (
                    // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
                    <img src={item.cover_url} alt="" className="absolute inset-0 size-full object-cover" />
                  )}
                </span>
                <span className="grid min-w-0 flex-1 justify-items-start gap-1">
                  <span lang={item.language} dir="auto" className="line-clamp-2 text-base font-bold">{item.title}</span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Badge variant="outline">{t(item.type)}</Badge>
                    {item.duration_seconds != null && <bdi dir="ltr">{formatDuration(item.duration_seconds)}</bdi>}
                  </span>
                </span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
