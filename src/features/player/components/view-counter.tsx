"use client";

import { useEffect } from "react";
import { countView } from "../actions";

/** One view per item per browser session (NFR-04). */
export function ViewCounter({ id }: { id: string }) {
  useEffect(() => {
    const key = `viewed:${id}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    void countView(id);
  }, [id]);
  return null;
}
