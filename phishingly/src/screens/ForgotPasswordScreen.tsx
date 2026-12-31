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
import { RecoveryFieldErrors } from '../models';
import {
  lookupRecoveryAccount,
  resetLocalPassword,
  validateRecoveryReset,
} from '../services';
import { AppTheme } from '../theme/colors';

interface ForgotPasswordScreenProps {
  theme: AppTheme;
  onBackToLogin: () => void;
}

export function ForgotPasswordScreen({
  theme,
  onBackToLogin,
}: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState('');
  const [recoveryQuestion, setRecoveryQuestion] = useState<string | null>(null);
  const [recoveryAnswer, setRecoveryAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RecoveryFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const handleLookup = async () => {
    if (isBusy) {
      return;
    }
    setSubmitError(null);
    setFieldErrors({});
    setIsBusy(true);

    try {
      const result = await lookupRecoveryAccount(email);
      if (!result.ok || !result.question) {
        if (result.errorCode === 'VALIDATION_ERROR' || result.errorCode === 'ACCOUNT_NOT_FOUND') {
          setFieldErrors({ email: result.error });
        }
        setSubmitError(result.error ?? 'Could not find local account.');
        return;
      }
      setRecoveryQuestion(result.question);
    } finally {
      setIsBusy(false);
    }
  };

  const handleResetPassword = async () => {
    if (isBusy || successMessage) {
      return;
    }
    setSubmitError(null);

    const validationErrors = validateRecoveryReset({
      email,
      recoveryAnswer,
      newPassword,
      confirmNewPassword,
    });
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsBusy(true);
    try {
      const result = await resetLocalPassword({
        email,
        recoveryAnswer,
        newPassword,
        confirmNewPassword,
      });

      if (!result.ok) {
        if (result.errorCode === 'INCORRECT_RECOVERY_ANSWER') {
          setFieldErrors((prev) => ({
            ...prev,
            recoveryAnswer: 'Incorrect recovery answer.',
          }));
        }
        setSubmitError(result.error ?? 'Could not reset password.');
        return;
      }

      setSuccessMessage('Password updated locally! You can now sign in.');
    } finally {
      setIsBusy(false);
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
          <PhishinglyLogo size={68} />
          <View style={[styles.localPill, { backgroundColor: theme.primarySoft }]}>
            <Ionicons name="key" size={12} color={theme.primary} />
            <Text style={[styles.localPillText, { color: theme.primary }]}>
              OFFLINE ACCOUNT RECOVERY
            </Text>
          </View>
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            Recover Local Account
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Verify your local recovery question to reset your password on this device.
          </Text>
        </View>

        <SectionCard theme={theme}>
          {successMessage ? (
            <View
              style={[
                styles.successBanner,
                { backgroundColor: theme.successSoft, borderColor: theme.success },
              ]}
            >
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={[styles.successBannerText, { color: theme.success }]}>
                {successMessage}
              </Text>
            </View>
          ) : null}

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
              Registered Email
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
                editable={!recoveryQuestion && !successMessage}
                onChangeText={(text) => {
                  setEmail(text);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            {fieldErrors.email ? (
              <Text style={[styles.fieldError, { color: theme.danger }]}>
                {fieldErrors.email}
              </Text>
            ) : null}
          </View>

          {!recoveryQuestion ? (
            <PrimaryButton
              label={isBusy ? 'Checking...' : 'Find Local Account'}
              icon="search"
              onPress={() => {
                void handleLookup();
              }}
              theme={theme}
            />
          ) : (
            <>
              <View
                style={[
                  styles.questionBox,
                  {
                    backgroundColor: theme.primarySoft,
                    borderColor: theme.primary,
                  },
                ]}
              >
                <Text style={[styles.questionLabel, { color: theme.primary }]}>
                  Recovery Question:
                </Text>
                <Text style={[styles.questionText, { color: theme.textPrimary }]}>
                  {recoveryQuestion}
                </Text>
              </View>

              {/* Recovery Answer */}
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.textSecondary }]}>
                  Your Answer
                </Text>
                <View
                  style={[
                    styles.inputBox,
                    {
                      backgroundColor: theme.surfaceElevated,
                      borderColor: fieldErrors.recoveryAnswer
                        ? theme.danger
                        : theme.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="help-circle-outline"
                    size={18}
                    color={theme.textMuted}
                  />
                  <TextInput
                    style={[styles.input, { color: theme.textPrimary }]}
                    placeholder="Enter your recovery answer"
                    placeholderTextColor={theme.textMuted}
                    value={recoveryAnswer}
                    onChangeText={(text) => {
                      setRecoveryAnswer(text);
                      if (fieldErrors.recoveryAnswer) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          recoveryAnswer: undefined,
                        }));
                      }
                    }}
                    autoCapitalize="none"
                  />
                </View>
                {fieldErrors.recoveryAnswer ? (
                  <Text style={[styles.fieldError, { color: theme.danger }]}>
                    {fieldErrors.recoveryAnswer}
                  </Text>
                ) : null}
              </View>

              {/* New Password */}
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.textSecondary }]}>
                  New Password
                </Text>
                <View
                  style={[
                    styles.inputBox,
                    {
                      backgroundColor: theme.surfaceElevated,
                      borderColor: fieldErrors.newPassword
                        ? theme.danger
                        : theme.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="key-outline"
                    size={18}
                    color={theme.textMuted}
                  />
                  <TextInput
                    style={[styles.input, { color: theme.textPrimary }]}
                    placeholder="At least 6 chars (letter + number)"
                    placeholderTextColor={theme.textMuted}
                    value={newPassword}
                    onChangeText={(text) => {
                      setNewPassword(text);
                      if (fieldErrors.newPassword) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          newPassword: undefined,
                        }));
                      }
                    }}
                    secureTextEntry={!showNewPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowNewPassword((p) => !p)}
                  >
                    <Ionicons
                      name={showNewPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={theme.textMuted}
                    />
                  </TouchableOpacity>
                </View>
                {fieldErrors.newPassword ? (
                  <Text style={[styles.fieldError, { color: theme.danger }]}>
                    {fieldErrors.newPassword}
                  </Text>
                ) : null}
              </View>

              {/* Confirm New Password */}
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.textSecondary }]}>
                  Confirm New Password
                </Text>
                <View
                  style={[
                    styles.inputBox,
                    {
                      backgroundColor: theme.surfaceElevated,
                      borderColor: fieldErrors.confirmNewPassword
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
                    placeholder="Re-enter your new password"
                    placeholderTextColor={theme.textMuted}
                    value={confirmNewPassword}
                    onChangeText={(text) => {
                      setConfirmNewPassword(text);
                      if (fieldErrors.confirmNewPassword) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          confirmNewPassword: undefined,
                        }));
                      }
                    }}
                    secureTextEntry={!showNewPassword}
                    autoCapitalize="none"
                  />
                </View>
                {fieldErrors.confirmNewPassword ? (
                  <Text style={[styles.fieldError, { color: theme.danger }]}>
                    {fieldErrors.confirmNewPassword}
                  </Text>
                ) : null}
              </View>

              {successMessage ? (
                <PrimaryButton
                  label="Back to Sign In"
                  icon="log-in"
                  onPress={onBackToLogin}
                  theme={theme}
                />
              ) : (
                <PrimaryButton
                  label={isBusy ? 'Updating...' : 'Reset Password'}
                  icon="refresh"
                  onPress={() => {
                    void handleResetPassword();
                  }}
                  theme={theme}
                />
              )}
            </>
          )}
        </SectionCard>

        <TouchableOpacity
          style={styles.backBtn}
          onPress={onBackToLogin}
          activeOpacity={0.75}
        >
          <Text style={[styles.backText, { color: theme.primary }]}>
            Back to Sign In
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
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  successBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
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
  questionBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  questionLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  questionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  backBtn: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  backText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
