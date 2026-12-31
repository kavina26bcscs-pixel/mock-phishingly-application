import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmailInspectorCard, SectionCard } from '../components';
import { QuizEmail } from '../models';
import { getAllEmails } from '../services';
import { AppTheme } from '../theme/colors';

interface EmailExamplesScreenProps {
  theme: AppTheme;
}

type ExampleFilter = 'all' | 'phishing' | 'legitimate';

export function EmailExamplesScreen({ theme }: EmailExamplesScreenProps) {
  const [filter, setFilter] = useState<ExampleFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<QuizEmail | null>(null);

  const allEmails = getAllEmails();

  const filteredEmails = allEmails.filter((email) => {
    if (filter === 'phishing' && !email.isPhishing) {
      return false;
    }
    if (filter === 'legitimate' && email.isPhishing) {
      return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return true;
    }
    return (
      email.subject.toLowerCase().includes(q) ||
      email.senderName.toLowerCase().includes(q) ||
      email.senderEmail.toLowerCase().includes(q) ||
      email.category.toLowerCase().includes(q)
    );
  });

  if (selectedEmail) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={[
            styles.backButton,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
          onPress={() => setSelectedEmail(null)}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={18} color={theme.primary} />
          <Text style={[styles.backText, { color: theme.primary }]}>
            All Email Examples
          </Text>
        </TouchableOpacity>

        <View style={styles.detailHeader}>
          <View
            style={[
              styles.verdictPill,
              {
                backgroundColor: selectedEmail.isPhishing
                  ? theme.dangerSoft
                  : theme.successSoft,
              },
            ]}
          >
            <Ionicons
              name={selectedEmail.isPhishing ? 'warning' : 'shield-checkmark'}
              size={14}
              color={selectedEmail.isPhishing ? theme.danger : theme.success}
            />
            <Text
              style={[
                styles.verdictText,
                {
                  color: selectedEmail.isPhishing ? theme.danger : theme.success,
                },
              ]}
            >
              {selectedEmail.isPhishing
                ? `Phishing • ${selectedEmail.category}`
                : 'Legitimate Email'}
            </Text>
          </View>
        </View>

        <EmailInspectorCard
          email={selectedEmail}
          theme={theme}
          inspectedAreas={['sender', 'link', 'attachment']}
          onInspectArea={() => {}}
          showFeedback
        />

        <SectionCard theme={theme}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Why This Matters
          </Text>
          <Text style={[styles.bodyText, { color: theme.textSecondary }]}>
            {selectedEmail.explanation}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.textPrimary, marginTop: 4 }]}>
            Signals to Notice
          </Text>
          {selectedEmail.clues.map((clue) => (
            <View
              key={clue.id}
              style={[
                styles.clueRow,
                { backgroundColor: theme.surfaceElevated },
              ]}
            >
              <Ionicons
                name={clue.isRedFlag ? 'flag' : 'checkmark-done'}
                size={15}
                color={clue.isRedFlag ? theme.danger : theme.success}
              />
              <View style={styles.clueMeta}>
                <Text style={[styles.clueTitle, { color: theme.textPrimary }]}>
                  {clue.title}
                </Text>
                <Text style={[styles.clueDetail, { color: theme.textMuted }]}>
                  {clue.detail}
                </Text>
              </View>
            </View>
          ))}

          <View style={[styles.tipBox, { backgroundColor: theme.primarySoft }]}>
            <Ionicons name="bulb" size={16} color={theme.primary} />
            <Text style={[styles.tipText, { color: theme.textPrimary }]}>
              {selectedEmail.proTip}
            </Text>
          </View>
        </SectionCard>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          Email Examples
        </Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Inspect {allEmails.length} real-world phishing and legitimate email templates.
        </Text>
      </View>

      {/* Search */}
      <View
        style={[
          styles.searchBox,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Ionicons name="search" size={18} color={theme.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: theme.textPrimary }]}
          placeholder="Search by brand, subject, or category..."
          placeholderTextColor={theme.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={theme.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filter Chips */}
      <View style={styles.filterRow}>
        {(
          [
            { key: 'all', label: 'All' },
            { key: 'phishing', label: 'Phishing' },
            { key: 'legitimate', label: 'Legitimate' },
          ] as const
        ).map((item) => {
          const active = filter === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? theme.primarySoft : theme.surface,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
              onPress={() => setFilter(item.key)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: active ? theme.primary : theme.textSecondary },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Email List */}
      {filteredEmails.map((email) => (
        <TouchableOpacity
          key={email.id}
          style={[
            styles.emailRowCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
          onPress={() => setSelectedEmail(email)}
          activeOpacity={0.8}
        >
          <View style={styles.emailTopRow}>
            <View
              style={[
                styles.typeBadge,
                {
                  backgroundColor: email.isPhishing
                    ? theme.dangerSoft
                    : theme.successSoft,
                },
              ]}
            >
              <Text
                style={[
                  styles.typeBadgeText,
                  { color: email.isPhishing ? theme.danger : theme.success },
                ]}
              >
                {email.isPhishing ? 'PHISHING' : 'SAFE'}
              </Text>
            </View>
            <Text style={[styles.categoryTag, { color: theme.textMuted }]}>
              {email.category} • {email.difficulty}
            </Text>
          </View>

          <Text style={[styles.emailSubject, { color: theme.textPrimary }]}>
            {email.subject}
          </Text>
          <Text style={[styles.emailSender, { color: theme.textMuted }]}>
            {email.senderName} ({email.senderEmail})
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 12,
    paddingBottom: 28,
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emailRowCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  emailTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  categoryTag: {
    fontSize: 11,
    fontWeight: '600',
  },
  emailSubject: {
    fontSize: 15,
    fontWeight: '700',
  },
  emailSender: {
    fontSize: 12,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  backText: {
    fontSize: 13,
    fontWeight: '700',
  },
  detailHeader: {
    flexDirection: 'row',
  },
  verdictPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  verdictText: {
    fontSize: 12,
    fontWeight: '800',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  bodyText: {
    fontSize: 13,
    lineHeight: 20,
  },
  clueRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: 10,
  },
  clueMeta: {
    flex: 1,
    gap: 2,
  },
  clueTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  clueDetail: {
    fontSize: 12,
    lineHeight: 17,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 10,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
});
