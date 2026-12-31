import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PhishinglyLogo } from '../components/PhishinglyLogo';

interface SplashScreenProps {
  isDataReady: boolean;
  onFinish: () => void;
}

export function SplashScreen({ isDataReady, onFinish }: SplashScreenProps) {
  const logoScale = useRef(new Animated.Value(0.82)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(14)).current;
  const pulseScale = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.5)).current;
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const minTimerDone = useRef(false);
  const hasExited = useRef(false);

  const triggerExit = () => {
    if (hasExited.current) {
      return;
    }
    hasExited.current = true;
    Animated.timing(containerOpacity, {
      toValue: 0,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      onFinish();
    });
  };

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.parallel([
        Animated.timing(pulseScale, {
          toValue: 1.38,
          duration: 1400,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseOpacity, {
          toValue: 0,
          duration: 1400,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );

    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 7,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 420,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 380,
          useNativeDriver: true,
        }),
        Animated.timing(textTranslateY, {
          toValue: 0,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.timing(progressWidth, {
      toValue: 1,
      duration: 1350,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start();

    pulseLoop.start();

    const timer = setTimeout(() => {
      minTimerDone.current = true;
      if (isDataReady) {
        triggerExit();
      }
    }, 1500);

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
    };
  }, []);

  useEffect(() => {
    if (isDataReady && minTimerDone.current) {
      triggerExit();
    }
  }, [isDataReady]);

  const barWidth = progressWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['12%', '100%'],
  });

  return (
    <Animated.View style={[styles.container, { opacity: containerOpacity }]}>
      {/* Subtle Cybersecurity Radar Backdrop */}
      <View style={styles.radarRingLarge} />
      <View style={styles.radarRingMedium} />

      <View style={styles.centerBlock}>
        <View style={styles.logoContainer}>
          <Animated.View
            style={[
              styles.pulseRing,
              {
                transform: [{ scale: pulseScale }],
                opacity: pulseOpacity,
              },
            ]}
          />
          <Animated.View
            style={{
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            }}
          >
            <PhishinglyLogo size={108} />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.brandBlock,
            {
              opacity: textOpacity,
              transform: [{ translateY: textTranslateY }],
            },
          ]}
        >
          <View style={styles.badgeRow}>
            <Ionicons name="lock-closed" size={12} color="#38BDF8" />
            <Text style={styles.securityBadgeText}>PHISHING DEFENSE LAB</Text>
          </View>
          <Text style={styles.appName}>phishingly</Text>
          <Text style={styles.tagline}>
            Spot Phishing emails using interactive quizzes
          </Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <View style={styles.loaderTrack}>
          <Animated.View style={[styles.loaderFill, { width: barWidth }]} />
        </View>
        <Text style={styles.statusText}>
          {isDataReady ? 'Threat engine ready' : 'Loading local threat database...'}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#070D19',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 56,
    paddingHorizontal: 28,
    zIndex: 20,
  },
  radarRingLarge: {
    position: 'absolute',
    width: 360,
    height: 360,
    borderRadius: 180,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.08)',
    top: '22%',
  },
  radarRingMedium: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.09)',
    top: '29%',
  },
  centerBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
    borderColor: '#38BDF8',
  },
  brandBlock: {
    alignItems: 'center',
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderColor: 'rgba(56, 189, 248, 0.28)',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  securityBadgeText: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  appName: {
    color: '#F8FAFC',
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  tagline: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  footer: {
    width: '100%',
    maxWidth: 240,
    alignItems: 'center',
    gap: 10,
  },
  loaderTrack: {
    width: '100%',
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(148, 163, 184, 0.18)',
    overflow: 'hidden',
  },
  loaderFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#38BDF8',
  },
  statusText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
});
