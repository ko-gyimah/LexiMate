import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FormInput } from '@/components/form-input';
import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Gradients, Radius } from '@/constants/theme';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function SignupScreen() {
  const { signup } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async () => {
    setError(null);
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setIsSubmitting(true);
    try {
      await signup(email.trim(), password, displayName.trim());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create your account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <LinearGradient colors={Gradients.brand} style={styles.badge}>
              <IconSymbol name="doc.text.fill" size={26} color={Colors.dark.onTint} />
            </LinearGradient>

            <ThemedText type="title">Create your account</ThemedText>
            <ThemedText style={styles.subtitle}>
              5 free document scans a month, no credit card required.
            </ThemedText>

            <View style={styles.form}>
              <FormInput
                label="Name"
                value={displayName}
                onChangeText={setDisplayName}
                autoComplete="name"
                placeholder="Your name"
              />
              <FormInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                placeholder="you@example.com"
              />
              <FormInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password-new"
                placeholder="At least 8 characters"
              />

              {error ? (
                <View style={styles.errorBanner}>
                  <ThemedText style={{ color: Colors.dark.danger }}>{error}</ThemedText>
                </View>
              ) : null}

              <PrimaryButton title="Create Account" loading={isSubmitting} onPress={onSubmit} />
            </View>

            <ThemedText style={styles.footer}>
              Already have an account?{' '}
              <Link href="/(auth)/login" style={styles.link}>
                Log in
              </Link>
            </ThemedText>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: 24,
    flexGrow: 1,
    justifyContent: 'center',
  },
  badge: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  subtitle: {
    opacity: 0.7,
    marginTop: 6,
    marginBottom: 24,
  },
  form: {
    gap: 16,
  },
  errorBanner: {
    backgroundColor: Colors.dark.dangerMuted,
    borderRadius: Radius.sm,
    padding: 12,
  },
  footer: {
    textAlign: 'center',
    marginTop: 24,
    opacity: 0.8,
  },
  link: {
    fontWeight: '700',
    color: Colors.dark.tint,
  },
});
