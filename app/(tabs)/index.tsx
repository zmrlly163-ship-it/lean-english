import { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles, BookOpen, StickyNote, BarChart2, Volume2, Square } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { getDailyPickId, markScenarioViewed } from '@/services/scenarios/dailyPick';
import { getScenarioById } from '@/services/scenarios/loader';
import { CATEGORY_LABELS, CATEGORY_COLORS, type Scenario } from '@/types/scenario';
import { Button } from '@/components/common/Button';
import { useTTS } from '@/hooks/useTTS';
import { storage, StorageKeys, getBoolean } from '@/constants/storage';
import * as SpeechService from '@/services/tts/SpeechService';

export default function HomeScreen() {
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [autoPlayEnabled, setAutoPlayEnabled] = useState(false);
  const { speaking, stop } = useTTS();

  const refreshDaily = useCallback(() => {
    const id = getDailyPickId();
    const s = getScenarioById(id);
    setScenario(s);
    markScenarioViewed(id);
  }, []);

  useEffect(() => {
    refreshDaily();
    setAutoPlayEnabled(getBoolean(StorageKeys.autoPlay, false));
  }, [refreshDaily]);

  // 自动朗读
  useEffect(() => {
    if (!scenario || !autoPlayEnabled) return;
    SpeechService.speak(scenario.description);
  }, [scenario, autoPlayEnabled]);

  const handlePlay = useCallback(async () => {
    if (!scenario) return;
    if (speaking) {
      await stop();
    } else {
      await SpeechService.speak(scenario.description);
    }
  }, [scenario, speaking, stop]);

  if (!scenario) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <Text style={styles.loading}>加载中...</Text>
      </SafeAreaView>
    );
  }

  const accent = CATEGORY_COLORS[scenario.category];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.greeting}>今日推荐</Text>
          <Text style={styles.date}>{new Date().toLocaleDateString('zh-CN', {
            month: 'long', day: 'numeric', weekday: 'long',
          })}</Text>
        </View>

        {/* 今日场景卡片 */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={[styles.coverLarge, { backgroundColor: accent + '20' }]}>
              <Text style={styles.heroEmoji}>{scenario.coverEmoji}</Text>
            </View>
            <View style={styles.heroMeta}>
              <View style={[styles.tag, { backgroundColor: accent + '15' }]}>
                <Text style={[styles.tagText, { color: accent }]}>
                  {CATEGORY_LABELS[scenario.category]}
                </Text>
              </View>
              <Text style={styles.heroTitle}>{scenario.title}</Text>
              <Text style={styles.heroTitleEn}>{scenario.titleEn}</Text>
              <Text style={styles.heroDuration}>
                {'★'.repeat(scenario.difficulty)} · 约 {scenario.estimatedMinutes} 分钟
              </Text>
            </View>
          </View>

          <Text style={styles.heroDesc}>{scenario.description}</Text>

          <View style={styles.heroActions}>
            <Pressable
              onPress={handlePlay}
              style={({ pressed }) => [styles.playBtn, pressed && styles.pressed]}
            >
              {speaking ? (
                <Square color="#FFFFFF" size={18} fill="#FFFFFF" />
              ) : (
                <Volume2 color="#FFFFFF" size={18} />
              )}
              <Text style={styles.playBtnText}>
                {speaking ? '停止朗读' : '朗读简介'}
              </Text>
            </Pressable>
            <Button
              title="开始学习"
              onPress={() => router.push(`/scenario/${scenario.id}`)}
              style={styles.startBtn}
            />
          </View>
        </View>

        {/* 数据小卡片 */}
        <View style={styles.statsRow}>
          <StatPill emoji="📚" label="场景" value={String(5)} />
          <StatPill emoji="📝" label="笔记" value="0" />
          <StatPill emoji="🎯" label="练习" value="0" />
        </View>

        {/* 快捷入口 */}
        <Text style={styles.sectionTitle}>快速入口</Text>
        <View style={styles.entryGrid}>
          <EntryTile
            icon={<BookOpen color={theme.colors.primary} size={22} />}
            label="场景库"
            onPress={() => router.push('/library')}
          />
          <EntryTile
            icon={<StickyNote color={theme.colors.accent} size={22} />}
            label="我的笔记"
            onPress={() => router.push('/notes')}
          />
          <EntryTile
            icon={<BarChart2 color={theme.colors.success} size={22} />}
            label="学习进度"
            onPress={() => router.push('/progress')}
          />
          <EntryTile
            icon={<Sparkles color="#A855F7" size={22} />}
            label="设置"
            onPress={() => router.push('/settings')}
          />
        </View>

        <Text style={styles.footerTip}>
          坚持每天学习 10 分钟,口语会有明显进步 ✨
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatPill({ emoji, label, value }: { emoji: string; label: string; value: string }) {
  return (
    <View style={styles.statPill}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function EntryTile({
  icon, label, onPress,
}: { icon: React.ReactNode; label: string; onPress: () => void }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.entryTile, pressed && styles.pressed]}
      onPress={onPress}
    >
      {icon}
      <Text style={styles.entryLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  loading: { textAlign: 'center', marginTop: 40, color: theme.colors.textSecondary },
  scroll: { padding: 16, paddingBottom: 32 },
  header: {
    marginBottom: 16,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
  },
  date: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  heroCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    padding: 16,
    marginBottom: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  coverLarge: {
    width: 72,
    height: 72,
    borderRadius: theme.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  heroEmoji: { fontSize: 36 },
  heroMeta: { flex: 1 },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  tagText: { fontSize: 11, fontWeight: '600' },
  heroTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
  },
  heroTitleEn: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  heroDuration: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 6,
  },
  heroDesc: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 22,
    marginTop: 14,
  },
  heroActions: {
    flexDirection: 'row',
    marginTop: 16,
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    marginRight: 10,
  },
  playBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 6,
  },
  startBtn: {
    flex: 1,
  },
  pressed: { opacity: 0.85 },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statPill: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  statEmoji: { fontSize: 18, marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: '700', color: theme.colors.text },
  statLabel: { fontSize: 11, color: theme.colors.textSecondary, marginTop: 2 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 10,
    marginTop: 4,
  },
  entryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  entryTile: {
    width: '48%',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    paddingVertical: 18,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  entryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginLeft: 10,
  },
  footerTip: {
    textAlign: 'center',
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 16,
  },
});