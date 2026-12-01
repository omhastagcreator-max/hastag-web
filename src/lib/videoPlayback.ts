import { useSyncExternalStore } from "react";

/**
 * Page-wide video coordinator.
 *
 * Guarantees that at most ONE YouTube iframe exists/plays at any time:
 *  - "preview": muted, chrome-less autoplay of the first fully visible reel (only for galleries
 *    that opt in with autoPreview, and never when the visitor prefers reduced motion / saves data).
 *  - "play": the visitor tapped a reel – it plays (muted first, with a visible unmute control)
 *    until they tap another reel or scroll it out of view.
 *
 * Every other reel is just a lightweight thumbnail, so pages never load more than one iframe.
 */

export type PlaybackMode = "preview" | "play";
export interface ActiveVideo {
  key: string;
  mode: PlaybackMode;
}

let active: ActiveVideo | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const snapshot = () => active;

export function useActiveVideo(): ActiveVideo | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

export function setActiveVideo(next: ActiveVideo | null) {
  if (active?.key === next?.key && active?.mode === next?.mode) return;
  active = next;
  emit();
}

// ---------------------------------------------------------------------------
// Auto-preview: pick the first fully visible opted-in reel (document order).
// ---------------------------------------------------------------------------
const candidates = new Map<string, HTMLElement>();
const visible = new Set<string>();
let timer: number | undefined;

export function autoPreviewAllowed() {
  if (typeof window === "undefined") return false;
  try {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData) return false;
    if (conn?.effectiveType && /(^|-)2g$/.test(conn.effectiveType)) return false;
  } catch {
    /* ignore */
  }
  return true;
}

function pick() {
  // The visitor is watching something: leave it alone while it is on screen.
  if (active?.mode === "play") {
    if (visibleKeys.has(active.key)) return;
    active = null; // scrolled away → stop it
  }
  const keys = [...visible].filter((k) => candidates.has(k));
  keys.sort((a, b) => {
    const ea = candidates.get(a)!;
    const eb = candidates.get(b)!;
    return ea.compareDocumentPosition(eb) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });
  const first = keys[0];
  if (active?.mode === "preview" && active.key === first) return;
  active = first ? { key: first, mode: "preview" } : null;
  emit();
}

/** Keys of every reel currently on screen (auto-preview or not), used to stop playback when scrolled away. */
const visibleKeys = new Set<string>();

export function reportVisibility(key: string, el: HTMLElement, isVisible: boolean, autoPreview: boolean) {
  if (isVisible) visibleKeys.add(key);
  else visibleKeys.delete(key);
  if (autoPreview && autoPreviewAllowed()) {
    candidates.set(key, el);
    if (isVisible) visible.add(key);
    else visible.delete(key);
  }
  window.clearTimeout(timer);
  // Debounce so fast scrolling / swiping doesn't spin up iframes for reels flying past.
  timer = window.setTimeout(pick, 450);
}

export function unregister(key: string) {
  candidates.delete(key);
  visible.delete(key);
  visibleKeys.delete(key);
  if (active?.key === key) {
    active = null;
    emit();
  }
}
