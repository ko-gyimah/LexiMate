import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Radius } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

type PrimaryButtonProps = Omit<PressableProps, 'style'> & {
  title: string;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
};

export function PrimaryButton({
  title,
  loading,
  variant = 'primary',
  disabled,
  onPressIn,
  ...rest
}: PrimaryButtonProps) {
  const text = useThemeColor({}, 'text');
  const borderStrong = useThemeColor({}, 'borderStrong');
  const onTint = useThemeColor({}, 'onTint');

  const isSecondary = variant === 'secondary';
  const isDisabled = disabled || loading;
  const labelColor = isSecondary ? text : onTint;

  const content = loading ? (
    <ActivityIndicator color={labelColor} />
  ) : (
    <ThemedText style={[styles.label, { color: labelColor }]}>{title}</ThemedText>
  );

  return (
    <Pressable
      disabled={isDisabled}
      onPressIn={(ev) => {
        if (process.env.EXPO_OS === 'ios' && !isDisabled) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPressIn?.(ev);
      }}
      style={({ pressed }) => [isDisabled && styles.disabled, pressed && styles.pressed]}
      {...rest}>
      {isSecondary ? (
        <View style={[styles.button, styles.secondaryButton, { borderColor: borderStrong }]}>
          {content}
        </View>
      ) : (
        <LinearGradient
          colors={[Colors.dark.tint, Colors.dark.tintPressed]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.button}>
          {content}
        </LinearGradient>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: Radius.md,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButton: {
    borderWidth: 1.5,
    backgroundColor: 'transparent',
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.85,
  },
});
