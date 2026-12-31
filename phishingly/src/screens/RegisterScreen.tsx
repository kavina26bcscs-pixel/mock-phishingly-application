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
import { PublicUser, RegistrationFieldErrors } from '../models';
import { registerLocalUser, validateRegistrationInput } from '../services';
import { AppTheme } from '../theme/colors';

interface RegisterScreenProps {
  theme: AppTheme;
  onRegistered: (user: PublicUser) => void;
  onContinueAsGuest: () => void;
}

export function RegisterScreen({
  theme,
  onRegistered,
  onContinueAsGuest,
}: RegisterScreenProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RegistrationFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (isSubmitting) {
      return;
    }
    setSubmitError(null);

    const validationErrors = validateRegistrationInput({
      name,
      email,
      password,
      confirmPassword,
    });
    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await registerLocalUser({
        name,
        email,
        password,
        confirmPassword,
      });

      if (!result.ok || !result.user) {
        setSubmitError(result.error ?? 'Unable to create account.');
        return;
      }
      onRegistered(result.user);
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
        {/* Header */}
        <View style={styles.header}>
          <PhishinglyLogo size={68} />
          <View style={[styles.localPill, { backgroundColor: theme.primarySoft }]}>
            <Ionicons name="lock-closed" size={12} color={theme.primary} />
            <Text style={[styles.localPillText, { color: theme.primary }]}>
              LOCAL OFFLINE AUTHENTICATION
            </Text>
          </View>
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            Create Analyst Account
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Register locally on your device to personalize your phishingly profile—no external credentials required.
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

          {/* Name Field */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Full Name
            </Text>
            <View
              style={[
                styles.inputBox,
                {
                  backgroundColor: theme.surfaceElevated,
                  borderColor: fieldErrors.name ? theme.danger : theme.border,
                },
              ]}
            >
              <Ionicons name="person-outline" size={18} color={theme.textMuted} />
              <TextInput
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="e.g. Alex Morgan"
                placeholderTextColor={theme.textMuted}
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                autoCapitalize="words"
                returnKeyType="next"
              />
            </View>
            {fieldErrors.name ? (
              <Text style={[styles.fieldError, { color: theme.danger }]}>
                {fieldErrors.name}
              </Text>
            ) : null}
          </View>

          {/* Email Field */}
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

          {/* Password Field */}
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
                placeholder="At least 6 chars (letter + number)"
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
                returnKeyType="next"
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

          {/* Confirm Password Field */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Confirm Password
            </Text>
            <View
              style={[
                styles.inputBox,
                {
                  backgroundColor: theme.surfaceElevated,
                  borderColor: fieldErrors.confirmPassword
                    ? theme.danger
                    : theme.border,
                },
              ]}
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={theme.textMuted}
              />
              <TextInput
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="Re-enter your password"
                placeholderTextColor={theme.textMuted}
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (fieldErrors.confirmPassword) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      confirmPassword: undefined,
                    }));
                  }
                }}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                returnKeyType="done"
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword((p) => !p)}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={theme.textMuted}
                />
              </TouchableOpacity>
            </View>
            {fieldErrors.confirmPassword ? (
              <Text style={[styles.fieldError, { color: theme.danger }]}>
                {fieldErrors.confirmPassword}
              </Text>
            ) : null}
          </View>

          <PrimaryButton
            label={isSubmitting ? 'Creating Account...' : 'Create Account'}
            icon="person-add"
            onPress={() => {
              void handleSubmit();
            }}
            theme={theme}
          />
        </SectionCard>

        <TouchableOpacity
          style={styles.guestButton}
          onPress={onContinueAsGuest}
          activeOpacity={0.75}
        >
          <Text style={[styles.guestText, { color: theme.textMuted }]}>
            Continue without registering
          </Text>
        </TouchableOpacity>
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
    paddingTop: 6,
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
    fontSize: 23,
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
  guestButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  guestText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
