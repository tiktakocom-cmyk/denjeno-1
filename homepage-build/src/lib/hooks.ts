import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const subscribeNever = () => () => {};

/** `false` on the server and during hydration, `true` once the app is live. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

/**
 * `true` when the page runs anywhere other than denjeno.com (a preview build).
 * Links to the other site pages then open in a new tab so the preview stays put.
 */
export function useIsPreview(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => !/(^|\.)denjeno\.com$/i.test(window.location.hostname),
    () => false,
  );
}

/** Popover state that closes on Escape, outside press, or focus leaving. */
export function useDisclosure<T extends HTMLElement>() {
  const [open, setOpen] = useState(false);
  const ref = useRef<T>(null);

  useEffect(() => {
    if (!open) return;
    const root = ref.current;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      root?.querySelector<HTMLElement>("[aria-expanded]")?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (root && !root.contains(event.target as Node)) setOpen(false);
    };
    const onFocus = (event: FocusEvent) => {
      if (root && !root.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("focusin", onFocus);
    };
  }, [open]);

  return { open, setOpen, ref };
}
