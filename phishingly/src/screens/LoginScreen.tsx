import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PhishinglyLogo, PrimaryButton, SectionCard } from '../components';
import { LoginFieldErrors, PublicUser } from '../models';
import { loginLocalUser, validateLoginInput } from '../services';
import { AppTheme } from '../theme/colors';

interface LoginScreenProps {
  theme: AppTheme;
  onLoggedIn: (user: PublicUser) => void;
  onSwitchToRegister: () => void;
  onForgotPassword: () => void;
  onContinueAsGuest: () => void;
}

export function LoginScreen({
  theme,
  onLoggedIn,
  onSwitchToRegister,
  onForgotPassword,
  onContinueAsGuest,
}: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (isSubmitting) {
      return;
    }
    setSubmitError(null);

    const validationErrors = validateLoginInput({ email, password });
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await loginLocalUser({ email, password });
      if (!result.ok || !result.user) {
        if (result.errorCode === 'ACCOUNT_NOT_FOUND') {
          setFieldErrors((prev) => ({
            ...prev,
            email: 'No account found for this email.',
          }));
        } else if (result.errorCode === 'INCORRECT_PASSWORD') {
          setFieldErrors((prev) => ({
            ...prev,
            password: 'Incorrect password.',
          }));
        }
        setSubmitError(result.error ?? 'Unable to sign in.');
        return;
      }
      onLoggedIn(result.user);
    } catch {
      setSubmitError('An unexpected error occurred while signing in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <PhishinglyLogo size={72} />
          <View style={[styles.localPill, { backgroundColor: theme.primarySoft }]}>
            <Ionicons name="lock-closed" size={12} color={theme.primary} />
            <Text style={[styles.localPillText, { color: theme.primary }]}>
              SECURE LOCAL SIGN IN
            </Text>
          </View>
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            Welcome Back
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Sign in with your locally stored phishingly credentials.
          </Text>
        </View>

        <SectionCard theme={theme}>
          {submitError ? (
            <View
              style={[
                styles.errorBanner,
                { backgroundColor: theme.dangerSoft, borderColor: theme.danger },
              ]}
            >
              <Ionicons name="alert-circle" size={18} color={theme.danger} />
              <Text style={[styles.errorBannerText, { color: theme.danger }]}>
                {submitError}
              </Text>
            </View>
          ) : null}

          {/* Email */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Email Address
            </Text>
            <View
              style={[
                styles.inputBox,
                {
                  backgroundColor: theme.surfaceElevated,
                  borderColor: fieldErrors.email ? theme.danger : theme.border,
                },
              ]}
            >
              <Ionicons name="mail-outline" size={18} color={theme.textMuted} />
              <TextInput
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="alex@example.com"
                placeholderTextColor={theme.textMuted}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>
            {fieldErrors.email ? (
              <Text style={[styles.fieldError, { color: theme.danger }]}>
                {fieldErrors.email}
              </Text>
            ) : null}
          </View>

          {/* Password */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Password
            </Text>
            <View
              style={[
                styles.inputBox,
                {
                  backgroundColor: theme.surfaceElevated,
                  borderColor: fieldErrors.password ? theme.danger : theme.border,
                },
              ]}
            >
              <Ionicons name="key-outline" size={18} color={theme.textMuted} />
              <TextInput
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="Enter your password"
                placeholderTextColor={theme.textMuted}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                returnKeyType="done"
              />
              <TouchableOpacity onPress={() => setShowPassword((p) => !p)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={theme.textMuted}
                />
              </TouchableOpacity>
            </View>
            {fieldErrors.password ? (
              <Text style={[styles.fieldError, { color: theme.danger }]}>
                {fieldErrors.password}
              </Text>
            ) : null}
          </View>

          <PrimaryButton
            label={isSubmitting ? 'Signing In...' : 'Sign In'}
            icon="log-in"
            onPress={() => {
              void handleSubmit();
            }}
            theme={theme}
          />

          <TouchableOpacity
            style={styles.forgotBtn}
            onPress={onForgotPassword}
            activeOpacity={0.75}
          >
            <Text style={[styles.forgotText, { color: theme.primary }]}>
              Forgot Password? Recover Local Account
            </Text>
          </TouchableOpacity>
        </SectionCard>

        <View style={styles.footerLinks}>
          <TouchableOpacity
            style={styles.switchBtn}
            onPress={onSwitchToRegister}
            activeOpacity={0.75}
          >
            <Text style={[styles.switchText, { color: theme.textSecondary }]}>
              Don&apos;t have an account?{' '}
              <Text style={{ color: theme.primary, fontWeight: '700' }}>
                Create Account
              </Text>
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.guestBtn}
            onPress={onContinueAsGuest}
            activeOpacity={0.75}
          >
            <Text style={[styles.guestText, { color: theme.textMuted }]}>
              Continue without signing in
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 16,
    paddingBottom: 32,
  },
  header: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 10,
  },
  localPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 4,
  },
  localPillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  fieldError: {
    fontSize: 12,
    fontWeight: '600',
  },
  footerLinks: {
    alignItems: 'center',
    gap: 10,
  },
  forgotBtn: {
    alignItems: 'center',
    paddingTop: 2,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: '700',
  },
  switchBtn: {
    paddingVertical: 4,
  },
  switchText: {
    fontSize: 13,
  },
  guestBtn: {
    paddingVertical: 4,
  },
  guestText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
