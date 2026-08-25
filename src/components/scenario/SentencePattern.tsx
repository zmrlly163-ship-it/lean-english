import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useState } from 'react';
import { theme } from '@/constants/theme';
import { TTSButton } from './TTSButton';
import type { SentencePattern } from '@/types/scenario';

interface Props {
  pattern: SentencePattern;
  onSpeak: () => void;
  speaking: boolean;
}

export function SentencePatternCard({ pattern, onSpeak, speaking }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>万能句式</Text>
        <TTSButton onPress={onSpeak} speaking={speaking} size="sm" />
      </View>
      <Text style={styles.pattern}>{pattern.pattern}</Text>
      <Text style={styles.meaning}>{pattern.meaning}</Text>

      <Pressable onPress={() => setExpanded((v) => !v)} style={styles.toggleRow}>
        <Text style={styles.toggle}>{expanded ? '收起详情 ▴' : '查看详情 ▾'}</Text>
      </Pressable>

      {expanded ? (
        <View style={styles.details}>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>使用场景</Text>
            <Text style={styles.sectionText}>{pattern.usage}</Text>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>例句</Text>
            <Text style={styles.exampleEn}>{pattern.example}</Text>
            <Text style={styles.exampleZh}>{pattern.exampleZh}</Text>
          </View>
          {pattern.variations && pattern.variations.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>常见变体</Text>
              {pattern.variations.map((v, i) => (
                <Text key={i} style={styles.variation}>• {v}</Text>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFBEB',
    borderRadius: theme.radius.md,
    padding: 14,
    marginBottom: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#FCD34D',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 11,
    color: '#92400E',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  pattern: {
    fontSize: 16,
    fontWeight: '600',
    color: '#78350F',
    lineHeight: 22,
  },
  meaning: {
    fontSize: 13,
    color: '#92400E',
    marginTop: 4,
  },
  toggleRow: {
    marginTop: 10,
    alignItems: 'flex-start',
  },
  toggle: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: '500',
  },
  details: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#FDE68A',
  },
  section: {
    marginBottom: 10,
  },
  sectionLabel: {
    fontSize: 11,
    color: '#92400E',
    fontWeight: '600',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  sectionText: {
    fontSize: 13,
    color: '#78350F',
    lineHeight: 19,
  },
  exampleEn: {
    fontSize: 14,
    color: '#78350F',
    fontWeight: '500',
    lineHeight: 20,
  },
  exampleZh: {
    fontSize: 12,
    color: '#A16207',
    marginTop: 2,
  },
  variation: {
    fontSize: 13,
    color: '#78350F',
    lineHeight: 19,
  },
});