import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/colors';
import { QuizEmail } from '../models';

interface EmailInspectorCardProps {
  email: QuizEmail;
  theme: AppTheme;
  inspectedAreas: string[];
  onInspectArea: (area: 'sender' | 'link' | 'attachment') => void;
  showFeedback: boolean;
}

export function EmailInspectorCard({
  email,
  theme,
  inspectedAreas,
  onInspectArea,
  showFeedback,
}: EmailInspectorCardProps) {
  const senderInspected = inspectedAreas.includes('sender') || showFeedback;
  const linkInspected = inspectedAreas.includes('link') || showFeedback;
  const attachmentInspected = inspectedAreas.includes('attachment') || showFeedback;

  const initials = email.senderName
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      {/* Safe Sandbox Banner */}
      <View
        style={[
          styles.sandboxBanner,
          { backgroundColor: theme.primarySoft, borderColor: theme.primary },
        ]}
      >
        <Ionicons name="shield-half" size={14} color={theme.primary} />
        <Text style={[styles.sandboxText, { color: theme.primary }]}>
          Safe Sandbox: External links &amp; attachments are neutralized—tap to inspect safely.
        </Text>
      </View>

      {/* Top Subject Bar */}
      <View style={[styles.subjectRow, { borderBottomColor: theme.border }]}>
        <Text style={[styles.subjectText, { color: theme.textPrimary }]}>
          {email.subject}
        </Text>
        <Text style={[styles.timestamp, { color: theme.textMuted }]}>
          {email.timestamp}
        </Text>
      </View>

      {/* Sender Row (Tappable to inspect headers) */}
      <TouchableOpacity
        style={[
          styles.senderBox,
          {
            backgroundColor: senderInspected ? theme.primarySoft : theme.surfaceElevated,
            borderColor: senderInspected ? theme.primary : theme.border,
          },
        ]}
        onPress={() => onInspectArea('sender')}
        activeOpacity={0.8}
      >
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
          <Text style={styles.avatarText}>{initials || 'EM'}</Text>
        </View>
        <View style={styles.senderMeta}>
          <View style={styles.senderNameRow}>
            <Text style={[styles.senderName, { color: theme.textPrimary }]}>
              {email.senderName}
            </Text>
            <View style={[styles.inspectBadge, { backgroundColor: theme.surface }]}>
              <Ionicons name="search" size={11} color={theme.primary} />
              <Text style={[styles.inspectBadgeText, { color: theme.primary }]}>
                {senderInspected ? 'Header Inspected' : 'Tap to Inspect'}
              </Text>
            </View>
          </View>
          <Text
            style={[
              styles.senderEmail,
              { color: senderInspected ? theme.textPrimary : theme.textMuted },
            ]}
            selectable
          >
            From: {email.senderEmail}
          </Text>
          {senderInspected && email.replyTo ? (
            <Text style={[styles.replyToText, { color: theme.warning }]}>
              Reply-To: {email.replyTo}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>

      {/* Email Body */}
      <View style={styles.bodyContainer}>
        <Text style={[styles.bodyText, { color: theme.textSecondary }]}>
          {email.greeting}
        </Text>
        {email.bodyParagraphs.map((paragraph, idx) => (
          <Text
            key={`${email.id}-p-${idx}`}
            style={[styles.bodyText, { color: theme.textSecondary }]}
          >
            {paragraph}
          </Text>
        ))}
        <Text style={[styles.signOff, { color: theme.textMuted }]}>
          {email.signOff}
        </Text>
      </View>

      {/* Optional CTA Link Inspector */}
      {email.ctaButton ? (
        <View style={styles.interactiveBlock}>
          <TouchableOpacity
            style={[styles.ctaButton, { backgroundColor: theme.primary }]}
            onPress={() => onInspectArea('link')}
            activeOpacity={0.85}
          >
            <Ionicons name="link" size={16} color="#FFFFFF" />
            <Text style={styles.ctaButtonText}>{email.ctaButton.label}</Text>
            <Text style={styles.ctaHint}>(Tap to preview URL)</Text>
          </TouchableOpacity>

          {linkInspected ? (
            <View
              style={[
                styles.inspectorReveal,
                {
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.primary,
                },
              ]}
            >
              <Text style={[styles.inspectorLabel, { color: theme.textMuted }]}>
                Neutralized Link Preview (Not Opened):
              </Text>
              <Text style={[styles.urlMono, { color: theme.textSecondary }]}>
                Displayed: {email.ctaButton.displayUrl}
              </Text>
              <Text style={[styles.inspectorLabel, { color: theme.textMuted, marginTop: 6 }]}>
                Actual Destination:
              </Text>
              <Text
                style={[
                  styles.urlMono,
                  {
                    color:
                      email.ctaButton.displayUrl === email.ctaButton.actualUrl
                        ? theme.success
                        : theme.danger,
                    fontWeight: '700',
                  },
                ]}
              >
                {email.ctaButton.actualUrl}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Optional Attachment Inspector */}
      {email.attachment ? (
        <View style={styles.interactiveBlock}>
          <TouchableOpacity
            style={[
              styles.attachmentBox,
              {
                backgroundColor: theme.surfaceElevated,
                borderColor: attachmentInspected ? theme.warning : theme.border,
              },
            ]}
            onPress={() => onInspectArea('attachment')}
            activeOpacity={0.8}
          >
            <Ionicons name="document-attach" size={20} color={theme.warning} />
            <View style={styles.attachmentMeta}>
              <Text style={[styles.attachmentName, { color: theme.textPrimary }]}>
                {email.attachment.fileName}
              </Text>
              <Text style={[styles.attachmentSub, { color: theme.textMuted }]}>
                {email.attachment.fileType} • {email.attachment.fileSize} (Tap to inspect)
              </Text>
            </View>
          </TouchableOpacity>

          {attachmentInspected ? (
            <View
              style={[
                styles.inspectorReveal,
                {
                  backgroundColor: theme.warningSoft,
                  borderColor: theme.warning,
                },
              ]}
            >
              <Text style={[styles.attachmentRisk, { color: theme.textPrimary }]}>
                Quarantined Preview (Not Opened): {email.attachment.riskNote}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  sandboxBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  sandboxText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
  },
  subjectRow: {
    borderBottomWidth: 1,
    paddingBottom: 10,
    gap: 4,
  },
  subjectText: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  timestamp: {
    fontSize: 12,
  },
  senderBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  senderMeta: {
    flex: 1,
    gap: 3,
  },
  senderNameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  senderName: {
    fontSize: 14,
    fontWeight: '700',
  },
  inspectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  inspectBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  senderEmail: {
    fontSize: 12,
  },
  replyToText: {
    fontSize: 12,
    fontWeight: '600',
  },
  bodyContainer: {
    gap: 10,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 21,
  },
  signOff: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 2,
  },
  interactiveBlock: {
    gap: 8,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    gap: 8,
    flexWrap: 'wrap',
  },
  ctaButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  ctaHint: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11,
  },
  inspectorReveal: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  inspectorLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  urlMono: {
    fontSize: 12,
    marginTop: 2,
  },
  attachmentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 10,
  },
  attachmentMeta: {
    flex: 1,
    gap: 2,
  },
  attachmentName: {
    fontSize: 13,
    fontWeight: '700',
  },
  attachmentSub: {
    fontSize: 11,
  },
  attachmentRisk: {
    fontSize: 12,
    lineHeight: 18,
  },
});
