import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '@/constants/theme';
import { EmptyState } from '@/components/common/EmptyState';

export default function ProgressScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <EmptyState
          emoji="🎯"
          title="练习记录会显示在这里"
          description="完成录音练习后,你的得分和反馈将按时间线展示。"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  scroll: { paddingVertical: 48 },
});