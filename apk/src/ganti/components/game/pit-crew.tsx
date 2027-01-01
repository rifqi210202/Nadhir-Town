// Sama dengan versi web. Kru di pinggir jalan ikut tertinggal saat mobilnya melaju.
import type { ComponentProps } from "react";
import { StyleSheet } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { PitSide as Side } from "asli:@/components/game/pit-crew";
import { jauh } from "../../../native/laju";

export * from "asli:@/components/game/pit-crew";
export function PitSide(p: ComponentProps<typeof Side>) { const move = useAnimatedStyle(() => ({ transform: [{ translateX: -Math.min(4000, jauh.value) }] })); return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, move]}><Side {...p} /></Animated.View>; }
