import { Logo } from "@/components/logo";
import { Card, CardContent } from "@/components/ui/card";

/** The signed-out admin screens: logo, one card, the links under it. */
export function AuthShell({ children, links }: { children: React.ReactNode; links: React.ReactNode }) {
  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-12">
      <span aria-hidden className="absolute inset-x-0 top-0 -z-10 h-2/3 bg-[radial-gradient(50%_70%_at_50%_0%,var(--primary),transparent)] opacity-20" />
      <Logo label="PARANOVA" className="h-9 w-auto" />
      <Card className="w-full max-w-md [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
        <CardContent>{children}</CardContent>
      </Card>
      <div className="flex flex-col items-center">{links}</div>
    </main>
  );
}
