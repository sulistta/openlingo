import { useEffect, useRef, useState } from "react";
import { MicRecorder } from "../../lib/audio";
import { sfx } from "../../lib/sfx";
import { googleErrorMessage } from "../../lib/googleErrors";
import { api, isTauri } from "../../lib/tauri";
import type { PronunciationEvalResponse } from "../../lib/types";
import { IDLE_LEVELS, type StudioLangCode } from "./studioContent";

export function useMicLab(micLang: StudioLangCode, micPhrase: string, isPt: boolean) {
  const [recording, setRecording] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [recordSecs, setRecordSecs] = useState(0);
  const [levels, setLevels] = useState<number[]>(IDLE_LEVELS);
  const [evalRes, setEvalRes] = useState<PronunciationEvalResponse | null>(null);
  const [micErr, setMicErr] = useState<string | null>(null);
  const recRef = useRef<MicRecorder | null>(null);
  const micSession = useRef(0);
  const evaluatingRef = useRef(false);

  // Recording elapsed timer
  useEffect(() => {
    if (!recording) {
      setRecordSecs(0);
      return;
    }
    const startedAt = Date.now();
    setRecordSecs(0);
    const intervalId = window.setInterval(() => {
      setRecordSecs(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);
    return () => window.clearInterval(intervalId);
  }, [recording]);

  useEffect(() => () => {
    micSession.current += 1;
    const rec = recRef.current;
    recRef.current = null;
    void rec?.stop(true).catch(() => {});
  }, []);

  function cancelMicLab() {
    micSession.current += 1;
    evaluatingRef.current = false;
    setEvaluating(false);
    const rec = recRef.current;
    recRef.current = null;
    setRecording(false);
    setLevels(IDLE_LEVELS);
    void rec?.stop(true).catch(() => {});
  }

  async function startMicLab(stopAllAudio: () => void) {
    if (evaluatingRef.current || recRef.current || !micPhrase.trim()) return;
    stopAllAudio();
    setMicErr(null);
    setEvalRes(null);
    const rec = new MicRecorder();
    recRef.current = rec;
    try {
      sfx.micStart();
      setRecording(true);
      await rec.start((levels) => {
        if (recRef.current === rec) setLevels(levels);
      });
    } catch (error) {
      if (recRef.current !== rec) return;
      recRef.current = null;
      setRecording(false);
      setLevels(IDLE_LEVELS);
      setMicErr(String(error));
    }
  }

  async function stopMicLab() {
    const rec = recRef.current;
    if (!rec || evaluatingRef.current) return;
    recRef.current = null;
    const session = ++micSession.current;
    evaluatingRef.current = true;
    sfx.micStop();
    setRecording(false);
    setLevels(IDLE_LEVELS);
    setEvaluating(true);
    const expectedText = micPhrase.trim();
    try {
      const { samples, sampleRate } = await rec.stop(!expectedText);
      if (micSession.current !== session || !expectedText) return;
      if (!isTauri()) {
        setMicErr(
          isPt
            ? "Abra o aplicativo OpenLingo para avaliar sua fala."
            : "Open the OpenLingo app to score your speech."
        );
        return;
      }
      const res = await api.evaluatePronunciation({ pcmSamples: samples, sampleRate, expectedText, lang: micLang });
      if (micSession.current !== session) return;
      setEvalRes(res);
      if (res.feedback.passed || res.feedback.accuracy >= 80) sfx.correct(2);
    } catch (error) {
      if (micSession.current === session) setMicErr(googleErrorMessage(error, isPt));
    } finally {
      if (micSession.current === session) {
        evaluatingRef.current = false;
        setEvaluating(false);
      }
    }
  }

  return {
    recording, evaluating, recordSecs, levels, evalRes, micErr, setEvalRes, setMicErr,
    startMicLab, stopMicLab, cancelMicLab,
  };
}
