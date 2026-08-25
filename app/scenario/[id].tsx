import { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mic, Edit3, Play } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { getScenarioById } from '@/services/scenarios/loader';
import { markScenarioViewed } from '@/services/scenarios/dailyPick';
import { CATEGORY_COLORS, CATEGORY_LABELS, type Scenario } from '@/types/scenario';
import { DialogueList } from '@/components/scenario/DialogueList';
import { VocabularyCard } from '@/components/scenario/VocabularyCard';
import { SentencePatternCard } from '@/components/scenario/SentencePattern';
import { Button } from '@/components/common/Button';
import * as SpeechService from '@/services/tts/SpeechService';

type Tab = 'dialogue' | 'vocab' | 'patterns';

export default function ScenarioDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [tab, setTab] = useState<Tab>('dialogue');
  const [speakingLineId, setSpeakingLineId] = useState<string | null>(null);
  const [speakingVocab, setSpeakingVocab] = useState<string | null>(null);
  const [speakingPattern, setSpeakingPattern] = useState<number | null>(null);
  const [visibleTranslations, setVisibleTranslations] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!id) return;
    const s = getScenarioById(id);
    setScenario(s);
    if (s) markScenarioViewed(s.id);
    return () => {
      SpeechService.stop();
    };
  }, [id]);

  const toggleTranslation = useCallback((lineId: string) => {
    setVisibleTranslations((prev) => {
      const next = new Set(prev);
      if (next.has(lineId)) next.delete(lineId);
      else next.add(lineId);
      return next;
    });
  }, []);

  const handleSpeakLine = useCallback(async (line: { id: string; speaker: string; en: string }) => {
    if (speakingLineId === line.id) {
      await SpeechService.stop();
      setSpeakingLineId(null);
      return;
    }
    setSpeakingLineId(line.id);
    try {
      await SpeechService.speak(`${line.speaker}: ${line.en}`);
    } finally {
      setSpeakingLineId(null);
    }
  }, [speakingLineId]);

  const handleSpeakVocab = useCallback(async (word: string, index: number) => {
    if (speakingVocab === word) {
      await SpeechService.stop();
      setSpeakingVocab(null);
      return;
    }
    setSpeakingVocab(word);
    try {
      await SpeechService.speak(word);
    } finally {
      setSpeakingVocab(null);
    }
  }, [speakingVocab]);

  const handleSpeakPattern = useCallback(async (text: string, index: number) => {
    if (speakingPattern === index) {
      await SpeechService.stop();
      setSpeakingPattern(null);
      return;
    }
    setSpeakingPattern(index);
    try {
      await SpeechService.speak(text);
    } finally {
      setSpeakingPattern(null);
    }
  }, [speakingPattern]);

  const handlePlayAll = useCallback(async () => {
    if (!scenario) return;
    await SpeechService.speakDialogue(scenario.dialogue);
  }, [scenario]);

  if (!scenario) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loading}>加载中...</Text>
      </SafeAreaView>
    );
  }

  const accent = CATEGORY_COLORS[scenario.category];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: scenario.title }} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* 顶部 hero */}
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={[styles.cover, { backgroundColor: accent + '20' }]}>
              <Text style={styles.emoji}>{scenario.coverEmoji}</Text>
            </View>
            <View style={styles.heroMeta}>
              <View style={[styles.tag, { backgroundColor: accent + '15' }]}>
                <Text style={[styles.tagText, { color: accent }]}>
                  {CATEGORY_LABELS[scenario.category]}
                </Text>
              </View>
              <Text style={styles.heroTitle}>{scenario.title}</Text>
              <Text style={styles.heroTitleEn}>{scenario.titleEn}</Text>
              <Text style={styles.heroMeta2}>
                {'★'.repeat(scenario.difficulty)} · {scenario.estimatedMinutes} 分钟
              </Text>
            </View>
          </View>
          <Text style={styles.heroDesc}>{scenario.description}</Text>
          <Pressable
            style={({ pressed }) => [styles.playAllBtn, pressed && styles.pressed]}
            onPress={handlePlayAll}
          >
            <Play color="#FFFFFF" size={16} fill="#FFFFFF" />
            <Text style={styles.playAllText}>朗读整段对话</Text>
          </Pressable>
        </View>

        {/* Tab 切换 */}
        <View style={styles.tabBar}>
          <TabBtn label={`对话 ${scenario.dialogue.length}`} active={tab === 'dialogue'} onPress={() => setTab('dialogue')} />
          <TabBtn label={`词汇 ${scenario.vocabulary.length}`} active={tab === 'vocab'} onPress={() => setTab('vocab')} />
          <TabBtn label={`句式 ${scenario.patterns.length}`} active={tab === 'patterns'} onPress={() => setTab('patterns')} />
        </View>

        {/* 内容区 */}
        {tab === 'dialogue' ? (
          <View style={styles.section}>
            <DialogueList
              dialogue={scenario.dialogue}
              onSpeakLine={handleSpeakLine}
              speakingLineId={speakingLineId}
              visibleTranslations={visibleTranslations}
              onToggleTranslation={toggleTranslation}
            />
          </View>
        ) : null}

        {tab === 'vocab' ? (
          <View style={styles.section}>
            {scenario.vocabulary.map((v, i) => (
              <VocabularyCard
                key={`${v.word}-${i}`}
                vocab={v}
                onSpeak={() => handleSpeakVocab(v.word, i)}
                speaking={speakingVocab === v.word}
              />
            ))}
          </View>
        ) : null}

        {tab === 'patterns' ? (
          <View style={styles.section}>
            {scenario.patterns.map((p, i) => (
              <SentencePatternCard
                key={i}
                pattern={p}
                onSpeak={() => handleSpeakPattern(p.pattern, i)}
                speaking={speakingPattern === i}
              />
            ))}
          </View>
        ) : null}

        {/* 底部行动按钮 */}
        <View style={styles.footer}>
          <Button
            title="开始练习"
            onPress={() => router.push(`/practice/${scenario.id}`)}
            style={styles.actionBtn}
          />
          <Pressable
            style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
            onPress={() => router.push(`/notes/editor/new?scenarioId=${scenario.id}`)}
          >
            <Edit3 color={theme.colors.primary} size={18} />
            <Text style={styles.secondaryBtnText}>记笔记</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TabBtn({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tabBtn,
        active && styles.tabBtnActive,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.tabBtnText, active && styles.tabBtnTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  loading: { textAlign: 'center', marginTop: 40, color: theme.colors.textSecondary },
  scroll: { padding: 16, paddingBottom: 32 },
  hero: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: 14,
    marginBottom: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  cover: {
    width: 60,
    height: 60,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  emoji: { fontSize: 32 },
  heroMeta: { flex: 1 },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  tagText: { fontSize: 11, fontWeight: '600' },
  heroTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
  },
  heroTitleEn: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  heroMeta2: {
    fontSize: 11,
    color: theme.colors.textMuted,
    marginTop: 4,
  },
  heroDesc: {
    fontSize: 13,
    color: theme.colors.text,
    lineHeight: 20,
    marginTop: 10,
  },
  playAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  playAllText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
    marginLeft: 6,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    padding: 4,
    marginBottom: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabBtnActive: {
    backgroundColor: theme.colors.primary,
  },
  tabBtnText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  tabBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  section: {
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    marginTop: 16,
  },
  actionBtn: {
    flex: 1,
    marginRight: 10,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: theme.radius.md,
    backgroundColor: '#EFF6FF',
  },
  secondaryBtnText: {
    color: theme.colors.primary,
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 6,
  },
  pressed: { opacity: 0.85 },
});