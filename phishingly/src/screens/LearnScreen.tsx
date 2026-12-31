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
import { getCyberSecurityTips, searchTacticsGuide } from '../services';
import { AppTheme } from '../theme/colors';

interface LearnScreenProps {
  theme: AppTheme;
}

export function LearnScreen({ theme }: LearnScreenProps) {
  const [activeSection, setActiveSection] = useState<'modules' | 'tips'>('modules');
  const [searchQuery, setSearchQuery] = useState('');
  const filtered = searchTacticsGuide(searchQuery);
  const filteredTips = getCyberSecurityTips(searchQuery);
  const [expandedId, setExpandedId] = useState<string | null>(filtered[0]?.id ?? null);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          Learning Modules
        </Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          6 core modules covering phishing emails, spoofing, links, attachments, social engineering, and warning signs.
        </Text>
      </View>

      {/* Section Switcher */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[
            styles.tabPill,
            {
              backgroundColor:
                activeSection === 'modules' ? theme.primarySoft : theme.surface,
              borderColor:
                activeSection === 'modules' ? theme.primary : theme.border,
            },
          ]}
          onPress={() => setActiveSection('modules')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="book-outline"
            size={15}
            color={activeSection === 'modules' ? theme.primary : theme.textMuted}
          />
          <Text
            style={[
              styles.tabPillText,
              {
                color:
                  activeSection === 'modules'
                    ? theme.primary
                    : theme.textSecondary,
              },
            ]}
          >
            Learning Modules
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabPill,
            {
              backgroundColor:
                activeSection === 'tips' ? theme.primarySoft : theme.surface,
              borderColor:
                activeSection === 'tips' ? theme.primary : theme.border,
            },
          ]}
          onPress={() => setActiveSection('tips')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="shield-checkmark-outline"
            size={15}
            color={activeSection === 'tips' ? theme.primary : theme.textMuted}
          />
          <Text
            style={[
              styles.tabPillText,
              {
                color:
                  activeSection === 'tips'
                    ? theme.primary
                    : theme.textSecondary,
              },
            ]}
          >
            CyberSecurity Tips
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View
        style={[
          styles.searchBox,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Ionicons name="search" size={18} color={theme.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: theme.textPrimary }]}
          placeholder="Search tactics (e.g., BEC, domain, OAuth)..."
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

      {/* Guide Cards or CyberSecurity Tips */}
      {activeSection === 'tips' ? (
        filteredTips.map((tip) => (
          <View
            key={tip.id}
            style={[
              styles.tipCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.tipCardHeader}>
              <View
                style={[styles.tipIconWrap, { backgroundColor: theme.primarySoft }]}
              >
                <Ionicons
                  name={tip.icon as keyof typeof Ionicons.glyphMap}
                  size={20}
                  color={theme.primary}
                />
              </View>
              <View style={styles.tipTitleWrap}>
                <Text style={[styles.tipCategory, { color: theme.primary }]}>
                  {tip.category.toUpperCase()}
                </Text>
                <Text style={[styles.tipTitle, { color: theme.textPrimary }]}>
                  {tip.title}
                </Text>
              </View>
            </View>
            <Text style={[styles.bodyText, { color: theme.textSecondary }]}>
              {tip.guidance}
            </Text>
            <View
              style={[
                styles.actionBox,
                { backgroundColor: theme.successSoft, borderColor: theme.success },
              ]}
            >
              <Ionicons name="checkmark-circle" size={16} color={theme.success} />
              <Text style={[styles.actionText, { color: theme.textPrimary }]}>
                {tip.actionStep}
              </Text>
            </View>
          </View>
        ))
      ) : (
        filtered.map((item) => {
        const isExpanded = expandedId === item.id;
        const severityColor =
          item.severity === 'Critical' ? theme.danger : theme.warning;
        const severityBg =
          item.severity === 'Critical' ? theme.dangerSoft : theme.warningSoft;

        return (
          <View
            key={item.id}
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <TouchableOpacity
              style={styles.cardHeader}
              onPress={() => setExpandedId(isExpanded ? null : item.id)}
              activeOpacity={0.8}
            >
              <View style={styles.cardTitleWrap}>
                <View style={styles.cardTitleRow}>
                  <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
                    {item.category}
                  </Text>
                  <View style={[styles.severityPill, { backgroundColor: severityBg }]}>
                    <Text style={[styles.severityText, { color: severityColor }]}>
                      {item.severity}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.cardSummary, { color: theme.textMuted }]}>
                  {item.summary}
                </Text>
              </View>
              <Ionicons
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={theme.textMuted}
              />
            </TouchableOpacity>

            {isExpanded ? (
              <View style={[styles.cardBody, { borderTopColor: theme.border }]}>
                <Text style={[styles.subHeading, { color: theme.primary }]}>
                  How Attackers Do It
                </Text>
                <Text style={[styles.bodyText, { color: theme.textSecondary }]}>
                  {item.howAttackersDoIt}
                </Text>

                <View
                  style={[
                    styles.exampleBox,
                    { backgroundColor: theme.surfaceElevated },
                  ]}
                >
                  <Text style={[styles.exampleLabel, { color: theme.textMuted }]}>
                    Example Lure:
                  </Text>
                  <Text style={[styles.exampleText, { color: theme.textPrimary }]}>
                    {item.realExample}
                  </Text>
                </View>

                <Text style={[styles.subHeading, { color: theme.success }]}>
                  How to Spot It
                </Text>
                {item.howToSpotIt.map((tip, idx) => (
                  <View key={`${item.id}-tip-${idx}`} style={styles.tipRow}>
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color={theme.success}
                    />
                    <Text style={[styles.tipText, { color: theme.textSecondary }]}>
                      {tip}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        );
      })
      )}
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
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    gap: 10,
  },
  cardTitleWrap: {
    flex: 1,
    gap: 5,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  severityPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  severityText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardSummary: {
    fontSize: 13,
    lineHeight: 18,
  },
  cardBody: {
    borderTopWidth: 1,
    padding: 15,
    gap: 10,
  },
  subHeading: {
    fontSize: 13,
    fontWeight: '700',
  },
  bodyText: {
    fontSize: 13,
    lineHeight: 19,
  },
  exampleBox: {
    padding: 10,
    borderRadius: 10,
    gap: 3,
  },
  exampleLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  exampleText: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 10,
  },
  tabPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  tabPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  tipCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 10,
  },
  tipCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tipIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipTitleWrap: {
    flex: 1,
    gap: 2,
  },
  tipCategory: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  actionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  actionText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
});
