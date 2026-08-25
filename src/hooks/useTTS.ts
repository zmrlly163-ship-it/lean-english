import { useEffect, useState, useCallback } from 'react';
import * as SpeechService from '@/services/tts/SpeechService';

export function useTTS() {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      SpeechService.stop();
    };
  }, []);

  const speak = useCallback(async (text: string) => {
    setSpeaking(true);
    try {
      await SpeechService.speak(text);
    } finally {
      setSpeaking(false);
    }
  }, []);

  const speakDialogue = useCallback(async (
    dialogue: Parameters<typeof SpeechService.speakDialogue>[0],
  ) => {
    setSpeaking(true);
    try {
      await SpeechService.speakDialogue(dialogue);
    } finally {
      setSpeaking(false);
    }
  }, []);

  const stop = useCallback(async () => {
    await SpeechService.stop();
    setSpeaking(false);
  }, []);

  return { speaking, speak, speakDialogue, stop };
}