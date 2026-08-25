import { View, Text, StyleSheet, Pressable } from 'react-native';
import { theme } from '@/constants/theme';
import { TTSButton } from './TTSButton';

interface SpeakerBubbleProps {
  speaker: string;
  isLeft: boolean;
}

function SpeakerAvatar({ speaker, isLeft }: SpeakerBubbleProps) {
  const bg = isLeft ? '#3B82F6' : '#10B981';
  return (
    <View style={[styles.avatar, { backgroundColor: bg }]}>
      <Text style={styles.avatarText}>{speaker}</Text>
    </View>
  );
}

interface Props {
  line: { id: string; speaker: 'A' | 'B' | 'Narrator'; en: string; zh: string };
  onSpeak: () => void;
  speaking: boolean;
  onToggleTranslation: (id: string) => void;
  showTranslation: boolean;
}

export function DialogueBubble({ line, onSpeak, speaking, onToggleTranslation, showTranslation }: Props) {
  const isNarrator = line.speaker === 'Narrator';
  const isLeft = line.speaker === 'A';

  if (isNarrator) {
    return (
      <View style={styles.narratorRow}>
        <View style={styles.narratorBubble}>
          <Text style={styles.narratorEn}>{line.en}</Text>
          {showTranslation ? <Text style={styles.narratorZh}>{line.zh}</Text> : null}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.row, isLeft ? styles.rowLeft : styles.rowRight]}>
      {isLeft ? <SpeakerAvatar speaker={line.speaker} isLeft={isLeft} /> : null}
      <View style={[styles.bubble, isLeft ? styles.bubbleLeft : styles.bubbleRight]}>
        <View style={styles.enRow}>
          <Text style={[styles.en, !isLeft && styles.enRight]}>{line.en}</Text>
          <View style={styles.ttsBtn}>
            <TTSButton onPress={onSpeak} speaking={speaking} size="sm" />
          </View>
        </View>
        <Pressable onPress={() => onToggleTranslation(line.id)}>
          <Text style={[styles.zh, !isLeft && styles.zhRight]}>
            {showTranslation ? line.zh : '点击查看中文翻译'}
          </Text>
        </Pressable>
      </View>
      {!isLeft ? <SpeakerAvatar speaker={line.speaker} isLeft={isLeft} /> : null}
    </View>
  );
}

interface ListProps {
  dialogue: Props['line'][];
  onSpeakLine: (line: Props['line']) => void;
  speakingLineId: string | null;
  visibleTranslations: Set<string>;
  onToggleTranslation: (id: string) => void;
}

export function DialogueList({
  dialogue,
  onSpeakLine,
  speakingLineId,
  visibleTranslations,
  onToggleTranslation,
}: ListProps) {
  return (
    <View style={styles.list}>
      {dialogue.map((line) => (
        <DialogueBubble
          key={line.id}
          line={line}
          onSpeak={() => onSpeakLine(line)}
          speaking={speakingLineId === line.id}
          onToggleTranslation={onToggleTranslation}
          showTranslation={visibleTranslations.has(line.id) || line.speaker === 'Narrator'}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginVertical: 6,
    paddingHorizontal: 4,
  },
  rowLeft: {
    justifyContent: 'flex-start',
  },
  rowRight: {
    justifyContent: 'flex-end',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  bubbleLeft: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  bubbleRight: {
    backgroundColor: '#EFF6FF',
    borderTopRightRadius: 4,
  },
  enRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  en: {
    fontSize: 16,
    color: theme.colors.text,
    lineHeight: 22,
    flexShrink: 1,
    paddingRight: 8,
  },
  enRight: {
    textAlign: 'left',
  },
  zh: {
    marginTop: 6,
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },
  zhRight: {
    textAlign: 'left',
  },
  ttsBtn: {
    marginLeft: 4,
  },
  narratorRow: {
    alignItems: 'center',
    marginVertical: 12,
    paddingHorizontal: 24,
  },
  narratorBubble: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  narratorEn: {
    fontSize: 13,
    color: '#92400E',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  narratorZh: {
    fontSize: 12,
    color: '#A16207',
    marginTop: 4,
    textAlign: 'center',
  },
});