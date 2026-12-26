"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import type { Asset } from "./asset-ids";

/**
 * Remembers what a form uploaded and, when the form is left, asks the server to delete whatever was not saved.
 * Wrap the save in `saving`, so leaving halfway through does not delete the files being saved.
 */
export function useUploadCleanup() {
  const state = useRef({ uploads: [] as Asset[], busy: false, gone: false });

  const flush = useCallback(() => {
    const { uploads, busy } = state.current;
    if (busy || !uploads.length) return;
    void fetch("/api/uploads/discard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(uploads), keepalive: true })?.catch(() => {});
  }, []);

  useEffect(() => {
    const form = state.current;
    form.gone = false;
    // Closing or reloading the tab. A page kept for the back button comes back intact, so leave its files.
    const hide = (e: PageTransitionEvent) => {
      if (!e.persisted) flush();
    };
    window.addEventListener("pagehide", hide);
    return () => {
      window.removeEventListener("pagehide", hide);
      form.gone = true;
      flush();
    };
  }, [flush]);

  return useMemo(
    () => ({
      track(asset: Asset) {
        state.current.uploads.push(asset);
        // An upload can finish after the admin has moved to another page.
        if (state.current.gone) flush();
      },
      async saving<T>(save: () => Promise<T>) {
        state.current.busy = true;
        try {
          return await save();
        } finally {
          state.current.busy = false;
          if (state.current.gone) flush();
        }
      },
    }),
    [flush],
  );
}
