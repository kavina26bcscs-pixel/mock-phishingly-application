import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PhishinglyLogo, PrimaryButton } from '../components';
import { AppTheme } from '../theme/colors';

interface OnboardingScreenProps {
  theme: AppTheme;
  onComplete: () => void;
}

interface OnboardingSlide {
  id: string;
  badge: string;
  title: string;
  description: string;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'slide-1',
    badge: 'WELCOME TO PHISHINGLY',
    title: 'Spot Phishing Emails Before You Click',
    description:
      'Practice with realistic inbox scenarios—from spoofed bank alerts and fake invoices to executive impersonation—in a safe offline training lab.',
  },
  {
    id: 'slide-2',
    badge: 'INTERACTIVE QUIZZES',
    title: 'Inspect Clues Like a Security Analyst',
    description:
      'Tap sender headers, links, and attachments inside every quiz email to uncover mismatched domains and hidden URLs before making your verdict.',
  },
  {
    id: 'slide-3',
    badge: 'LEVEL UP YOUR INSTINCTS',
    title: 'Earn XP, Build Streaks & Track Weak Spots',
    description:
      'Get instant red-flag breakdowns after every email, unlock security badges, and sharpen your accuracy from Beginner to Expert.',
  },
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function OnboardingScreen({ theme, onComplete }: OnboardingScreenProps) {
  const flatListRef = useRef<FlatList<OnboardingSlide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [demoInspected, setDemoInspected] = useState(false);

  const handleMomentumEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    setActiveIndex(index);
  };

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      const nextIndex = activeIndex + 1;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setActiveIndex(nextIndex);
    } else {
      onComplete();
    }
  };

  const renderSlideVisual = (slideId: string) => {
    if (slideId === 'slide-1') {
      return (
        <View style={styles.visualBlock}>
          <PhishinglyLogo size={104} />
          <View style={styles.pillGrid}>
            {[
              { icon: 'at', label: 'Spoofed Domains' },
              { icon: 'warning', label: 'Urgency Traps' },
              { icon: 'document-attach', label: 'Malicious Files' },
            ].map((item) => (
              <View
                key={item.label}
                style={[
                  styles.featurePill,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Ionicons
                  name={item.icon as keyof typeof Ionicons.glyphMap}
                  size={15}
                  color={theme.primary}
                />
                <Text style={[styles.featurePillText, { color: theme.textSecondary }]}>
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </View>
      );
    }

    if (slideId === 'slide-2') {
      return (
        <View
          style={[
            styles.demoCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.demoHeader}>
            <Ionicons name="mail-unread" size={18} color={theme.primary} />
            <Text style={[styles.demoSubject, { color: theme.textPrimary }]}>
              URGENT: Verify your PayPal account
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.demoInspectorBtn,
              {
                backgroundColor: demoInspected
                  ? theme.dangerSoft
                  : theme.surfaceElevated,
                borderColor: demoInspected ? theme.danger : theme.primary,
              },
            ]}
            onPress={() => setDemoInspected((prev) => !prev)}
            activeOpacity={0.8}
          >
            <Text style={[styles.demoSender, { color: theme.textPrimary }]}>
              From: service@paypa1-security.com
            </Text>
            <Text
              style={[
                styles.demoHint,
                { color: demoInspected ? theme.danger : theme.primary },
              ]}
            >
              {demoInspected
                ? 'Red Flag: "paypa1" uses the digit 1 instead of "l"!'
                : 'Tap here to inspect sender domain'}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.visualBlock}>
        <View style={styles.rankShowcase}>
          {[
            { icon: 'flash', value: '+65 XP', label: 'Per Expert Catch', color: theme.primary },
            { icon: 'flame', value: '5+ Streak', label: 'Unlock Badges', color: theme.warning },
            { icon: 'shield-checkmark', value: 'Offline', label: 'Local Progress', color: theme.success },
          ].map((stat) => (
            <View
              key={stat.label}
              style={[
                styles.showcaseTile,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Ionicons
                name={stat.icon as keyof typeof Ionicons.glyphMap}
                size={24}
                color={stat.color}
              />
              <Text style={[styles.showcaseValue, { color: theme.textPrimary }]}>
                {stat.value}
              </Text>
              <Text style={[styles.showcaseLabel, { color: theme.textMuted }]}>
                {stat.label}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const isLastSlide = activeIndex === SLIDES.length - 1;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Top Skip Bar */}
      <View style={styles.topBar}>
        <Text style={[styles.brandMini, { color: theme.primary }]}>phishingly</Text>
        <TouchableOpacity onPress={onComplete} activeOpacity={0.75}>
          <Text style={[styles.skipText, { color: theme.textMuted }]}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumEnd}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
            {renderSlideVisual(item.id)}

            <View style={styles.textBlock}>
              <View
                style={[styles.badgePill, { backgroundColor: theme.primarySoft }]}
              >
                <Text style={[styles.badgeText, { color: theme.primary }]}>
                  {item.badge}
                </Text>
              </View>
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                {item.title}
              </Text>
              <Text style={[styles.description, { color: theme.textSecondary }]}>
                {item.description}
              </Text>
            </View>
          </View>
        )}
      />

      {/* Footer Dots & Primary Action */}
      <View style={styles.footer}>
        <View style={styles.dotsRow}>
          {SLIDES.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <View
                key={slide.id}
                style={[
                  styles.dot,
                  {
                    backgroundColor: active ? theme.primary : theme.border,
                    width: active ? 24 : 8,
                  },
                ]}
              />
            );
          })}
        </View>

        <PrimaryButton
          label={isLastSlide ? 'Start Training' : 'Next'}
          icon={isLastSlide ? 'shield-checkmark' : 'arrow-forward'}
          iconPosition="right"
          onPress={handleNext}
          theme={theme}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 6,
  },
  brandMini: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 28,
  },
  visualBlock: {
    alignItems: 'center',
    gap: 20,
  },
  pillGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  featurePillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  demoCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  demoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  demoSubject: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  demoInspectorBtn: {
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 12,
    gap: 5,
  },
  demoSender: {
    fontSize: 13,
    fontWeight: '700',
  },
  demoHint: {
    fontSize: 12,
    fontWeight: '600',
  },
  rankShowcase: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  showcaseTile: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 6,
  },
  showcaseValue: {
    fontSize: 15,
    fontWeight: '800',
  },
  showcaseLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  textBlock: {
    alignItems: 'center',
    gap: 10,
  },
  badgePill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 30,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 18,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 999,
  },
});
