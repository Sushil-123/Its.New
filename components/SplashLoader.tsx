import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  interpolate,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import COLORS from "@/constants/colors";

const { width, height } = Dimensions.get("window");

interface Props {
  onDone: () => void;
}

function HeartShape({ color, size }: { color: string; size: number }) {
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={[
          styles.heartLeft,
          { backgroundColor: color, width: size * 0.6, height: size * 0.6, borderRadius: size * 0.3, top: 0, left: 0 },
        ]}
      />
      <View
        style={[
          styles.heartRight,
          { backgroundColor: color, width: size * 0.6, height: size * 0.6, borderRadius: size * 0.3, top: 0, left: size * 0.4 },
        ]}
      />
      <View
        style={[
          styles.heartBottom,
          {
            backgroundColor: color,
            width: size,
            height: size * 0.8,
            top: size * 0.2,
            left: 0,
            transform: [{ rotate: "45deg" }],
          },
        ]}
      />
    </View>
  );
}

export function SplashLoader({ onDone }: Props) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const logoOpacity = useSharedValue(0);
  const tagOpacity = useSharedValue(0);
  const pulse = useSharedValue(1);
  const containerOpacity = useSharedValue(1);

  const heart1Scale = useSharedValue(0);
  const heart1Rotate = useSharedValue(-20);
  const heart2Scale = useSharedValue(0);
  const heart2Rotate = useSharedValue(20);
  const glowScale = useSharedValue(0.8);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 300 });

    heart1Scale.value = withDelay(300, withTiming(1, { duration: 600, easing: Easing.out(Easing.back(1.5)) }));
    heart1Rotate.value = withDelay(300, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));

    heart2Scale.value = withDelay(500, withTiming(1, { duration: 600, easing: Easing.out(Easing.back(1.5)) }));
    heart2Rotate.value = withDelay(500, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));

    logoOpacity.value = withDelay(900, withTiming(1, { duration: 500 }));
    tagOpacity.value = withDelay(1200, withTiming(1, { duration: 500 }));

    glowScale.value = withDelay(700, withRepeat(
      withSequence(
        withTiming(1.15, { duration: 1200, easing: Easing.inOut(Easing.sine) }),
        withTiming(0.85, { duration: 1200, easing: Easing.inOut(Easing.sine) })
      ),
      -1,
      true
    ));

    pulse.value = withDelay(800, withRepeat(
      withSequence(
        withTiming(1.06, { duration: 900, easing: Easing.inOut(Easing.sine) }),
        withTiming(0.96, { duration: 900, easing: Easing.inOut(Easing.sine) })
      ),
      -1,
      true
    ));

    const timer = setTimeout(() => {
      containerOpacity.value = withTiming(0, { duration: 600 }, (finished) => {
        if (finished) runOnJS(onDone)();
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
  }));

  const bgOpacityStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const heart1Style = useAnimatedStyle(() => ({
    transform: [
      { scale: heart1Scale.value },
      { rotate: `${heart1Rotate.value}deg` },
    ],
  }));

  const heart2Style = useAnimatedStyle(() => ({
    transform: [
      { scale: heart2Scale.value },
      { rotate: `${heart2Rotate.value}deg` },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
    opacity: interpolate(glowScale.value, [0.85, 1.15], [0.3, 0.6]),
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ translateY: interpolate(logoOpacity.value, [0, 1], [10, 0]) }],
  }));

  const tagStyle = useAnimatedStyle(() => ({
    opacity: tagOpacity.value,
    transform: [{ translateY: interpolate(tagOpacity.value, [0, 1], [8, 0]) }],
  }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <LinearGradient
        colors={["#0A0E1A", "#0D1525", "#0A0E1A"]}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.glowContainer, glowStyle]}>
        <LinearGradient
          colors={["transparent", COLORS.accentGlow, "transparent"]}
          style={styles.glow}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
      </Animated.View>

      <Animated.View style={[styles.heartsContainer, pulseStyle]}>
        <Animated.View style={[styles.heart1, heart1Style]}>
          <LinearGradient
            colors={[COLORS.accent, "#C9274D"]}
            style={styles.heartGrad}
          >
            <View style={styles.heartInner} />
          </LinearGradient>
        </Animated.View>

        <Animated.View style={[styles.heart2, heart2Style]}>
          <LinearGradient
            colors={["#F4A0B5", "#E8547A"]}
            style={styles.heartGrad2}
          >
            <View style={styles.heartInner2} />
          </LinearGradient>
        </Animated.View>
      </Animated.View>

      <Animated.Text style={[styles.logo, logoStyle]}>JeLih</Animated.Text>
      <Animated.Text style={[styles.tagline, tagStyle]}>Your private space</Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
  },
  glowContainer: {
    position: "absolute",
    width: 300,
    height: 300,
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    width: 300,
    height: 300,
    borderRadius: 150,
  },
  heartsContainer: {
    width: 120,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
  },
  heart1: {
    position: "absolute",
    left: 0,
    top: 10,
    width: 80,
    height: 72,
  },
  heart2: {
    position: "absolute",
    right: 0,
    top: 0,
    width: 80,
    height: 72,
    opacity: 0.85,
  },
  heartGrad: {
    width: 80,
    height: 72,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    transform: [{ rotate: "45deg" }],
    overflow: "hidden",
  },
  heartGrad2: {
    width: 80,
    height: 72,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    transform: [{ rotate: "45deg" }],
    overflow: "hidden",
  },
  heartInner: {
    flex: 1,
    backgroundColor: "transparent",
  },
  heartInner2: {
    flex: 1,
    backgroundColor: "transparent",
  },
  heartLeft: {
    position: "absolute",
  },
  heartRight: {
    position: "absolute",
  },
  heartBottom: {
    position: "absolute",
  },
  logo: {
    fontSize: 42,
    fontFamily: "Inter_700Bold",
    color: COLORS.text,
    letterSpacing: 2,
    marginTop: 8,
  },
  tagline: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: COLORS.textSecondary,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginTop: 8,
  },
});
