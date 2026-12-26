import { Fragment } from "react";

/** The header of a listing page. Put it inside `Reveal` so the title words rise. */
export function PageHeader({ title, lead, count, art }: { title: string; lead: string; count?: string; art: React.ReactNode }) {
  return (
    <header className="relative isolate mb-10 overflow-hidden rounded-3xl border border-foreground/10 bg-card/60 px-6 py-10 sm:px-12 sm:py-14">
      <span aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_50%_110%,var(--primary),transparent)] opacity-30" />
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
        <div className="grid justify-items-start gap-3">
          {count && <p className="rounded-full border border-primary/40 px-4 py-1 text-sm text-primary">{count}</p>}
          <h1 className="text-[length:clamp(2.75rem,8vw,6rem)] font-bold leading-[1.2]">
            {title.split(" ").map((word, i) => (
              <Fragment key={i}>
                <span className="-my-[0.15em] inline-block overflow-hidden py-[0.15em] align-bottom">
                  <span data-word className="inline-block">{word}</span>
                </span>{" "}
              </Fragment>
            ))}
          </h1>
          <p className="max-w-xl text-muted-foreground sm:text-lg">{lead}</p>
        </div>
        <div aria-hidden className="max-sm:hidden">{art}</div>
      </div>
    </header>
  );
}
