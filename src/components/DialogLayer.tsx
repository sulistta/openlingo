import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";

const focusableSelector =
  'a[href], button, textarea, input, select, [contenteditable="true"], [tabindex]';
const openLayers: HTMLElement[] = [];
const inertBeforeDialog = new Map<HTMLElement, boolean>();
let bodyOverflow = "";

function updateInertSiblings() {
  const top = openLayers.at(-1);
  const blocked = new Set<HTMLElement>();
  for (let element = top; element && element !== document.body; element = element.parentElement ?? undefined) {
    for (const sibling of Array.from(element.parentElement?.children ?? [])) {
      if (sibling !== element && sibling instanceof HTMLElement && !sibling.hasAttribute("data-dialog-status")) {
        blocked.add(sibling);
      }
    }
  }
  for (const [element, originalValue] of inertBeforeDialog) {
    if (!blocked.has(element)) {
      element.toggleAttribute("inert", originalValue);
      inertBeforeDialog.delete(element);
    }
  }
  for (const element of blocked) {
    if (!inertBeforeDialog.has(element)) inertBeforeDialog.set(element, element.hasAttribute("inert"));
    element.setAttribute("inert", "");
  }
}

export function useDialogLayer(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  onEscape?: () => void
) {
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  useLayoutEffect(() => {
    const layerElement = ref.current;
    if (!enabled || !layerElement) return;
    const layer = layerElement;

    const previous = document.activeElement;
    if (openLayers.length === 0) {
      bodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    openLayers.push(layer);
    updateInertSiblings();

    function keepFocus() {
      if (openLayers.at(-1) === layer && !layer.contains(document.activeElement)) {
        layer.focus({ preventScroll: true });
      }
    }
    keepFocus();
    const observer = new MutationObserver(keepFocus);
    observer.observe(layer, { childList: true, subtree: true });
    document.addEventListener("focusin", keepFocus);

    function handleKey(event: KeyboardEvent) {
      if (openLayers.at(-1) !== layer) return;
      if (event.key === "Escape" && onEscapeRef.current) {
        event.preventDefault();
        event.stopPropagation();
        onEscapeRef.current();
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(layer.querySelectorAll<HTMLElement>(focusableSelector)).filter(
        (element) => element.tabIndex >= 0 && !element.matches(":disabled,[aria-disabled='true']") &&
          !element.closest("[inert]") && element.getClientRects().length > 0 &&
          getComputedStyle(element).visibility === "visible"
      );
      const focused = document.activeElement;
      const index = focusable.findIndex((element) => element === focused);
      if (index < 0 || (event.shiftKey ? index === 0 : index === focusable.length - 1)) {
        event.preventDefault();
        (focusable[event.shiftKey ? focusable.length - 1 : 0] ?? layer).focus();
      }
    }
    document.addEventListener("keydown", handleKey, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", keepFocus);
      document.removeEventListener("keydown", handleKey, true);
      const wasTop = openLayers.at(-1) === layer;
      const index = openLayers.indexOf(layer);
      if (index >= 0) openLayers.splice(index, 1);
      updateInertSiblings();
      if (openLayers.length === 0) document.body.style.overflow = bodyOverflow;
      if (wasTop && previous instanceof HTMLElement && previous.isConnected && !previous.closest("[inert]")) {
        previous.focus({ preventScroll: true });
      }
      const top = openLayers.at(-1);
      if (wasTop && top && !top.contains(document.activeElement)) top.focus({ preventScroll: true });
    };
  }, [enabled, ref]);
}

export function DialogLayer({ label, children }: { label: string; children: ReactNode }) {
  const layerRef = useRef<HTMLDivElement>(null);
  useDialogLayer(layerRef, true);
  return (
    <div ref={layerRef} data-fullscreen-dialog role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
      className="fixed inset-0 z-50 focus:outline-none">
      {children}
    </div>
  );
}
