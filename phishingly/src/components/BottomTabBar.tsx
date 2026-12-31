import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/colors';
import { AppTab } from '../models';

interface BottomTabBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  theme: AppTheme;
}

const TAB_ITEMS: Array<{
  key: AppTab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}> = [
  { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'quiz', label: 'Quiz', icon: 'mail-unread-outline', activeIcon: 'mail-unread' },
  { key: 'examples', label: 'Examples', icon: 'albums-outline', activeIcon: 'albums' },
  { key: 'learn', label: 'Learn', icon: 'book-outline', activeIcon: 'book' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

export function BottomTabBar({ activeTab, onSelectTab, theme }: BottomTabBarProps) {
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.tabBar,
          borderTopColor: theme.border,
        },
      ]}
    >
      {TAB_ITEMS.map((item) => {
        const isActive = activeTab === item.key;
        const color = isActive ? theme.primary : theme.textMuted;
        return (
          <TouchableOpacity
            key={item.key}
            style={styles.tabButton}
            onPress={() => onSelectTab(item.key)}
            activeOpacity={0.75}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Ionicons
              name={isActive ? item.activeIcon : item.icon}
              size={22}
              color={color}
            />
            <Text style={[styles.label, { color }]}>{item.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingBottom: 10,
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
});
