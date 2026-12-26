import { useTranslations } from "next-intl";
import { Progress } from "@/components/ui/progress";

/** Bytes sent so far. Once they are all there the host is still processing, so the bar pulses. */
export function UploadProgress({ percent }: { percent: number }) {
  const t = useTranslations("dropzone");
  const processing = percent >= 100;
  const label = processing ? t("processing") : t("uploading");

  return (
    <div className="grid gap-2">
      <p className="flex justify-between gap-3 text-sm">
        <span role="status">{label}</span>
        {!processing && <bdi dir="ltr" className="tabular-nums">{percent}%</bdi>}
      </p>
      {/* The indicator slides in from the left, so it is mirrored for Arabic. */}
      <Progress value={percent} aria-label={label} className={`h-2 rtl:-scale-x-100 ${processing ? "motion-safe:animate-pulse" : ""}`} />
    </div>
  );
}
