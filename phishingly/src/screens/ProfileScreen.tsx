import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProgressBar, SectionCard, StatCard } from '../components';
import { PublicUser, UserProgress } from '../models';
import { getAllBadges, getSecurityRank, updateLocalProfile } from '../services';
import { AppTheme } from '../theme/colors';

interface ProfileScreenProps {
  theme: AppTheme;
  progress: UserProgress;
  currentUser: PublicUser | null;
  onToggleTheme: () => void;
  onResetProgress: () => void;
  onReplayOnboarding: () => void;
  onOpenRegister: () => void;
  onSignOut: () => void;
  onUpdateProfile: (user: PublicUser) => void;
}

export function ProfileScreen({
  theme,
  progress,
  currentUser,
  onToggleTheme,
  onResetProgress,
  onReplayOnboarding,
  onOpenRegister,
  onSignOut,
  onUpdateProfile,
}: ProfileScreenProps) {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name ?? '');
  const [editEmail, setEditEmail] = useState(currentUser?.email ?? '');
  const [profileMessage, setProfileMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const rank = getSecurityRank(progress.totalXp);
  const allBadges = getAllBadges();
  const accuracy =
    progress.emailsAnalyzed > 0
      ? Math.round((progress.correctAnswers / progress.emailsAnalyzed) * 100)
      : 0;

  const categoryEntries = Object.entries(progress.categoryStats);

  const confirmReset = () => {
    Alert.alert(
      'Reset Progress?',
      'This will clear your XP, streaks, badges, and quiz history.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: onResetProgress },
      ]
    );
  };

  const confirmSignOut = () => {
    Alert.alert(
      'Sign Out?',
      'Your local session will be cleared. You can sign back in anytime with your email and password.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: onSignOut },
      ]
    );
  };

  const handleSaveProfile = async () => {
    if (!currentUser) {
      return;
    }
    setProfileMessage(null);
    const result = await updateLocalProfile(
      currentUser.email,
      editName,
      editEmail
    );
    if (!result.ok || !result.user) {
      setProfileMessage({
        type: 'error',
        text: result.error ?? 'Could not update profile.',
      });
      return;
    }
    onUpdateProfile(result.user);
    setIsEditingProfile(false);
    setProfileMessage({
      type: 'success',
      text: 'Profile updated locally.',
    });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: theme.textPrimary }]}>
        Analyst Profile
      </Text>

      {/* Rank Summary */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.rankHeader}>
          <View style={[styles.avatarCircle, { backgroundColor: theme.primarySoft }]}>
            <Ionicons name="shield-checkmark" size={28} color={theme.primary} />
          </View>
          <View style={styles.rankMeta}>
            <Text style={[styles.rankTitle, { color: theme.textPrimary }]}>
              {currentUser ? currentUser.name : rank.title}
            </Text>
            <Text style={[styles.rankSub, { color: theme.textMuted }]}>
              {currentUser ? `${currentUser.email} • ` : ''}
              {rank.title} ({progress.totalXp} XP)
            </Text>
          </View>
          {currentUser ? (
            <TouchableOpacity
              style={[
                styles.editProfileBtn,
                { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
              ]}
              onPress={() => {
                setEditName(currentUser.name);
                setEditEmail(currentUser.email);
                setProfileMessage(null);
                setIsEditingProfile((prev) => !prev);
              }}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isEditingProfile ? 'close' : 'create-outline'}
                size={16}
                color={theme.primary}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        {profileMessage ? (
          <View
            style={[
              styles.profileMsgBox,
              {
                backgroundColor:
                  profileMessage.type === 'success'
                    ? theme.successSoft
                    : theme.dangerSoft,
                borderColor:
                  profileMessage.type === 'success'
                    ? theme.success
                    : theme.danger,
              },
            ]}
          >
            <Text
              style={[
                styles.profileMsgText,
                {
                  color:
                    profileMessage.type === 'success'
                      ? theme.success
                      : theme.danger,
                },
              ]}
            >
              {profileMessage.text}
            </Text>
          </View>
        ) : null}

        {isEditingProfile && currentUser ? (
          <View style={styles.editForm}>
            <TextInput
              style={[
                styles.editInput,
                {
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                },
              ]}
              value={editName}
              onChangeText={setEditName}
              placeholder="Full Name"
              placeholderTextColor={theme.textMuted}
            />
            <TextInput
              style={[
                styles.editInput,
                {
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                },
              ]}
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="Email Address"
              placeholderTextColor={theme.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={[styles.saveProfileBtn, { backgroundColor: theme.primary }]}
              onPress={() => {
                void handleSaveProfile();
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.saveProfileText}>Save Profile</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <Text style={[styles.metricValue, { color: theme.success }]}>
              {accuracy}%
            </Text>
            <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
              Accuracy
            </Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={[styles.metricValue, { color: theme.warning }]}>
              {progress.currentStreak}
            </Text>
            <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
              Current Streak
            </Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={[styles.metricValue, { color: theme.primary }]}>
              {progress.bestStreak}
            </Text>
            <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
              Best Streak
            </Text>
          </View>
        </View>
      </View>

      {/* Category Breakdown */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Accuracy by Category
        </Text>
        {categoryEntries.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            Complete a quiz to see your category accuracy breakdown.
          </Text>
        ) : (
          categoryEntries.map(([category, stat]) => {
            const pct =
              stat.attempted > 0
                ? Math.round((stat.correct / stat.attempted) * 100)
                : 0;
            const handleSaveProfile = async () => {
    if (!currentUser) {
      return;
    }
    setProfileMessage(null);
    const result = await updateLocalProfile(
      currentUser.email,
      editName,
      editEmail
    );
    if (!result.ok || !result.user) {
      setProfileMessage({
        type: 'error',
        text: result.error ?? 'Could not update profile.',
      });
      return;
    }
    onUpdateProfile(result.user);
    setIsEditingProfile(false);
    setProfileMessage({
      type: 'success',
      text: 'Profile updated locally.',
    });
  };

  return (
              <View key={category} style={styles.catRow}>
                <View style={styles.catLabelRow}>
                  <Text style={[styles.catName, { color: theme.textPrimary }]}>
                    {category}
                  </Text>
                  <Text style={[styles.catPct, { color: theme.textMuted }]}>
                    {stat.correct}/{stat.attempted} ({pct}%)
                  </Text>
                </View>
                <View
                  style={[styles.catTrack, { backgroundColor: theme.surfaceElevated }]}
                >
                  <View
                    style={[
                      styles.catFill,
                      {
                        backgroundColor: pct >= 70 ? theme.success : theme.warning,
                        width: `${pct}%`,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Badges */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Badges ({progress.unlockedBadges.length}/{allBadges.length})
        </Text>
        <View style={styles.badgesGrid}>
          {allBadges.map((badge) => {
            const unlocked = progress.unlockedBadges.includes(badge.id);
            const handleSaveProfile = async () => {
    if (!currentUser) {
      return;
    }
    setProfileMessage(null);
    const result = await updateLocalProfile(
      currentUser.email,
      editName,
      editEmail
    );
    if (!result.ok || !result.user) {
      setProfileMessage({
        type: 'error',
        text: result.error ?? 'Could not update profile.',
      });
      return;
    }
    onUpdateProfile(result.user);
    setIsEditingProfile(false);
    setProfileMessage({
      type: 'success',
      text: 'Profile updated locally.',
    });
  };

  return (
              <View
                key={badge.id}
                style={[
                  styles.badgeTile,
                  {
                    backgroundColor: unlocked
                      ? theme.primarySoft
                      : theme.surfaceElevated,
                    borderColor: unlocked ? theme.primary : theme.border,
                    opacity: unlocked ? 1 : 0.55,
                  },
                ]}
              >
                <Ionicons
                  name={badge.icon as keyof typeof Ionicons.glyphMap}
                  size={22}
                  color={unlocked ? theme.primary : theme.textMuted}
                />
                <Text style={[styles.badgeTitle, { color: theme.textPrimary }]}>
                  {badge.title}
                </Text>
                <Text style={[styles.badgeDesc, { color: theme.textMuted }]}>
                  {badge.description}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Preferences */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Preferences
        </Text>
        <View style={styles.prefRow}>
          <View>
            <Text style={[styles.prefLabel, { color: theme.textPrimary }]}>
              Dark Theme
            </Text>
            <Text style={[styles.prefSub, { color: theme.textMuted }]}>
              Switch between dark and light mode
            </Text>
          </View>
          <Switch
            value={progress.themeMode === 'dark'}
            onValueChange={onToggleTheme}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor="#FFFFFF"
          />
        </View>

        <TouchableOpacity
          style={[
            styles.replayBtn,
            { backgroundColor: theme.primarySoft, borderColor: theme.primary },
          ]}
          onPress={currentUser ? confirmSignOut : onOpenRegister}
          activeOpacity={0.8}
        >
          <Ionicons
            name={currentUser ? 'log-out-outline' : 'person-add-outline'}
            size={16}
            color={theme.primary}
          />
          <Text style={[styles.replayBtnText, { color: theme.primary }]}>
            {currentUser ? 'Sign Out of Local Account' : 'Create Local Account'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.replayBtn,
            { backgroundColor: theme.primarySoft, borderColor: theme.primary },
          ]}
          onPress={onReplayOnboarding}
          activeOpacity={0.8}
        >
          <Ionicons name="compass-outline" size={16} color={theme.primary} />
          <Text style={[styles.replayBtnText, { color: theme.primary }]}>
            Replay Onboarding Tour
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.resetBtn,
            { backgroundColor: theme.dangerSoft, borderColor: theme.danger },
          ]}
          onPress={confirmReset}
          activeOpacity={0.8}
        >
          <Ionicons name="trash-outline" size={16} color={theme.danger} />
          <Text style={[styles.resetBtnText, { color: theme.danger }]}>
            Reset All Progress
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 14,
    paddingBottom: 28,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  rankHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankMeta: {
    flex: 1,
    gap: 2,
  },
  editProfileBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileMsgBox: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  profileMsgText: {
    fontSize: 12,
    fontWeight: '600',
  },
  editForm: {
    gap: 8,
  },
  editInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  saveProfileBtn: {
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveProfileText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  rankTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  rankSub: {
    fontSize: 12,
  },
  metricsRow: {
    flexDirection: 'row',
    paddingTop: 6,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  metricLabel: {
    fontSize: 11,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 13,
  },
  catRow: {
    gap: 5,
  },
  catLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  catName: {
    fontSize: 13,
    fontWeight: '600',
  },
  catPct: {
    fontSize: 12,
  },
  catTrack: {
    height: 7,
    borderRadius: 999,
    overflow: 'hidden',
  },
  catFill: {
    height: '100%',
    borderRadius: 999,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  badgeTile: {
    width: '48%',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 5,
  },
  badgeTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  badgeDesc: {
    fontSize: 11,
    lineHeight: 15,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  prefLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  prefSub: {
    fontSize: 12,
  },
  replayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 4,
  },
  replayBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 4,
  },
  resetBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
