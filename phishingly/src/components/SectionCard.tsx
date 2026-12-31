import React, { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { AppTheme } from '../theme/colors';

interface SectionCardProps {
  theme: AppTheme;
  children: ReactNode;
  borderColor?: string;
  style?: StyleProp<ViewStyle>;
}

export function SectionCard({
  theme,
  children,
  borderColor,
  style,
}: SectionCardProps) {
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: borderColor ?? theme.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
});
