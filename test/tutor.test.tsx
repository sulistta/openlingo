// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { TutorPage } from "../src/pages/TutorPage";
import { useAppStore } from "../src/store/useAppStore";
import { api } from "../src/lib/tauri";
import type { BootstrapState } from "../src/lib/types";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const initial = useAppStore.getState();

afterEach(() => {
  useAppStore.setState(initial, true);
  vi.restoreAllMocks();
});

it("generates once and launches a cached lesson even without the provider", async () => {
  const boot = {
    profile: { ui_lang: "pt-BR" },
    tutor: { configured: true, completed: 1, goal: "Reuniões", level: "B1", review: ["Tempos verbais"], lesson: null },
  } as BootstrapState;
  const lesson = { id: "ai_1", title_pt: "Reunião" };
  const prepared = { ...boot, tutor: { ...boot.tutor, configured: false, lesson } } as BootstrapState;
  const prepare = vi.spyOn(api, "prepareEnglish").mockResolvedValue();
  vi.spyOn(api, "getBootstrapState").mockResolvedValue(prepared);
  useAppStore.setState({ boot });
  const host = document.createElement("div");
  const root = createRoot(host);
  try {
    act(() => root.render(<TutorPage />));
    expect(host.textContent).toContain("B1");
    expect(host.textContent).toContain("Tempos verbais");
    await act(async () => host.querySelector("section > button")!.click());
    expect(prepare).toHaveBeenCalledWith("Reuniões");
    expect(host.querySelector("button")!.textContent).toBe("Começar");
    act(() => host.querySelector("section > button")!.click());
    expect(useAppStore.getState().activeLesson?.lesson).toEqual(lesson);
    expect(prepare).toHaveBeenCalledTimes(1);
  } finally {
    act(() => root.unmount());
  }
});

it("lists the selected provider's models and saves the choice without forwarding the old key", async () => {
  const boot = {
    profile: { ui_lang: "pt-BR" },
    tutor: { configured: true, completed: 0, goal: "", review: [], lesson: null,
      provider: { base_url: "https://api.openai.com/v1", model: "original", has_key: true } },
  } as BootstrapState;
  const list = vi.spyOn(api, "providerModels").mockResolvedValue(["local-chat"]);
  const save = vi.spyOn(api, "saveProvider").mockResolvedValue();
  useAppStore.setState({ boot, refresh: vi.fn(), showToast: vi.fn() });
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  try {
    act(() => root.render(<TutorPage />));
    const service = host.querySelector("select")!;
    const base_url = "http://127.0.0.1:1234/v1";
    act(() => {
      service.value = base_url;
      service.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await act(async () => host.querySelector<HTMLButtonElement>('form button[type="button"]')!.click());
    expect(list).toHaveBeenCalledWith({ base_url, model: "", api_key: "" });
    const models = host.querySelectorAll("select")[1];
    act(() => {
      models.value = "local-chat";
      models.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await act(async () => host.querySelector<HTMLButtonElement>('button[type="submit"]')!.click());
    expect(save).toHaveBeenCalledWith({ base_url, model: "local-chat", api_key: "" });
  } finally {
    act(() => root.unmount());
    host.remove();
  }
});
