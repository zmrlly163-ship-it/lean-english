import { Pressable, StyleSheet, ActivityIndicator, View } from 'react-native';
import { Volume2, Square } from 'lucide-react-native';
import { theme } from '@/constants/theme';

interface Props {
  onPress: () => void;
  speaking?: boolean;
  loading?: boolean;
  size?: 'sm' | 'md';
}

export function TTSButton({ onPress, speaking, loading, size = 'md' }: Props) {
  const dim = size === 'sm' ? 32 : 40;
  const iconSize = size === 'sm' ? 16 : 18;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        { width: dim, height: dim, borderRadius: dim / 2 },
        speaking && styles.active,
        pressed && styles.pressed,
      ]}
      hitSlop={8}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors.primary} size="small" />
      ) : speaking ? (
        <Square color={theme.colors.primaryDark} size={iconSize} fill={theme.colors.primaryDark} />
      ) : (
        <View>
          <Volume2 color={theme.colors.primary} size={iconSize} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: {
    backgroundColor: '#DBEAFE',
  },
  pressed: {
    opacity: 0.75,
  },
});