import { useTranslations } from "next-intl";
import { stripes } from "@/components/clapper-card";
import { arch } from "@/components/story-card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Each skeleton keeps the measurements of its page, so nothing jumps when the content arrives.

const times = (n: number) => Array.from({ length: n }, (_, i) => i);
// The default muted fill disappears against cards in the dark theme.
const bone = "bg-foreground/10 motion-reduce:animate-none";
const Bone = ({ className }: { className: string }) => <Skeleton className={cn(bone, className)} />;

/** Announces the wait once; the shapes themselves are hidden from screen readers. */
function Loading({ children, className }: { children: React.ReactNode; className?: string }) {
  const t = useTranslations("states");
  return (
    <div role="status" className={className}>
      <span className="sr-only">{t("loading")}</span>
      <div aria-hidden className="contents">{children}</div>
    </div>
  );
}

const page = "block min-h-dvh px-[4vw] pt-24 pb-20";

function Header({ art }: { art: React.ReactNode }) {
  return (
    <div className="mb-10 flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-foreground/10 bg-card/60 px-6 py-10 sm:px-12 sm:py-14">
      <div className="grid w-full max-w-xl gap-4">
        <Bone className="h-7 w-28 rounded-full" />
        <Bone className="h-16 w-3/4 rounded-2xl sm:h-24" />
        <Bone className="h-6 w-full" />
      </div>
      <div className="max-sm:hidden">{art}</div>
    </div>
  );
}

function Film() {
  const holes = <span className="mx-2 my-2 block h-2.5 bg-[linear-gradient(90deg,transparent_8px,var(--background)_8px_20px,transparent_20px)] bg-[length:28px_100%]" />;
  return (
    <div className="rounded-2xl border border-foreground/10 bg-card">
      {holes}
      <Bone className="mx-2 aspect-video rounded-lg" />
      {holes}
      <div className="grid gap-3 px-5 pt-1 pb-5">
        <Bone className="h-4 w-14" />
        <Bone className="h-7 w-3/4" />
        <Bone className="h-5 w-full" />
      </div>
    </div>
  );
}

function Record() {
  return (
    <div className="grid justify-items-center gap-4 rounded-[2rem] border border-foreground/10 bg-card px-5 py-6">
      <Bone className="aspect-square w-full max-w-56 rounded-full" />
      <Bone className="h-4 w-24" />
      <Bone className="h-7 w-3/4" />
      <Bone className="h-9 w-full" />
    </div>
  );
}

function Clapper() {
  return (
    <div>
      <div className={cn(stripes, "rounded-t-lg opacity-20")} />
      <div className="overflow-hidden rounded-b-2xl border border-t-0 border-foreground/10 bg-card">
        <div className={cn(stripes, "-scale-x-100 border-t-2 border-background opacity-20")} />
        <Bone className="aspect-4/5 rounded-none" />
        <div className="grid gap-2 px-4 py-3">
          <Bone className="h-6 w-3/4" />
          <Bone className="h-4 w-1/2" />
        </div>
      </div>
    </div>
  );
}

function Gate() {
  return (
    <div className="grid justify-items-center gap-4">
      <Bone className={cn(arch, "aspect-4/5 w-full")} />
      <Bone className="size-9 rotate-45" />
      <Bone className="h-6 w-3/4" />
    </div>
  );
}

const Grid = ({ min, card: Card, count = 8 }: { min: string; card: () => React.ReactNode; count?: number }) => (
  <div className="grid gap-x-6 gap-y-10" style={{ gridTemplateColumns: `repeat(auto-fill,minmax(min(${min},100%),1fr))` }}>
    {times(count).map((i) => <Card key={i} />)}
  </div>
);

export function HomeSkeleton() {
  return (
    <Loading>
      <div className="relative grid h-svh max-h-[56rem] min-h-[36rem] place-content-center justify-items-center gap-6 bg-card px-[5vw]">
        <Bone className="h-8 w-32 rounded-full" />
        <Bone className="h-20 w-[min(40rem,85vw)] rounded-3xl" />
        <Bone className="h-6 w-[min(30rem,70vw)]" />
        <Bone className="h-16 w-52 rounded-full" />
        <Bone className="absolute bottom-6 h-11 w-48 rounded-full" />
      </div>
    </Loading>
  );
}

export function DocumentariesSkeleton() {
  return (
    <Loading className={page}>
      <Header art={<Bone className="size-40 rounded-full" />} />
      <Grid min="340px" card={Film} count={6} />
    </Loading>
  );
}

export function PodcastsSkeleton() {
  return (
    <Loading className={page}>
      <Header
        art={
          <span className="flex h-32 items-center gap-2">
            {[35, 70, 50, 100, 60, 85, 40, 95, 55, 75, 30].map((h, i) => <span key={i} className="w-2.5 rounded-full bg-foreground/10" style={{ height: `${h}%` }} />)}
          </span>
        }
      />
      <Bone className="mb-6 h-9 w-56" />
      <Grid min="260px" card={Record} />
    </Loading>
  );
}

export function SketchesSkeleton() {
  return (
    <Loading className={page}>
      <Header art={<Bone className="h-40 w-56 rounded-2xl" />} />
      <Grid min="240px" card={Clapper} />
    </Loading>
  );
}

export function HistorySkeleton() {
  return (
    <Loading className={page}>
      <Header art={<Bone className="h-48 w-40 rounded-t-full" />} />
      <Grid min="240px" card={Gate} />
    </Loading>
  );
}

export function AboutSkeleton() {
  return (
    <Loading className={page}>
      <Header art={<span className="flex">{times(3).map((i) => <Bone key={i} className="size-28 rounded-full ring-4 ring-background not-first:-ms-8" />)}</span>} />
      <Bone className="mx-auto aspect-video max-w-5xl rounded-3xl" />
      <div className="mt-16 grid gap-6 lg:grid-cols-2">
        <Bone className="h-52 rounded-3xl" />
        <Bone className="h-52 rounded-3xl" />
      </div>
    </Loading>
  );
}

/** The type isn't known yet, so this is the shared part of a watch page: screen, title, details. */
export function WatchSkeleton() {
  return (
    <Loading className={page}>
      <div className="mx-auto grid max-w-6xl gap-10">
        <div className="grid gap-4">
          <Bone className="h-6 w-28" />
          <Bone className="aspect-video rounded-3xl" />
        </div>
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="grid gap-4">
            <Bone className="h-6 w-48 rounded-full" />
            <Bone className="h-12 w-2/3 rounded-2xl" />
            <Bone className="h-5 w-full" />
            <Bone className="h-5 w-4/5" />
          </div>
          <Bone className="h-44 rounded-3xl" />
        </div>
      </div>
    </Loading>
  );
}

function Rows({ count = 6 }: { count?: number }) {
  return (
    <div className="grid divide-y rounded-xl border">
      {times(count).map((i) => (
        <div key={i} className="flex items-center gap-4 p-3">
          <Bone className="h-12 w-20 shrink-0" />
          <Bone className="h-5 w-1/3" />
          <Bone className="ms-auto h-5 w-24" />
        </div>
      ))}
    </div>
  );
}

const Heading = ({ action }: { action?: boolean }) => (
  <div className="flex items-center justify-between gap-4">
    <Bone className="h-9 w-48" />
    {action && <Bone className="h-9 w-32" />}
  </div>
);

export function OverviewSkeleton() {
  return (
    <Loading className="grid gap-8">
      <Heading />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {times(5).map((i) => <Bone key={i} className="h-32 rounded-xl" />)}
      </div>
      <Rows />
    </Loading>
  );
}

export function ContentListSkeleton() {
  return (
    <Loading className="grid gap-6">
      <Heading action />
      <div className="flex flex-wrap gap-2">
        <Bone className="h-11 w-full max-w-xs" />
        {times(3).map((i) => <Bone key={i} className="h-11 w-36" />)}
      </div>
      <Rows />
    </Loading>
  );
}

export function ShowsSkeleton() {
  return (
    <Loading className="grid gap-6">
      <Heading action />
      <Rows count={3} />
    </Loading>
  );
}

export function FormSkeleton() {
  return (
    <Loading className="grid max-w-3xl gap-6">
      <Heading />
      {times(5).map((i) => (
        <div key={i} className="grid gap-2">
          <Bone className="h-4 w-24" />
          <Bone className="h-11 w-full" />
        </div>
      ))}
      <Bone className="h-32 w-full rounded-xl" />
    </Loading>
  );
}
