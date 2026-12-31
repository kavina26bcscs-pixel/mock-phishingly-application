import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PhishinglyLogoProps {
  size?: number;
  accentColor?: string;
  secondaryColor?: string;
}

export function PhishinglyLogo({
  size = 96,
  accentColor = '#38BDF8',
  secondaryColor = '#10B981',
}: PhishinglyLogoProps) {
  const outerSize = size;
  const innerSize = Math.round(size * 0.74);
  const iconSize = Math.round(size * 0.42);
  const badgeSize = Math.round(size * 0.3);

  return (
    <View
      style={[
        styles.outerRing,
        {
          width: outerSize,
          height: outerSize,
          borderRadius: outerSize / 2,
          borderColor: 'rgba(56, 189, 248, 0.32)',
          backgroundColor: 'rgba(56, 189, 248, 0.08)',
        },
      ]}
    >
      <View
        style={[
          styles.innerShield,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
            borderColor: accentColor,
            backgroundColor: '#0F172A',
          },
        ]}
      >
        <Ionicons name="shield-checkmark" size={iconSize} color={accentColor} />
        <View
          style={[
            styles.cornerBadge,
            {
              width: badgeSize,
              height: badgeSize,
              borderRadius: badgeSize / 2,
              backgroundColor: '#070D19',
              borderColor: secondaryColor,
            },
          ]}
        >
          <Ionicons
            name="mail-unread"
            size={Math.round(badgeSize * 0.56)}
            color={secondaryColor}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerRing: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  innerShield: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  cornerBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
