import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppTheme } from '../theme/colors';

interface StatCardProps {
  value: string | number;
  label: string;
  valueColor: string;
  theme: AppTheme;
}

export function StatCard({ value, label, valueColor, theme }: StatCardProps) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
      <Text style={[styles.label, { color: theme.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 4,
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
});
