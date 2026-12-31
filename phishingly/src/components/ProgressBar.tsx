import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppTheme } from '../theme/colors';

interface ProgressBarProps {
  ratio: number;
  theme: AppTheme;
  fillColor?: string;
  height?: number;
}

export function ProgressBar({
  ratio,
  theme,
  fillColor,
  height = 8,
}: ProgressBarProps) {
  const clampedPct = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
  return (
    <View
      style={[
        styles.track,
        { backgroundColor: theme.surfaceElevated, height },
      ]}
    >
      <View
        style={[
          styles.fill,
          {
            backgroundColor: fillColor ?? theme.primary,
            width: `${clampedPct}%`,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
