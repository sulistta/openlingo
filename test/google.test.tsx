// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { SpeakRepeatView } from "../src/components/ExerciseViews";
import { GoogleKeySettings } from "../src/components/GoogleKeySettings";
import { MicRecorder } from "../src/lib/audio";
import { api } from "../src/lib/tauri";
import type { BootstrapState, Exercise } from "../src/lib/types";
import { useAppStore } from "../src/store/useAppStore";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const initial = useAppStore.getState();

afterEach(() => {
  useAppStore.setState(initial, true);
  vi.restoreAllMocks();
  delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
  document.body.replaceChildren();
});

function mount(node: React.ReactNode, configured: boolean) {
  Object.assign(window, { __TAURI_INTERNALS__: {} });
  const boot = { profile: { ui_lang: "pt-BR" }, tutor: { configured }, models: [] } as unknown as BootstrapState;
  useAppStore.setState({ boot, refresh: vi.fn(), showToast: vi.fn() });
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  act(() => root.render(node));
  return { host, unmount: () => act(() => root.unmount()) };
}

const exercise = { id: "speak", kind: "speak_repeat", source_text: "She works in a hospital.", accepted_answers: [] } as unknown as Exercise;
const speaking = (onSkip: (unavailable: boolean) => void) => (
  <SpeakRepeatView exercise={exercise} ttsLang="en" asrLang="en" isPt locked={false}
    onAnswerChange={() => {}} onSkip={onSkip} skipOnlyIfUnavailable />
);
const click = (host: HTMLElement, label: string) => act(async () => {
  [...host.querySelectorAll("button")].find(b => (b.getAttribute("aria-label") ?? b.textContent) === label)!.click();
});

it("offers the written alternative without a key", async () => {
  const skip = vi.fn();
  const { host, unmount } = mount(speaking(skip), false);
  expect(host.textContent).toContain("Adicione sua chave do Google em Configurações");
  await act(async () => host.querySelector<HTMLButtonElement>("button.btn-gold")!.click());
  expect(skip).toHaveBeenCalledWith(true);
  unmount();
});

it("offers the written alternative when the quota runs out, without counting an attempt", async () => {
  vi.spyOn(MicRecorder.prototype, "start").mockResolvedValue();
  vi.spyOn(MicRecorder.prototype, "stop").mockResolvedValue({ samples: [0.1], sampleRate: 16000 });
  const evaluate = vi.spyOn(api, "evaluatePronunciation").mockRejectedValue("google_quota");
  const skip = vi.fn();
  const { host, unmount } = mount(speaking(skip), true);
  expect(host.querySelector("button.btn-gold")).toBeNull();
  await click(host, "Toque para gravar sua voz");
  await act(async () => host.querySelector<HTMLButtonElement>("button.btn-danger")!.click());
  expect(evaluate).toHaveBeenCalledTimes(1);
  expect(host.textContent).toContain("O limite de uso do Gemini foi atingido");
  await act(async () => host.querySelector<HTMLButtonElement>("button.btn-gold")!.click());
  expect(skip).toHaveBeenCalledWith(true);
  unmount();
});

it("saves, rejects and removes the Google key", async () => {
  const save = vi.spyOn(api, "saveGoogleKey").mockRejectedValueOnce("google_key_rejected").mockResolvedValue();
  const { host, unmount } = mount(<GoogleKeySettings />, true);
  const input = host.querySelector("input")!;
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  act(() => { setValue.call(input, " key "); input.dispatchEvent(new Event("input", { bubbles: true })); });
  await click(host, "Salvar chave");
  expect(save).toHaveBeenLastCalledWith("key");
  expect(host.querySelector('[role="alert"]')?.textContent).toContain("O Google recusou a chave");
  await click(host, "Salvar chave");
  expect(host.querySelector('[role="alert"]')).toBeNull();
  expect(input.value).toBe("");
  await click(host, "Remover chave");
  expect(save).toHaveBeenLastCalledWith("");
  unmount();
});
