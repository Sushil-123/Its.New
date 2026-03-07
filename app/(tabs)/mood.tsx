import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  TextInput,
  Modal,
  Platform,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeInDown,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useApp, Mood, MoodEntry } from "@/context/AppContext";

const MOODS: { key: Mood; label: string; icon: string; color: string }[] = [
  { key: "happy", label: "Happy", icon: "sunny", color: "#FFD700" },
  { key: "in_love", label: "In Love", icon: "heart", color: "#E8547A" },
  { key: "excited", label: "Excited", icon: "flash", color: "#FF6B35" },
  { key: "peaceful", label: "Peaceful", icon: "leaf", color: "#4ECDC4" },
  { key: "tired", label: "Tired", icon: "moon", color: "#8899BB" },
  { key: "anxious", label: "Anxious", icon: "alert-circle", color: "#FFB347" },
  { key: "sad", label: "Sad", icon: "rainy", color: "#6B8CFF" },
];

function getMoodConfig(mood: Mood) {
  return MOODS.find((m) => m.key === mood) || MOODS[0];
}

function MoodButton({ mood, selected, onPress, COLORS, styles }: { mood: typeof MOODS[0]; selected: boolean; onPress: () => void; COLORS: any; styles: any }) {
  const scale = useSharedValue(1);
  const s = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = () => {
    scale.value = withSpring(0.88, { damping: 10 }, () => {
      scale.value = withSpring(1, { damping: 8 });
    });
    onPress();
  };

  return (
    <Animated.View style={s}>
      <Pressable onPress={handlePress}>
        <LinearGradient
          colors={selected ? [mood.color + "33", mood.color + "22"] : [COLORS.bgCard, COLORS.bgCard]}
          style={[styles.moodBtn, selected && { borderColor: mood.color }]}
        >
          <Ionicons name={mood.icon as any} size={28} color={selected ? mood.color : COLORS.textMuted} />
          <Text style={[styles.moodBtnLabel, selected && { color: mood.color }]}>{mood.label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

function MoodHistoryItem({ entry, COLORS, styles }: { entry: MoodEntry; COLORS: any; styles: any }) {
  const config = getMoodConfig(entry.mood);
  const date = new Date(entry.timestamp);
  const time = date.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <Animated.View entering={FadeInDown.duration(300)} style={styles.historyItem}>
      <View style={[styles.historyIcon, { backgroundColor: config.color + "22" }]}>
        <Ionicons name={config.icon as any} size={20} color={config.color} />
      </View>
      <View style={styles.historyText}>
        <Text style={styles.historyMood}>{config.label}</Text>
        {entry.note ? <Text style={styles.historyNote}>{entry.note}</Text> : null}
        <Text style={styles.historyTime}>{time}</Text>
      </View>
    </Animated.View>
  );
}

export default function MoodScreen() {
  const insets = useSafeAreaInsets();
  const { state, COLORS, setMood, getMyCurrentMood, getPartnerCurrentMood } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [note, setNote] = useState("");

  const myMood = getMyCurrentMood();
  const partnerMood = getPartnerCurrentMood();

  const topPadding = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const handleSetMood = () => {
    if (!selectedMood) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setMood(selectedMood, note.trim() || undefined);
    setNote("");
    setSelectedMood(null);
    setShowModal(false);
  };

  const myHistory = state.moods.filter((m) => m.userId === state.userId).slice(0, 20);

  const styles = getStyles(COLORS);

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <LinearGradient colors={state.theme === 'dark' ? ["#0A0E1A", "#0D1525"] : ["#F5F7FA", "#E5E7EB"]} style={StyleSheet.absoluteFill} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mood</Text>
        <Text style={styles.headerSub}>How are you feeling today?</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, { paddingBottom: bottomPadding + 16 }]}>
        <View style={styles.moodCards}>
          <View style={styles.moodCard}>
            <LinearGradient colors={state.theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={styles.moodCardInner}>
              <View style={styles.moodCardHeader}>
                <Ionicons name="person" size={14} color={COLORS.accent} />
                <Text style={styles.moodCardLabel}>You</Text>
              </View>
              {myMood ? (
                <View style={styles.moodDisplay}>
                  <View style={[styles.bigMoodIcon, { backgroundColor: getMoodConfig(myMood.mood).color + "22" }]}>
                    <Ionicons name={getMoodConfig(myMood.mood).icon as any} size={36} color={getMoodConfig(myMood.mood).color} />
                  </View>
                  <Text style={styles.bigMoodLabel}>{getMoodConfig(myMood.mood).label}</Text>
                  {myMood.note ? <Text style={styles.moodNoteDisplay}>{myMood.note}</Text> : null}
                </View>
              ) : (
                <View style={styles.moodPlaceholder}>
                  <Ionicons name="add-circle-outline" size={32} color={COLORS.textMuted} />
                  <Text style={styles.moodPlaceholderText}>Set your mood</Text>
                </View>
              )}
              <Pressable style={styles.updateMoodBtn} onPress={() => setShowModal(true)}>
                <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.updateMoodBtnGrad}>
                  <Text style={styles.updateMoodBtnText}>{myMood ? "Update" : "Set Mood"}</Text>
                </LinearGradient>
              </Pressable>
            </LinearGradient>
          </View>

          <View style={styles.moodCard}>
            <LinearGradient colors={state.theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={styles.moodCardInner}>
              <View style={styles.moodCardHeader}>
                <Ionicons name="heart" size={14} color={COLORS.accentSoft} />
                <Text style={styles.moodCardLabel}>{state.partnerProfile?.nickname || "Partner"}</Text>
              </View>
              {partnerMood ? (
                <View style={styles.moodDisplay}>
                  <View style={[styles.bigMoodIcon, { backgroundColor: getMoodConfig(partnerMood.mood).color + "22" }]}>
                    <Ionicons name={getMoodConfig(partnerMood.mood).icon as any} size={36} color={getMoodConfig(partnerMood.mood).color} />
                  </View>
                  <Text style={styles.bigMoodLabel}>{getMoodConfig(partnerMood.mood).label}</Text>
                </View>
              ) : (
                <View style={styles.moodPlaceholder}>
                  <Ionicons name="heart-outline" size={32} color={COLORS.textMuted} />
                  <Text style={styles.moodPlaceholderText}>
                    {state.partnerId ? "No update yet" : "Not connected"}
                  </Text>
                </View>
              )}
            </LinearGradient>
          </View>
        </View>

        {myHistory.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>Your Mood History</Text>
            {myHistory.map((entry) => (
              <MoodHistoryItem key={entry.id} entry={entry} COLORS={COLORS} styles={styles} />
            ))}
          </View>
        )}
      </ScrollView>

      <Modal visible={showModal} animationType="slide" transparent onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { paddingBottom: Math.max(insets.bottom, 24) }]}>
            <LinearGradient colors={state.theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={[StyleSheet.absoluteFill, { borderRadius: 24 }]} />

            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>How are you feeling?</Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.moodGrid}>
                {MOODS.map((mood) => (
                  <MoodButton
                    key={mood.key}
                    mood={mood}
                    selected={selectedMood === mood.key}
                    onPress={() => setSelectedMood(mood.key)}
                    COLORS={COLORS}
                    styles={styles}
                  />
                ))}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Add a note (optional)</Text>
                <TextInput
                  style={[styles.input, styles.textarea]}
                  value={note}
                  onChangeText={setNote}
                  placeholder="What's on your mind?"
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <Pressable
                style={[styles.submitBtn, !selectedMood && styles.submitBtnDisabled]}
                onPress={handleSetMood}
                disabled={!selectedMood}
              >
                <LinearGradient
                  colors={selectedMood ? [COLORS.accent, "#C9274D"] : [COLORS.bgElevated, COLORS.bgElevated]}
                  style={styles.submitBtnGrad}
                >
                  <Text style={[styles.submitBtnText, !selectedMood && { color: COLORS.textMuted }]}>
                    Share Mood
                  </Text>
                </LinearGradient>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const getStyles = (COLORS: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: COLORS.text },
  headerSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: COLORS.textMuted, marginTop: 2 },
  scroll: { padding: 16, gap: 20 },
  moodCards: { flexDirection: "row", gap: 12 },
  moodCard: { flex: 1, borderRadius: 16, overflow: "hidden" },
  moodCardInner: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    alignItems: "center",
  },
  moodCardHeader: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start" },
  moodCardLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: COLORS.textSecondary },
  moodDisplay: { alignItems: "center", gap: 8 },
  bigMoodIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  bigMoodLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: COLORS.text },
  moodNoteDisplay: { fontSize: 12, fontFamily: "Inter_400Regular", color: COLORS.textMuted, textAlign: "center" },
  moodPlaceholder: { alignItems: "center", gap: 8, paddingVertical: 16 },
  moodPlaceholderText: { fontSize: 13, fontFamily: "Inter_400Regular", color: COLORS.textMuted, textAlign: "center" },
  updateMoodBtn: { width: "100%" },
  updateMoodBtnGrad: { borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  updateMoodBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
  historySection: { gap: 10 },
  historyTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold", color: COLORS.text },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.bgCard,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  historyIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  historyText: { flex: 1 },
  historyMood: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: COLORS.text },
  historyNote: { fontSize: 13, fontFamily: "Inter_400Regular", color: COLORS.textSecondary, marginTop: 2 },
  historyTime: { fontSize: 12, fontFamily: "Inter_400Regular", color: COLORS.textMuted, marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    overflow: "hidden",
    maxHeight: "85%",
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: "center",
    marginBottom: 20,
  },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  modalTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: COLORS.text },
  moodGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 },
  moodBtn: {
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    gap: 6,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    minWidth: 80,
  },
  moodBtnLabel: { fontSize: 12, fontFamily: "Inter_500Medium", color: COLORS.textMuted },
  fieldGroup: { gap: 8, marginBottom: 16 },
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: 1 },
  input: { backgroundColor: COLORS.bgElevated, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, fontSize: 16, fontFamily: "Inter_400Regular", color: COLORS.text },
  textarea: { height: 90, textAlignVertical: "top" },
  submitBtn: { marginTop: 4, marginBottom: 8 },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnGrad: { borderRadius: 14, paddingVertical: 16, alignItems: "center" },
  submitBtnText: { fontSize: 17, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
