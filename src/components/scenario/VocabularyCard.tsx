import { View, Text, StyleSheet } from 'react-native';
import { theme } from '@/constants/theme';
import { TTSButton } from './TTSButton';
import type { VocabularyItem } from '@/types/scenario';

interface Props {
  vocab: VocabularyItem;
  onSpeak: () => void;
  speaking: boolean;
}

export function VocabularyCard({ vocab, onSpeak, speaking }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.left}>
          <View style={styles.headerRow}>
            <Text style={styles.word}>{vocab.word}</Text>
            <Text style={styles.pos}>{vocab.pos}</Text>
          </View>
          <Text style={styles.phonetic}>{vocab.phonetic}</Text>
        </View>
        <TTSButton onPress={onSpeak} speaking={speaking} size="sm" />
      </View>
      <Text style={styles.meaning}>{vocab.meaning}</Text>
      {vocab.example ? (
        <View style={styles.example}>
          <Text style={styles.exampleEn}>{vocab.example}</Text>
          {vocab.exampleZh ? (
            <Text style={styles.exampleZh}>{vocab.exampleZh}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    padding: 14,
    marginBottom: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  left: {
    flex: 1,
    paddingRight: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
  },
  word: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
  },
  pos: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginLeft: 8,
    fontStyle: 'italic',
  },
  phonetic: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: 4,
    fontFamily: 'Menlo',
  },
  meaning: {
    fontSize: 14,
    color: theme.colors.text,
    marginTop: 8,
  },
  example: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border,
  },
  exampleEn: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  exampleZh: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
});