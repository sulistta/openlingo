// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { DialogLayer } from "../src/components/DialogLayer";
import { ModalShell } from "../src/components/MotionPrimitives";
import { BackupRestoreButton } from "../src/components/BackupRestoreButton";
import { api } from "../src/lib/tauri";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const mounted: ReturnType<typeof createRoot>[] = [];

function mountPoint() {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  mounted.push(root);
  return { host, root };
}

afterEach(() => {
  for (const root of mounted.splice(0)) act(() => root.unmount());
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it("isolates a nested modal, gives it Escape, and restores focus to the parent dialog", () => {
  const outside = document.body.appendChild(document.createElement("button"));
  outside.focus();
  const { root, host } = mountPoint();
  const onClose = vi.fn();
  act(() => root.render(
    <DialogLayer label="Lesson"><button>Continue</button></DialogLayer>,
  ));
  expect(outside.hasAttribute("inert")).toBe(true);
  const continuing = host.querySelector("button")!;
  continuing.focus();
  const element = (open: boolean) => (
    <DialogLayer label="Lesson">
      <button>Continue</button>
      <ModalShell open={open} onClose={onClose} ariaLabel="Exit lesson">Confirm exit</ModalShell>
    </DialogLayer>
  );
  act(() => root.render(element(true)));
  expect(host.hasAttribute("inert")).toBe(true);
  act(() => document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", {
    key: "Escape", bubbles: true, cancelable: true,
  })));
  expect(onClose).toHaveBeenCalledTimes(1);
  act(() => root.render(element(false)));
  expect(host.hasAttribute("inert")).toBe(false);
  expect(document.activeElement?.textContent).toBe("Continue");
  act(() => root.render(null));
  expect(outside.hasAttribute("inert")).toBe(false);
  expect(document.activeElement).toBe(outside);
});

it("selecting a backup never replaces data before confirmation", async () => {
  const restore = vi.spyOn(api, "importFullBackup");
  const { root, host } = mountPoint();
  act(() => root.render(<BackupRestoreButton isPt={false} />));
  const input = host.querySelector("input")!;
  const file = new File([], "backup.json");
  Object.defineProperty(file, "text", { value: async () => JSON.stringify({
    version: 2, profile: { display_name: "Explorer", xp: 250 }, lesson_progress: [{}], fsrs_cards: [],
  }) });
  Object.defineProperty(input, "files", { value: [file] });
  await act(async () => input.dispatchEvent(new Event("change", { bubbles: true })));
  expect(restore).not.toHaveBeenCalled();
  const modal = document.querySelector('[aria-label="Restore backup"]');
  expect(modal?.textContent).toContain("Explorer · 250 XP");
  const cancel = Array.from(modal?.querySelectorAll("button") ?? []).find((button) => button.textContent === "Cancel");
  act(() => cancel?.click());
  expect(restore).not.toHaveBeenCalled();
});
