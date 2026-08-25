import { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { getAllScenarios, searchScenarios } from '@/services/scenarios/loader';
import { CATEGORY_LABELS, type ScenarioCategory } from '@/types/scenario';
import { ScenarioCard } from '@/components/scenario/ScenarioCard';

const CATEGORIES: Array<{ key: 'all' | ScenarioCategory; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'travel', label: '出行' },
  { key: 'business', label: '职场' },
  { key: 'dining', label: '餐饮' },
  { key: 'shopping', label: '购物' },
  { key: 'daily', label: '日常' },
  { key: 'social', label: '社交' },
];

export default function LibraryScreen() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | ScenarioCategory>('all');

  const scenarios = useMemo(() => {
    let list = query ? searchScenarios(query) : getAllScenarios();
    if (category !== 'all') {
      list = list.filter((s) => s.category === category);
    }
    return list;
  }, [query, category]);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.searchBox}>
        <Search color={theme.colors.textMuted} size={18} />
        <TextInput
          style={styles.input}
          placeholder="搜索场景..."
          value={query}
          onChangeText={setQuery}
          placeholderTextColor={theme.colors.textMuted}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chips}
      >
        {CATEGORIES.map((c) => (
          <Pressable
            key={c.key}
            onPress={() => setCategory(c.key)}
            style={({ pressed }) => [
              styles.chip,
              category === c.key && styles.chipActive,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.chipText, category === c.key && styles.chipTextActive]}>
              {c.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.list}>
        {scenarios.length === 0 ? (
          <Text style={styles.empty}>没有匹配的场景</Text>
        ) : (
          scenarios.map((s) => <ScenarioCard key={s.id} scenario={s} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    margin: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    borderRadius: theme.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    fontSize: 14,
    color: theme.colors.text,
  },
  chipScroll: {
    maxHeight: 44,
  },
  chips: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: theme.colors.card,
    marginRight: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  chipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  chipText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 32,
  },
  empty: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    marginTop: 40,
  },
  pressed: { opacity: 0.85 },
});