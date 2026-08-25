/**
 * TTS 服务,Web 与 Native 共用同一套 API:
 * - Web: 使用浏览器 Web Speech API(speechSynthesis)
 * - Native: 使用 expo-speech
 */
import { isWeb } from '@/lib/platform';
import type { DialogueLine } from '@/types/scenario';

export interface VoiceConfig {
  rate: number;
  pitch: number;
  language: string;
  preferredVoice?: string;
}

export const DEFAULT_VOICE_CONFIG: VoiceConfig = {
  rate: 0.9,
  pitch: 1.0,
  language: 'en-US',
};

let currentConfig: VoiceConfig = { ...DEFAULT_VOICE_CONFIG };
let speaking = false;
let queuedLines: DialogueLine[] = [];
let queueIndex = 0;

export function updateVoiceConfig(cfg: Partial<VoiceConfig>): void {
  currentConfig = { ...currentConfig, ...cfg };
}

export function getVoiceConfig(): VoiceConfig {
  return { ...currentConfig };
}

export async function listAvailableVoices(): Promise<unknown[]> {
  if (!isWeb) {
    try {
      const Speech = await import('expo-speech');
      return await Speech.getAvailableVoicesAsync();
    } catch {
      return [];
    }
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices();
}

export async function warmup(): Promise<void> {
  await listAvailableVoices();
}

export function speak(text: string, options?: { language?: string }): Promise<void> {
  const language = options?.language ?? currentConfig.language;

  if (isWeb && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    return new Promise((resolve) => {
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = language;
        utter.rate = currentConfig.rate;
        utter.pitch = currentConfig.pitch;
        if (currentConfig.preferredVoice) {
          const voices = synth.getVoices();
          const match = voices.find((v) => v.name === currentConfig.preferredVoice);
          if (match) utter.voice = match;
        }
        utter.onend = () => { speaking = false; resolve(); };
        utter.onerror = () => { speaking = false; resolve(); };
        utter.onpause = () => { speaking = false; resolve(); };
        speaking = true;
        synth.speak(utter);
      } catch {
        speaking = false;
        resolve();
      }
    });
  }

  // Native 走 expo-speech
  return new Promise((resolve) => {
    (async () => {
      try {
        const Speech = await import('expo-speech');
        Speech.speak(text, {
          rate: currentConfig.rate,
          pitch: currentConfig.pitch,
          language,
          voice: currentConfig.preferredVoice,
          onDone: () => { speaking = false; resolve(); },
          onStopped: () => { speaking = false; resolve(); },
          onError: () => { speaking = false; resolve(); },
        });
        speaking = true;
      } catch {
        speaking = false;
        resolve();
      }
    })();
  });
}

export async function speakDialogue(dialogue: DialogueLine[]): Promise<void> {
  await stop();
  queuedLines = dialogue;
  queueIndex = 0;
  return playNextInQueue();
}

async function playNextInQueue(): Promise<void> {
  if (queueIndex >= queuedLines.length) {
    speaking = false;
    return;
  }
  const line = queuedLines[queueIndex++];
  const prefix = line.speaker === 'Narrator' ? '' : `${line.speaker}: `;
  await speak(prefix + line.en);
  if (queueIndex < queuedLines.length) {
    await new Promise((r) => setTimeout(r, 300));
    return playNextInQueue();
  }
}

export async function stop(): Promise<void> {
  queuedLines = [];
  queueIndex = 0;
  if (isWeb && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  } else {
    try {
      const Speech = await import('expo-speech');
      await Speech.stop();
    } catch { /* ignore */ }
  }
  speaking = false;
}

export function isSpeaking(): boolean {
  return speaking;
}