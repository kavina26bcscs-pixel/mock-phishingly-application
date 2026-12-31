import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/colors';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  theme: AppTheme;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
}

export function PrimaryButton({
  label,
  onPress,
  theme,
  icon,
  iconPosition = 'left',
}: PrimaryButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: theme.primary }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {icon && iconPosition === 'left' ? (
        <Ionicons name={icon} size={19} color="#FFFFFF" />
      ) : null}
      <Text style={styles.label}>{label}</Text>
      {icon && iconPosition === 'right' ? (
        <Ionicons name={icon} size={19} color="#FFFFFF" />
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
