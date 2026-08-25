import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Sparkles } from 'lucide-react-native';
import { theme } from '@/constants/theme';

/**
 * Phase 1 占位:富文本编辑器将在 Phase 2 (expo-sqlite + pell) 接入。
 */
export default function NoteEditorScreen() {
  const { scenarioId } = useLocalSearchParams<{ scenarioId?: string }>();

  return (
    <SafeAreaView style={styles.container}>
      <Pressable
        onPress={() => router.back()}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
      >
        <ArrowLeft color={theme.colors.text} size={20} />
        <Text style={styles.backText}>返回</Text>
      </Pressable>

      <View style={styles.center}>
        <View style={styles.icon}>
          <Sparkles color={theme.colors.accent} size={48} />
        </View>
        <Text style={styles.title}>富文本笔记编辑</Text>
        <Text style={styles.subtitle}>
          {scenarioId
            ? `场景: ${scenarioId}`
            : '随手记'}
        </Text>

        <View style={styles.box}>
          <Text style={styles.boxTitle}>📝 即将上线</Text>
          <Text style={styles.boxDesc}>
            完成后,你可以用富文本记录每个场景的关键表达、个人总结,并支持全文搜索。
          </Text>
        </View>

        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
        >
          <Text style={styles.btnText}>返回</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  backText: {
    fontSize: 15,
    color: theme.colors.text,
    marginLeft: 4,
  },
  center: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  icon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    marginTop: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  box: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#FEF3C7',
    borderRadius: theme.radius.md,
    width: '100%',
  },
  boxTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 6,
  },
  boxDesc: {
    fontSize: 13,
    color: '#92400E',
    lineHeight: 20,
  },
  btn: {
    marginTop: 32,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: theme.radius.md,
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  pressed: { opacity: 0.85 },
});