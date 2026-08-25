import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mic, ArrowLeft } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { getScenarioById } from '@/services/scenarios/loader';
import { Button } from '@/components/common/Button';

/**
 * Phase 1 占位页:录音 + 大模型评分将在 Phase 3 实现。
 */
export default function PracticeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scenario = id ? getScenarioById(id) : null;

  if (!scenario) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loading}>场景不存在</Text>
      </SafeAreaView>
    );
  }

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
          <Mic color={theme.colors.primary} size={48} />
        </View>
        <Text style={styles.title}>{scenario.title}</Text>
        <Text style={styles.titleEn}>{scenario.titleEn}</Text>

        <View style={styles.box}>
          <Text style={styles.boxTitle}>🚧 录音练习功能即将上线</Text>
          <Text style={styles.boxDesc}>
            准备好后,你可以录制自己的英语口语,系统会用大模型给你打分并指出问题。
          </Text>
        </View>

        <View style={styles.row}>
          {scenario.patterns.slice(0, 2).map((p, i) => (
            <View key={i} style={styles.patternBox}>
              <Text style={styles.patternLabel}>万能句式 {i + 1}</Text>
              <Text style={styles.patternText}>{p.pattern}</Text>
              <Text style={styles.patternZh}>{p.meaning}</Text>
            </View>
          ))}
        </View>

        <Button
          title="返回场景详情"
          variant="secondary"
          onPress={() => router.back()}
          style={styles.btn}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  loading: { textAlign: 'center', marginTop: 40, color: theme.colors.textSecondary },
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
    paddingBottom: 32,
    alignItems: 'center',
  },
  icon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.text,
  },
  titleEn: {
    fontSize: 14,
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
  row: {
    flexDirection: 'row',
    marginTop: 24,
    width: '100%',
  },
  patternBox: {
    flex: 1,
    backgroundColor: theme.colors.card,
    padding: 12,
    borderRadius: theme.radius.md,
    marginHorizontal: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  patternLabel: {
    fontSize: 10,
    color: theme.colors.textMuted,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  patternText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text,
    lineHeight: 18,
  },
  patternZh: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  btn: {
    marginTop: 32,
    alignSelf: 'stretch',
  },
  pressed: { opacity: 0.85 },
});