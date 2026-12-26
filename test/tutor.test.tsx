// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { LearnPage } from "../src/pages/LearnPage";
import { PracticePage } from "../src/pages/PracticePage";
import { StoriesPage } from "../src/pages/StoriesPage";
import languages from "../src-tauri/courses/languages.json";
import { MiniGame } from "../src/components/MiniGame";
import { lessonGame, playable, letters, verdicts } from "../src/lib/games";
import { TutorPage } from "../src/pages/TutorPage";
import { useAppStore } from "../src/store/useAppStore";
import { api } from "../src/lib/tauri";
import { LessonRunner } from "../src/components/LessonRunner";
import { InteractiveText } from "../src/components/InteractiveText";
import { buildCourseGlossary } from "../src/lib/wordGlossary";
import * as audio from "../src/lib/audio";
import type { BootstrapState, CompleteLessonResult, Course, Lesson } from "../src/lib/types";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const initial = useAppStore.getState();

afterEach(() => {
  useAppStore.setState(initial, true);
  vi.restoreAllMocks();
});

it("generates once and launches a cached lesson even without a key", async () => {
  const boot = {
    active_course: { id: "ai_es_from_pt", title_pt: "Espanhol" },
    profile: { ui_lang: "pt-BR" },
    tutor: { configured: true, completed: 0, level: "A1", review: [], lesson: null },
  } as BootstrapState;
  const lesson = { id: "ai_0", title_pt: "Nivelamento" };
  const prepared = { ...boot, tutor: { ...boot.tutor, configured: false, lesson } } as BootstrapState;
  const prepare = vi.spyOn(api, "prepareLesson").mockResolvedValue();
  vi.spyOn(api, "getBootstrapState").mockResolvedValue(prepared);
  useAppStore.setState({ boot });
  const host = document.createElement("div");
  const root = createRoot(host);
  try {
    act(() => root.render(<TutorPage />));
    await act(async () => host.querySelector<HTMLButtonElement>("section > button:last-child")!.click());
    expect(prepare).toHaveBeenCalledWith("ai_es_from_pt", "smart");
    expect(host.querySelector("section > button:last-child")!.textContent).toBe("Começar");
    act(() => host.querySelector<HTMLButtonElement>("section > button:last-child")!.click());
    expect(useAppStore.getState().activeLesson?.lesson).toEqual(lesson);
    expect(prepare).toHaveBeenCalledTimes(1);
  } finally {
    act(() => root.unmount());
  }
});

it("asks for the Google key before generating and explains generation errors", async () => {
  const boot = {
    active_course: { id: "ai_es_from_pt", title_pt: "Espanhol" }, profile: { ui_lang: "pt-BR" },
    tutor: { configured: false, completed: 0, review: [], lesson: null },
  } as unknown as BootstrapState;
  const prepare = vi.spyOn(api, "prepareLesson").mockRejectedValue("google_quota");
  useAppStore.setState({ boot, refresh: vi.fn(), showToast: vi.fn() });
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  try {
    act(() => root.render(<TutorPage />));
    const generate = () => host.querySelector<HTMLButtonElement>("section > button:last-child")!;
    expect(host.querySelector('input[type="password"]')).not.toBeNull();
    expect(generate().disabled).toBe(true);
    act(() => useAppStore.setState({ boot: { ...boot, tutor: { ...boot.tutor, configured: true } } }));
    expect(host.querySelector('input[type="password"]')).toBeNull();
    await act(async () => generate().click());
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(host.querySelector('[role="alert"]')?.textContent).toContain("O limite de uso do Gemini foi atingido");
  } finally {
    act(() => root.unmount());
    host.remove();
  }
});

it("uses the active language for the main path, practice and stories", async () => {
  const french = { ...languages.find(c => c.target_lang === "fr")!, units: [{
    id: "unit_1", number: 1, section: 1, title_pt: "Viagem", title_en: "Travel", cefr: "A2",
    theme_color: "#2563EB", chest_id: "unit_chest_1", guidebook: { key_phrases: [], tips: [] },
    lessons: [1,2,3,4].map(i => ({ id: `ai_${i}`, title_pt: `Etapa ${i}`, title_en: `Step ${i}`,
      exercises: [], vocab_items: [], xp_reward: 20, kind: i === 4 ? "checkpoint" : "planned", icon: "chat" })),
  }] };
  const boot = {
    active_course: french, courses: languages, profile: { ui_lang: "pt-BR", hearts: 5 },
    lesson_progress: [{ lesson_id: "ai_1", completed_count: 1 }], story_progress: [], claimed_chests: [],
    tutor: { configured: true, completed: 2, level: "A2", review: [], lesson: null, stories: [] },
  } as unknown as BootstrapState;
  const prepare = vi.spyOn(api, "prepareLesson").mockResolvedValue();
  vi.spyOn(api, "getAllVocab").mockResolvedValue([]);
  vi.spyOn(api, "getMistakes").mockResolvedValue([]);
  vi.spyOn(api, "getFsrsDueCards").mockResolvedValue([]);
  useAppStore.setState({ boot, refresh: vi.fn(), showToast: vi.fn() });
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  try {
    await act(async () => root.render(<LearnPage />));
    expect(host.textContent).not.toContain("Onde você quer usar este idioma?");
    expect(host.querySelector('[aria-current="step"]')?.getAttribute("aria-label")).toBe("Etapa 2");
    expect(host.querySelector('[aria-label="Etapa 3"]')?.getAttribute("aria-disabled")).toBe("true");
    expect(host.textContent).not.toContain("Memória");
    expect(host.textContent).not.toContain("Letras embaralhadas");
    expect(host.textContent).not.toContain("Verdadeiro ou falso");
    act(() => host.querySelector<HTMLButtonElement>('[aria-current="step"]')!.click());
    const start = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find(b => b.textContent?.includes("COMEÇAR"));
    await act(async () => start!.click());
    expect(prepare).toHaveBeenCalledWith(french.id, "smart");
    for (const [Page, label, mode] of [

      [PracticePage, "Foco em Escuta", "listening"],
      [PracticePage, "Foco em Fala", "speaking"],
      [PracticePage, "Revisão Geral", "review"],
      [StoriesPage, "Gerar história", "story"],
    ] as const) {
      await act(async () => root.render(<Page />));
      const button = [...host.querySelectorAll("button")].find(el => el.textContent?.includes(label));
      expect(button, label).toBeDefined();
      await act(async () => button!.click());
      expect(prepare).toHaveBeenLastCalledWith(french.id, mode);
    }
  } finally {
    act(() => root.unmount());
    host.remove();
  }
}, 30000);

const cards = [{ word: "soleil", translation: "sol" }, { word: "lune", translation: "lua" }];

it("uses the model-selected inline activity and preserves matching", () => {
  const pairs = cards.map(c => ({left: c.word, right: c.translation}));
  expect(lessonGame(pairs, "verdict")?.kind).toBe("verdict");
  expect(lessonGame(pairs)).toBeNull();
});

it("keeps shuffled letters and verdicts unambiguous", () => {
  expect(letters("a\u0301 b")).toEqual(["á", "b"]);
  expect(playable([...cards, {word: "autre", translation: "Sol"}], "memory")).toEqual(cards);
  expect(playable([{word: "人", translation: "pessoa"}], "letters")).toEqual([]);
  const questions = verdicts(cards);
  expect(questions.filter(c => c.correct)).toHaveLength(1);
  for (const q of questions) expect(q.shown === q.translation).toBe(q.correct);
});

it.each(["memory", "letters", "verdict"] as const)("plays %s, saves once and displays the result", async kind => {
  const boot = { active_course: { id: "ai_fr_from_pt" }, profile: {ui_lang: "pt-BR"} } as BootstrapState;
  const save = vi.fn();
  vi.spyOn(Math, "random").mockReturnValue(0.999);
  useAppStore.setState({ boot, refresh: vi.fn() });
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  try {
    act(() => root.render(<MiniGame session={{ kind, cards }} pt locked={false} onResult={save} />));
    const click = (label: string) => {
      const button = [...document.querySelectorAll<HTMLButtonElement>('fieldset button')]
        .findLast(el => !el.disabled && el.textContent === label);
      expect(button, label).toBeDefined();
      act(() => button!.click());
    };
    if (kind === "memory") {
      for (let i = 1; i <= 4; i++) {
        act(() => document.querySelector<HTMLButtonElement>(`[aria-label="Carta ${i}"]`)!.click());
      }
    } else {
      for (const [i, card] of cards.entries()) {
        if (kind === "letters") {
          for (const letter of card.word) click(letter);
          click("Verificar");
        } else click(i === 0 ? "Verdadeiro" : "Falso");
        if (i === 0) click("Continuar");
      }
    }
    const finish = [...document.querySelectorAll<HTMLButtonElement>('fieldset button')].find(b => b.textContent === "Concluir exercício");
    await act(async () => finish!.click());
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(true, "soleil · lune");
  } finally {
    act(() => root.unmount());
    host.remove();
  }
}, 30000);

it("starts at Pre-A1 without a goal or placement request", async () => {
  const boot = {
    active_course: { id: "ai_en_from_pt", title_pt: "Inglês" },
    profile: { ui_lang: "pt-BR" },
    tutor: { configured: true, completed: 0, review: [], lesson: null },
  } as BootstrapState;
  const begin = vi.spyOn(api, "startBeginner").mockResolvedValue();
  const prepare = vi.spyOn(api, "prepareLesson").mockResolvedValue();
  useAppStore.setState({ boot, refresh: vi.fn() });
  const host = document.createElement("div");
  const root = createRoot(host);
  try {
    act(() => root.render(<TutorPage />));
    expect(host.querySelector("textarea")).toBeNull();
    const button = [...host.querySelectorAll("button")].find(b => b.textContent === "Começar do zero");
    await act(async () => button!.click());
    expect(begin).toHaveBeenCalledWith("ai_en_from_pt");
    expect(prepare).not.toHaveBeenCalled();
  } finally {
    act(() => root.unmount());
  }
});

it("adapts the placement test, accepts not knowing and resumes at the saved question", async () => {
  const exercise = (i: number) => ({ id: `ai_0_${i}`, kind: "multiple_choice", prompt_pt: `Pergunta ${i}`, prompt_en: "",
    options: ["certa", "b", "c", "d"].map(text => ({ text })), accepted_answers: ["certa"], explanation_pt: "" });
  const lesson = { id: "ai_0", kind: "placement", title_pt: "Teste", vocab_items: [{ word: "hard", translation: "difícil" }],
    exercises: Array.from({ length: 18 }, (_, i) => exercise(i)), xp_reward: 20 } as unknown as Lesson;
  const boot = {
    active_course: { id: "ai_en_from_pt", tts_lang: "en", units: [] }, profile: { ui_lang: "pt-BR", hearts: 0 },
    tutor: { completed: 0, level: "A2", placement: { next: 7, answered: 3, limit: 12 } },
  } as unknown as BootstrapState;
  const answered = vi.spyOn(api, "answerPlacement")
    .mockResolvedValueOnce({ next: 4, answered: 4, limit: 12 })
    .mockResolvedValueOnce({ next: null, answered: 5, limit: 12 });
  const complete = vi.spyOn(api, "completeLesson").mockResolvedValue({ xp_awarded: 20 } as CompleteLessonResult);
  useAppStore.setState({ boot, refresh: vi.fn(), showToast: vi.fn() });
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  // Elements appear after the previous screen has animated out.
  const eventually = (check: () => void) => vi.waitFor(async () => {
    await act(async () => { await new Promise(done => setTimeout(done, 20)); });
    check();
  }, 5000);
  const shows = (text: string) => eventually(() => expect(host.textContent).toContain(text));
  const click = async (find: () => HTMLButtonElement | null | undefined) => {
    await eventually(() => expect(find()?.disabled).toBe(false));
    await act(async () => find()!.click());
  };
  const labelled = (label: string) => () => [...host.querySelectorAll("button")].find(b => b.textContent?.includes(label));
  const action = (name: string) => () => host.querySelector<HTMLButtonElement>(`[data-lesson-action="${name}"]`);
  try {
    await act(async () => root.render(<LessonRunner lesson={lesson} isLegendary={false} onClose={vi.fn()} />));
    await shows("Pergunta 7");
    await click(labelled("Não sei"));
    expect(answered).toHaveBeenLastCalledWith("ai_en_from_pt", 7, "unknown");
    await shows("Tudo bem não saber");
    await click(action("continue"));
    await shows("Pergunta 4");
    await click(labelled("certa"));
    await click(action("check"));
    expect(answered).toHaveBeenLastCalledWith("ai_en_from_pt", 4, "correct");
    await click(action("continue"));
    await shows("Seu nível");
    expect(complete.mock.calls[0][0]).toMatchObject({ lesson_id: "ai_0", vocab: [], mistakes: [] });
  } finally {
    act(() => root.unmount());
    host.remove();
  }
}, 30000);

it("speaks a word as soon as it is tapped, without an audio button", async () => {
  const speak = vi.spyOn(audio, "speakText").mockResolvedValue(undefined as never);
  const glossary = buildCourseGlossary({ units: [{ guidebook: { key_phrases: [] }, lessons: [{ exercises: [],
    vocab_items: [{ word: "window", translation: "janela", phonetic: "", example_sentence: "", example_translation: "" }] }] }] } as unknown as Course);
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  try {
    act(() => root.render(<InteractiveText text="window" lang="en" glossary={glossary} isPt />));
    const word = host.querySelector("button")!;
    act(() => word.click());
    expect(speak).toHaveBeenLastCalledWith("window", "en", { voiceId: undefined });
    const popover = document.querySelector('[role="dialog"]')!;
    expect(popover.textContent).toContain("janela");
    expect(popover.querySelector("button")).toBeNull();
    act(() => word.click());
    expect(speak).toHaveBeenCalledTimes(2);
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  } finally {
    act(() => root.unmount());
    host.remove();
  }
});
