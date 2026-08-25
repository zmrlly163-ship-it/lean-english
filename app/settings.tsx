import { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Volume2, RefreshCw, Info } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { storage, StorageKeys, getNumber, getBoolean } from '@/constants/storage';
import * as SpeechService from '@/services/tts/SpeechService';

export default function SettingsScreen() {
  const [rate, setRate] = useState(0.9);
  const [pitch, setPitch] = useState(1.0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    setRate(getNumber(StorageKeys.voiceRate, 0.9));
    setPitch(getNumber(StorageKeys.voicePitch, 1.0));
    setAutoPlay(getBoolean(StorageKeys.autoPlay, false));
  }, []);

  const updateRate = useCallback((value: number) => {
    setRate(value);
    storage.set(StorageKeys.voiceRate, value);
    SpeechService.updateVoiceConfig({ rate: value });
  }, []);

  const updatePitch = useCallback((value: number) => {
    setPitch(value);
    storage.set(StorageKeys.voicePitch, value);
    SpeechService.updateVoiceConfig({ pitch: value });
  }, []);

  const toggleAutoPlay = useCallback((value: boolean) => {
    setAutoPlay(value);
    storage.set(StorageKeys.autoPlay, value);
  }, []);

  const handleClearCache = useCallback(() => {
    Alert.alert(
      '清除缓存',
      '将清空今日推荐缓存,场景内容和笔记不受影响。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '清除',
          style: 'destructive',
          onPress: () => {
            storage.delete(StorageKeys.dailyPickDate);
            storage.delete(StorageKeys.dailyPickId);
            Alert.alert('已清除', '下次打开 App 将重新计算今日推荐');
          },
        },
      ],
    );
  }, []);

  const handlePreviewTTS = useCallback(async () => {
    await SpeechService.speak('Hello, this is your English speaking coach.');
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Section icon={<Volume2 color={theme.colors.primary} size={18} />} title="语音朗读">
          <Row label="语速" hint={`${rate.toFixed(1)}x`} />
          <Stepper value={rate} min={0.5} max={2.0} step={0.1} onChange={updateRate} />

          <Row label="音调" hint={`${pitch.toFixed(1)}x`} />
          <Stepper value={pitch} min={0.5} max={2.0} step={0.1} onChange={updatePitch} />

          <Pressable
            onPress={handlePreviewTTS}
            style={({ pressed }) => [styles.previewBtn, pressed && styles.pressed]}
          >
            <Text style={styles.previewText}>▶ 试听当前设置</Text>
          </Pressable>

          <View style={styles.divider} />

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>进入场景自动朗读</Text>
            <Switch
              value={autoPlay}
              onValueChange={toggleAutoPlay}
              trackColor={{ true: theme.colors.primary, false: '#D1D5DB' }}
            />
          </View>
        </Section>

        <Section icon={<RefreshCw color={theme.colors.accent} size={18} />} title="缓存">
          <Pressable
            onPress={handleClearCache}
            style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}
          >
            <Text style={styles.actionRowText}>清除今日推荐缓存</Text>
            <Text style={styles.actionRowHint}>重新计算每日推荐</Text>
          </Pressable>
        </Section>

        <Section icon={<Info color={theme.colors.textSecondary} size={18} />} title="关于">
          <View style={styles.aboutRow}>
            <Text style={styles.aboutKey}>应用版本</Text>
            <Text style={styles.aboutVal}>1.0.0</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutKey}>场景数量</Text>
            <Text style={styles.aboutVal}>5</Text>
          </View>
        </Section>

        <Text style={styles.footer}>Lean · 英语口语练习</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        {icon}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function Row({ label, hint }: { label: string; hint?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      {hint ? <Text style={styles.rowHint}>{hint}</Text> : null}
    </View>
  );
}

function Stepper({
  value, min, max, step, onChange,
}: { value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  const decrease = () => onChange(Math.max(min, +(value - step).toFixed(1)));
  const increase = () => onChange(Math.min(max, +(value + step).toFixed(1)));
  return (
    <View style={styles.stepper}>
      <Pressable onPress={decrease} style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}>
        <Text style={styles.stepBtnText}>−</Text>
      </Pressable>
      <View style={styles.stepperBar}>
        <View
          style={[
            styles.stepperFill,
            { width: `${((value - min) / (max - min)) * 100}%` },
          ]}
        />
      </View>
      <Pressable onPress={increase} style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}>
        <Text style={styles.stepBtnText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  scroll: { padding: 16, paddingBottom: 32 },
  section: { marginBottom: 18 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginLeft: 8,
  },
  sectionBody: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  rowLabel: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: '500',
  },
  rowHint: {
    fontSize: 13,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.primary,
    lineHeight: 20,
  },
  stepperBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 10,
    borderRadius: 2,
    overflow: 'hidden',
  },
  stepperFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
  },
  previewBtn: {
    backgroundColor: '#EFF6FF',
    paddingVertical: 10,
    borderRadius: theme.radius.sm,
    alignItems: 'center',
  },
  previewText: {
    color: theme.colors.primary,
    fontWeight: '600',
    fontSize: 13,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.border,
    marginVertical: 12,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabel: {
    fontSize: 14,
    color: theme.colors.text,
    flex: 1,
  },
  actionRow: {
    paddingVertical: 6,
  },
  actionRowText: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: '500',
  },
  actionRowHint: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  aboutKey: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  aboutVal: {
    fontSize: 13,
    color: theme.colors.text,
    fontWeight: '500',
  },
  footer: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    fontSize: 12,
    marginTop: 24,
  },
  pressed: { opacity: 0.85 },
});