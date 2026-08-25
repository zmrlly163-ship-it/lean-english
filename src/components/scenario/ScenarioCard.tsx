import { View, Text, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { theme } from '@/constants/theme';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/types/scenario';
import type { Scenario } from '@/types/scenario';
import { ChevronRight } from 'lucide-react-native';

interface Props {
  scenario: Scenario;
}

export function ScenarioCard({ scenario }: Props) {
  const accent = CATEGORY_COLORS[scenario.category];

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => router.push(`/scenario/${scenario.id}`)}
    >
      <View style={[styles.cover, { backgroundColor: accent + '20' }]}>
        <Text style={styles.emoji}>{scenario.coverEmoji}</Text>
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {scenario.title}
          </Text>
          <ChevronRight color={theme.colors.textMuted} size={16} />
        </View>
        <Text style={styles.titleEn} numberOfLines={1}>
          {scenario.titleEn}
        </Text>
        <View style={styles.metaRow}>
          <View style={[styles.tag, { backgroundColor: accent + '15' }]}>
            <Text style={[styles.tagText, { color: accent }]}>
              {CATEGORY_LABELS[scenario.category]}
            </Text>
          </View>
          <Text style={styles.meta}>· {'★'.repeat(scenario.difficulty)}</Text>
          <Text style={styles.meta}>· {scenario.estimatedMinutes} 分钟</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    marginBottom: 12,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  pressed: {
    opacity: 0.85,
  },
  cover: {
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 36,
  },
  body: {
    flex: 1,
    padding: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
  },
  titleEn: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    flexWrap: 'wrap',
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  meta: {
    fontSize: 11,
    color: theme.colors.textMuted,
    marginLeft: 6,
  },
});