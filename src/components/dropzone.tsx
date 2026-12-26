"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { FileVideoIcon, ImageIcon, ScanIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { accepts } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Drop a file or choose one. `id` goes on the button so a label can point to it. */
export function Dropzone({ id, accept, disabled, onFile }: { id: string; accept: "image/*" | "video/*" | "video/*,audio/*"; disabled?: boolean; onFile: (file: File) => void }) {
  const t = useTranslations("dropzone");
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const Icon = accept === "image/*" ? ImageIcon : FileVideoIcon;

  function take(files: FileList | null) {
    const file = files?.[0];
    // The picker filters by type, a drop does not.
    if (file && !disabled && accepts(accept, file.type)) onFile(file);
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(!disabled); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
      className={cn("flex flex-col items-center gap-4 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors", over && "border-primary bg-primary/5")}
    >
      <span aria-hidden className="grid place-items-center text-primary *:col-start-1 *:row-start-1">
        <ScanIcon className="size-20" strokeWidth={0.75} />
        <Icon className="size-10" strokeWidth={1.5} />
      </span>
      <p className="font-medium">{t(accept === "image/*" ? "image" : accept === "video/*" ? "video" : "media")}</p>
      <Button id={id} type="button" variant="ghost" className="bg-primary/10 px-4 text-primary hover:bg-primary/20 hover:text-primary" disabled={disabled} onClick={() => input.current?.click()}>{t("choose")}</Button>
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => { take(e.target.files); e.target.value = ""; }}
      />
    </div>
  );
}
