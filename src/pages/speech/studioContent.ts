export type StudioTab = "models" | "playground" | "mic";
export type StudioLangCode = "en" | "es" | "fr" | "pt" | "ja";

export interface PlaygroundMetrics {
  neural: boolean;
  synthesisMs?: number;
  rtf?: number;
  cached?: boolean;
}

export const STUDIO_LANGS: { code: StudioLangCode; label: string }[] = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "pt", label: "Português" },
  { code: "ja", label: "日本語" },
];

const SUPPORTED_FLAG_CODES = new Set(["en", "en-gb", "es", "fr", "pt", "ja", "de", "it"]);

export function isSupportedFlagCode(code: string): boolean {
  const norm = code.trim().toLowerCase();
  const base = norm.split("-")[0];
  return SUPPORTED_FLAG_CODES.has(norm) || SUPPORTED_FLAG_CODES.has(base);
}

export const PLAYGROUND_SAMPLES: Record<StudioLangCode, string[]> = {
  en: [
    "Good morning! Supertonic three runs completely offline with natural human intonation.",
    "Could I have a flat white and a warm croissant, please?",
    "Practicing a few minutes every day turns vocabulary into effortless conversation.",
  ],
  es: [
    "¡Buenos días! Esta voz neuronal funciona completamente sin conexión en tu dispositivo.",
    "¿Me puedes traer un café con leche y una tostada, por favor?",
    "Practicar unos minutos al día hace una gran diferencia en tu pronunciación.",
  ],
  fr: [
    "Bonjour ! Cette voix neuronale fonctionne entièrement hors ligne avec une intonation naturelle.",
    "Je voudrais un café crème et un croissant chaud, s'il vous plaît.",
    "Chaque phrase prononcée à voix haute rend votre français plus fluide.",
  ],
  pt: [
    "Bom dia! Esta voz neural roda cem por cento offline com entonação natural.",
    "Você poderia me trazer um café coado e um pão de queijo quentinho?",
    "Praticar idiomas todos os dias transforma pequenas sessões em fluência real.",
  ],
  ja: [
    "おはようございます。このニューラル音声は完全にオフラインで自然に話します。",
    "すみません、ホットコーヒーを一つとクロワッサンをお願いします。",
    "毎日少しずつ声に出して練習すると、発音がどんどん良くなります。",
  ],
};

export const MIC_SAMPLES: Record<StudioLangCode, string[]> = {
  en: [
    "Good morning, how are you today?",
    "I would like a cup of coffee, please.",
    "Where is the nearest train station?",
  ],
  es: [
    "Buenos días, ¿cómo estás hoy?",
    "Quisiera una taza de café, por favor.",
    "¿Dónde está la estación de tren?",
  ],
  fr: [
    "Bonjour, comment allez-vous aujourd'hui ?",
    "Je voudrais une tasse de café, s'il vous plaît.",
    "Où se trouve la gare la plus proche ?",
  ],
  pt: [
    "Bom dia, como você está hoje?",
    "Eu gostaria de uma xícara de café, por favor.",
    "Onde fica a estação de trem mais próxima?",
  ],
  ja: [
    "おはようございます、お元気ですか？",
    "コーヒーを一杯お願いします。",
    "一番近い駅はどこですか？",
  ],
};

export const ALL_PLAYGROUND_SAMPLES = new Set(Object.values(PLAYGROUND_SAMPLES).flat());
export const ALL_MIC_SAMPLES = new Set(Object.values(MIC_SAMPLES).flat());

export const SPEED_PRESETS = [0.75, 1.0, 1.2] as const;
export const STEP_PRESETS = [4, 6, 8, 10] as const;
export const IDLE_LEVELS = Array.from({ length: 16 }, () => 0.14);
export const IDLE_BAR_BASE_HEIGHTS = [10, 14, 18, 13, 22, 26, 20, 30, 28, 22, 25, 18, 14, 19, 13, 10];

export function formatDuration(secs: number): string {
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

export function formatMb(bytes: number): string {
  return (bytes / 1048576).toFixed(bytes >= 104857600 ? 0 : 1);
}
