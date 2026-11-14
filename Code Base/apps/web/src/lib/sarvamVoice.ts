/**
 * AcuMed Platform - Sarvam AI Neural Voice & Audio Engine
 * File: apps/web/src/lib/sarvamVoice.ts
 *
 * Replaces browser-based robotic SpeechSynthesis with Sarvam AI's Bulbul (bulbul:v1)
 * neural voice model for high-naturalness Indic voice forecasting and playback:
 * - Hospital Queue & Token PA announcements (Odia / Indian English)
 * - Patient Vernacular Complaint Playback in Doctor Cockpit & Nurse Queue
 * - Real-time Clinical Alert audio broadcasts
 * - In-memory audio caching for instantaneous zero-latency playback
 */

import { apiSynthesizeSpeech } from './apiClient';

interface VoicePlayOptions {
  language?: string; // 'or' (Odia), 'hi' (Hindi), 'en' (English)
  speaker?: 'meera' | 'pavithra' | 'maitreyi' | 'arvind' | 'amartya';
  onStart?: () => void;
  onEnd?: () => void;
}

// In-memory cache for synthesized audio base64 streams (key: `${lang}:${speaker}:${text}`)
const audioStreamCache = new Map<string, string>();

let currentActiveAudio: HTMLAudioElement | null = null;
let currentStopCallback: (() => void) | null = null;

/**
 * Halts any active Sarvam voice playback or background audio immediately.
 */
export function stopSarvamVoice() {
  if (currentActiveAudio) {
    try {
      currentActiveAudio.pause();
      currentActiveAudio.currentTime = 0;
    } catch {
      // ignore
    }
    currentActiveAudio = null;
  }

  if (currentStopCallback) {
    try {
      currentStopCallback();
    } catch {
      // ignore
    }
    currentStopCallback = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

/**
 * Synthesizes text into natural Indic speech using Sarvam AI Bulbul (bulbul:v1)
 * and streams it via HTML5 Audio element.
 */
export async function synthesizeAndPlaySarvamVoice(
  text: string,
  options: VoicePlayOptions = {}
): Promise<() => void> {
  const {
    language = 'or',
    speaker = 'meera',
    onStart,
    onEnd,
  } = options;

  const cleanText = (text || '').trim();
  if (!cleanText) {
    onEnd?.();
    return () => {};
  }

  // Silence any prior audio
  stopSarvamVoice();

  const cacheKey = `${language}:${speaker}:${cleanText}`;

  // 1. Play from local cache if previously synthesized
  const cachedBase64 = audioStreamCache.get(cacheKey);
  if (cachedBase64) {
    return playBase64WavAudio(cachedBase64, onStart, onEnd);
  }

  // 2. Request neural voice synthesis from FastAPI backend (Sarvam AI Bulbul)
  try {
    const res = await apiSynthesizeSpeech(cleanText, language, speaker);
    if (res.data && res.data.audio_base64) {
      audioStreamCache.set(cacheKey, res.data.audio_base64);
      return playBase64WavAudio(res.data.audio_base64, onStart, onEnd);
    }
  } catch (err) {
    console.warn('[SarvamVoice] Cloud TTS call failed, engaging audio fallback:', err);
  }

  // 3. Fallback: High-fidelity Web Audio API Hospital PA Chime
  return playHarmonicHospitalChime(onStart, onEnd);
}

/**
 * Broadcasts hospital queue token announcement over the PA system using Sarvam AI.
 * Example: "Token number 101, please proceed to Chamber 3 (Dr. Jena)"
 */
export async function broadcastQueueTokenAnnouncement(
  tokenNumber: number | string,
  chamberName: string,
  mode: 'bilingual' | 'odia' | 'english' = 'english'
): Promise<() => void> {
  let announcementText = '';
  let lang = 'en';

  if (mode === 'odia') {
    announcementText = `ଟୋକନ୍ ନମ୍ବର ${tokenNumber}, ଦୟାକରି ${chamberName} କୁ ଯାଆନ୍ତୁ।`;
    lang = 'or';
  } else if (mode === 'bilingual') {
    announcementText = `Token number ${tokenNumber}, please proceed to ${chamberName}. ଟୋକନ୍ ନମ୍ବର ${tokenNumber}, ଦୟାକରି ${chamberName} କୁ ଯାଆନ୍ତୁ।`;
    lang = 'or';
  } else {
    announcementText = `Token number ${tokenNumber}, please proceed to ${chamberName}.`;
    lang = 'en';
  }

  return synthesizeAndPlaySarvamVoice(announcementText, {
    language: lang,
    speaker: 'meera',
  });
}

/**
 * Plays patient vernacular speech recording in Doctor Cockpit & Nurse Queue.
 */
export async function playPatientVernacularVoice(
  odiaQuote: string,
  onStart?: () => void,
  onEnd?: () => void
): Promise<() => void> {
  return synthesizeAndPlaySarvamVoice(odiaQuote, {
    language: 'or',
    speaker: 'meera',
    onStart,
    onEnd,
  });
}

/**
 * Helper to play base64 WAV stream via HTML5 Audio
 */
function playBase64WavAudio(
  base64Audio: string,
  onStart?: () => void,
  onEnd?: () => void
): () => void {
  try {
    const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
    currentActiveAudio = audio;

    let isFinished = false;
    const finalize = () => {
      if (!isFinished) {
        isFinished = true;
        currentActiveAudio = null;
        currentStopCallback = null;
        onEnd?.();
      }
    };

    audio.onplay = () => onStart?.();
    audio.onended = finalize;
    audio.onerror = () => {
      // Fallback to hospital chime if audio decoding fails
      playHarmonicHospitalChime(onStart, onEnd);
    };

    const stopFn = () => {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // ignore
      }
      finalize();
    };

    currentStopCallback = stopFn;
    audio.play().catch(() => {
      finalize();
    });

    return stopFn;
  } catch {
    return playHarmonicHospitalChime(onStart, onEnd);
  }
}

/**
 * Professional dual-frequency hospital paging chime (Web Audio API).
 * Replaces harsh robotic speech when running disconnected.
 */
function playHarmonicHospitalChime(
  onStart?: () => void,
  onEnd?: () => void
): () => void {
  if (typeof window === 'undefined') {
    onEnd?.();
    return () => {};
  }

  onStart?.();

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) {
      const timeout = setTimeout(() => onEnd?.(), 1500);
      return () => clearTimeout(timeout);
    }

    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // Harmonic hospital chime notes: F5 (698.46 Hz) -> A5 (880 Hz)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(698.46, now);
    osc1.frequency.exponentialRampToValueAtTime(880.0, now + 0.35);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1046.5, now); // High C6 overtone
    osc2.frequency.exponentialRampToValueAtTime(1318.51, now + 0.35);

    gainNode.gain.setValueAtTime(0.2, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.2);
    osc2.stop(now + 1.2);

    const timeout = setTimeout(() => {
      try {
        ctx.close();
      } catch {
        // ignore
      }
      onEnd?.();
    }, 1300);

    return () => {
      clearTimeout(timeout);
      try {
        ctx.close();
      } catch {
        // ignore
      }
      onEnd?.();
    };
  } catch {
    const timeout = setTimeout(() => onEnd?.(), 1000);
    return () => clearTimeout(timeout);
  }
}
