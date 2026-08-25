import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useEffect } from 'react';
import * as SpeechService from '@/services/tts/SpeechService';
import { storage, StorageKeys, getNumber } from '@/constants/storage';

export default function RootLayout() {
  useEffect(() => {
    // 从 MMKV 恢复 TTS 偏好
    SpeechService.updateVoiceConfig({
      rate: getNumber(StorageKeys.voiceRate, 0.9),
      pitch: getNumber(StorageKeys.voicePitch, 1.0),
    });
    const voice = storage.getString(StorageKeys.voiceName);
    if (voice) {
      SpeechService.updateVoiceConfig({ preferredVoice: voice });
    }
    SpeechService.warmup();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: '#FFFFFF' },
            headerTintColor: '#1F2937',
            headerTitleStyle: { fontWeight: '600' },
            contentStyle: { backgroundColor: '#F9FAFB' },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="scenario/[id]" options={{ title: '场景详情' }} />
          <Stack.Screen name="settings" options={{ title: '设置' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}