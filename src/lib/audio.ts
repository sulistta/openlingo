import { useAppStore } from "../store/useAppStore";
import { api, isTauri } from "./tauri";

let activeAudioEl: HTMLAudioElement | null = null;
let activeBlobUrl: string | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeResolve: (() => void) | null = null;
let speakSeq = 0;

const MAX_RECORD_SECONDS = 60;

export interface SpeakOptions {
  slow?: boolean;
  voiceId?: number;
  modelId?: string;
  numSteps?: number;
  onEngineInfo?: (info: { neural: boolean; synthesisMs?: number; rtf?: number; cached?: boolean }) => void;
}

function reportAudioError(error: unknown) {
  const { boot, showToast } = useAppStore.getState();
  const isPt = boot?.profile.ui_lang !== "en";
  showToast(isPt ? `Falha ao reproduzir áudio: ${String(error)}` : `Audio playback failed: ${String(error)}`, "warn");
}

function base64ToBlobUrl(b64: string, mime = "audio/wav"): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mime });
  return URL.createObjectURL(blob);
}

export function stopSpeaking() {
  speakSeq += 1;
  if (activeAudioEl) {
    activeAudioEl.onended = null;
    activeAudioEl.onerror = null;
    activeAudioEl.pause();
    activeAudioEl.src = "";
    activeAudioEl = null;
  }
  if (activeBlobUrl) {
    URL.revokeObjectURL(activeBlobUrl);
    activeBlobUrl = null;
  }
  if (activeUtterance) {
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  const pendingResolve = activeResolve;
  activeResolve = null;
  pendingResolve?.();
}

export async function speakText(
  text: string,
  lang: string,
  opts: SpeakOptions = {}
): Promise<void> {
  stopSpeaking();
  const mySeq = speakSeq;
  const clean = text.trim();
  if (!clean) return;

  if (isTauri()) {
    try {
      const res = await api.synthesizeSpeech({
        text: clean,
        lang,
        modelId: opts.modelId,
        voiceId: opts.voiceId,
        speed: opts.slow ? 0.72 : undefined,
        numSteps: opts.numSteps,
      });
      if (mySeq !== speakSeq) return;
      opts.onEngineInfo?.({
        neural: true,
        synthesisMs: res.synthesis_ms,
        rtf: res.rtf,
        cached: res.cached,
      });
      if (mySeq !== speakSeq) return;
      const url = base64ToBlobUrl(res.wav_base64);
      if (mySeq !== speakSeq) {
        URL.revokeObjectURL(url);
        return;
      }
      const audio = new Audio(url);
      activeAudioEl = audio;
      activeBlobUrl = url;
      await new Promise<void>((resolve, reject) => {
        let settled = false;
        const fail = (error: unknown) => {
          if (settled) return;
          reject(error);
          cleanup();
        };
        const timeout = window.setTimeout(() => {
          audio.pause();
          fail("Audio playback timed out");
        }, Math.max(10_000, res.duration_ms + 8000));
        const cleanup = () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timeout);
          audio.onended = null;
          audio.onerror = null;
          if (activeBlobUrl === url) {
            URL.revokeObjectURL(url);
            activeBlobUrl = null;
          }
          if (activeAudioEl === audio) {
            activeAudioEl = null;
          }
          if (activeResolve === cleanup) {
            activeResolve = null;
          }
          resolve();
        };
        if (mySeq !== speakSeq) {
          cleanup();
          return;
        }
        activeResolve = cleanup;
        audio.onended = cleanup;
        audio.onerror = () => fail(audio.error?.message || "Audio playback failed");
        audio.play().catch(fail);
      });
      return;
    } catch (error) {
      if (mySeq !== speakSeq) return;
      if (!String(error).includes("MODEL_NOT_INSTALLED:")) {
        reportAudioError(error);
        return;
      }
    }
  }

  if (mySeq !== speakSeq) return;
  opts.onEngineInfo?.({ neural: false });
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    await new Promise<void>((resolve) => {
      if (mySeq !== speakSeq) {
        resolve();
        return;
      }
      const utter = new SpeechSynthesisUtterance(clean);
      const localeMap: Record<string, string> = {
        en: "en-US",
        es: "es-ES",
        fr: "fr-FR",
        ja: "ja-JP",
        pt: "pt-BR",
        it: "it-IT",
        de: "de-DE",
      };
      utter.lang = localeMap[lang] ?? lang;
      utter.rate = opts.slow ? 0.68 : 0.96;
      const voices = window.speechSynthesis.getVoices();
      const match = voices.find((v) =>
        v.lang.toLowerCase().startsWith(lang.toLowerCase())
      );
      if (match) utter.voice = match;

      let settled = false;
      let startTimer = 0;
      let endTimer = 0;
      const cleanup = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(startTimer);
        window.clearTimeout(endTimer);
        utter.onstart = null;
        utter.onend = null;
        utter.onerror = null;
        if (activeUtterance === utter) {
          activeUtterance = null;
        }
        if (activeResolve === cleanup) {
          activeResolve = null;
        }
        resolve();
      };

      activeUtterance = utter;
      activeResolve = cleanup;
      utter.onend = cleanup;
      const fail = (error: string) => {
        cleanup();
        if (mySeq === speakSeq) reportAudioError(error);
      };
      utter.onerror = (event) => fail(event.error);
      // Give the previous cancel() time to settle before starting a new utterance.
      startTimer = window.setTimeout(() => {
        if (mySeq !== speakSeq) return cleanup();
        endTimer = window.setTimeout(() => {
          fail("System speech timed out");
          window.speechSynthesis.cancel();
        }, 5000);
        utter.onstart = () => {
          window.clearTimeout(endTimer);
          endTimer = window.setTimeout(() => {
            fail("System speech timed out");
            window.speechSynthesis.cancel();
          }, Math.min(120_000, Math.max(10000, clean.length * 180)));
        };
        try {
          window.speechSynthesis.speak(utter);
        } catch (error) {
          fail(String(error));
        }
      }, 0);
    });
  } else {
    reportAudioError("System speech synthesis is unavailable");
  }
}

const nativeCapture: { owner: MicRecorder | null } = { owner: null };
let nativeQueue = Promise.resolve();

function withNativeRecorder<T>(operation: () => Promise<T>): Promise<T> {
  const result = nativeQueue.then(operation);
  nativeQueue = result.then(() => {}, () => {});
  return result;
}

export class MicRecorder {
  private stream: MediaStream | null = null;
  private ctx: AudioContext | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private zeroGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private chunks: Float32Array[] = [];
  private recordedSamples = 0;
  private sampleRate = 16000;
  private rafId: number | null = null;
  private unlistenLevel: (() => void) | null = null;
  private captureGen = 0;

  private cleanupWebAudio() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.processor) {
      this.processor.onaudioprocess = null;
      this.processor.disconnect();
    }
    this.zeroGain?.disconnect();
    this.analyser?.disconnect();
    this.source?.disconnect();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.ctx?.close().catch(() => {});
    this.processor = null;
    this.zeroGain = null;
    this.analyser = null;
    this.source = null;
    this.stream = null;
    this.ctx = null;
  }

  async start(onLevel?: (levels: number[]) => void): Promise<void> {
    const myGen = ++this.captureGen;
    this.cleanupWebAudio();
    if (this.unlistenLevel) {
      this.unlistenLevel();
      this.unlistenLevel = null;
    }

    this.chunks = [];
    this.recordedSamples = 0;

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("getUserMedia unavailable");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      if (this.captureGen !== myGen) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.stream = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      this.ctx = ctx;
      if (ctx.state === "suspended") await ctx.resume();
      if (this.captureGen !== myGen) return;
      this.sampleRate = this.ctx.sampleRate;
      const maxSamples = Math.max(1, Math.floor(this.sampleRate * MAX_RECORD_SECONDS));

      this.source = this.ctx.createMediaStreamSource(this.stream);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;

      this.processor = this.ctx.createScriptProcessor(4096, 1, 1);
      this.processor.onaudioprocess = (ev) => {
        if (this.recordedSamples >= maxSamples) return;
        const input = ev.inputBuffer.getChannelData(0);
        const remaining = maxSamples - this.recordedSamples;
        const chunk =
          input.length <= remaining
            ? new Float32Array(input)
            : new Float32Array(input.subarray(0, remaining));
        this.chunks.push(chunk);
        this.recordedSamples += chunk.length;
        if (this.recordedSamples >= maxSamples) this.cleanupWebAudio();
      };

      this.zeroGain = this.ctx.createGain();
      this.zeroGain.gain.value = 0;

      this.source.connect(this.analyser);
      this.analyser.connect(this.processor);
      this.processor.connect(this.zeroGain);
      this.zeroGain.connect(this.ctx.destination);

      if (onLevel && this.analyser) {
        const data = new Uint8Array(this.analyser.frequencyBinCount);
        const tick = () => {
          if (!this.analyser || this.captureGen !== myGen) return;
          this.analyser.getByteFrequencyData(data);
          const bars = Array.from({ length: 16 }, (_, i) => {
            const v = data[i % data.length] ?? 0;
            return Math.max(0.08, v / 255);
          });
          onLevel(bars);
          this.rafId = requestAnimationFrame(tick);
        };
        tick();
      }
    } catch (webErr) {
      this.cleanupWebAudio();
      if (this.captureGen !== myGen) {
        return;
      }
      if (!isTauri()) {
        throw webErr;
      }

      await withNativeRecorder(async () => {
        if (this.captureGen !== myGen) return;
        if (nativeCapture.owner) throw new Error("A microphone recording is already active");
        const unlisten = onLevel ? await api.onMicLevel((levels) => {
          if (this.captureGen === myGen) onLevel(levels);
        }) : null;
        try {
          if (this.captureGen !== myGen) return;
          await api.startNativeRecording();
          if (this.captureGen !== myGen) {
            await api.stopNativeRecording(true);
            return;
          }
          this.unlistenLevel = unlisten;
          nativeCapture.owner = this;
        } finally {
          if (nativeCapture.owner !== this) unlisten?.();
        }
      });
    }
  }

  async stop(discard = false): Promise<{ samples: number[]; sampleRate: number }> {
    this.captureGen += 1;
    this.cleanupWebAudio();
    this.unlistenLevel?.();
    this.unlistenLevel = null;
    if (isTauri()) {
      const native = await withNativeRecorder(async () => {
        if (nativeCapture.owner !== this) return null;
        try {
          return await api.stopNativeRecording(discard);
        } finally {
          nativeCapture.owner = null;
        }
      });
      if (native) return { samples: native.samples, sampleRate: native.sample_rate };
    }

    if (discard) {
      this.chunks = [];
      this.recordedSamples = 0;
      return { samples: [], sampleRate: 16000 };
    }
    const sr = this.sampleRate;
    this.cleanupWebAudio();

    const totalLen = this.chunks.reduce((acc, c) => acc + c.length, 0);
    const merged = new Float32Array(totalLen);
    let offset = 0;
    for (const c of this.chunks) {
      merged.set(c, offset);
      offset += c.length;
    }
    this.chunks = [];
    this.recordedSamples = 0;
    if (sr === 16000 || merged.length === 0) {
      return { samples: Array.from(merged), sampleRate: sr };
    }
    const resampler = new OfflineAudioContext(1, Math.max(1, Math.floor(merged.length * 16000 / sr)), 16000);
    const buffer = resampler.createBuffer(1, merged.length, sr);
    buffer.copyToChannel(merged, 0);
    const source = resampler.createBufferSource();
    source.buffer = buffer;
    source.connect(resampler.destination);
    source.start();
    const result = await resampler.startRendering();
    return { samples: Array.from(result.getChannelData(0)), sampleRate: 16000 };
  }
}
