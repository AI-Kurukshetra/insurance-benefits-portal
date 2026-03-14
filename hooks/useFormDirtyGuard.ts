"use client";

import { useEffect } from "react";

export function useFormDirtyGuard(isDirty: boolean, message = "You have unsaved changes. Leave anyway?") {
  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (!isDirty) return;
      event.preventDefault();
      event.returnValue = message;
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty, message]);
}
