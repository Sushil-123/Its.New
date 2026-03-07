import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  TextInput,
  Modal,
  ScrollView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useApp, Memory } from "@/context/AppContext";

function MemoryCard({ memory, onDelete, COLORS, styles, theme }: { memory: Memory; onDelete: () => void; COLORS: any; styles: any; theme: 'dark' | 'light' }) {
  const date = new Date(memory.date);
  const formattedDate = date.toLocaleDateString([], { year: "numeric", month: "long", day: "numeric" });

  return (
    <Animated.View entering={FadeInDown.duration(350).springify()} style={styles.memoryCard}>
      <LinearGradient
        colors={theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]}
        style={styles.memoryCardInner}
      >
        <View style={styles.memoryHeader}>
          <View style={styles.memoryDateBadge}>
            <Ionicons name="calendar" size={12} color={COLORS.accent} />
            <Text style={styles.memoryDate}>{formattedDate}</Text>
          </View>
          <Pressable onPress={onDelete} hitSlop={10}>
            <Ionicons name="trash-outline" size={16} color={COLORS.textMuted} />
          </Pressable>
        </View>

        <Text style={styles.memoryTitle}>{memory.title}</Text>
        {memory.note ? (
          <Text style={styles.memoryNote}>{memory.note}</Text>
        ) : null}

        <View style={styles.memoryFooter}>
          <View style={styles.memoryIconRow}>
            <Ionicons name="heart" size={14} color={COLORS.accentSoft} />
            <Text style={styles.memoryFooterText}>Shared memory</Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

export default function MemoriesScreen() {
  const insets = useSafeAreaInsets();
  const { state, COLORS, addMemory, deleteMemory } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [dateStr, setDateStr] = useState(new Date().toISOString().slice(0, 10));

  const topPadding = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const styles = getStyles(COLORS);

  const handleAdd = () => {
    if (!title.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addMemory({
      title: title.trim(),
      note: note.trim(),
      date: new Date(dateStr || new Date().toISOString().slice(0, 10)).getTime(),
    });
    setTitle("");
    setNote("");
    setDateStr(new Date().toISOString().slice(0, 10));
    setShowModal(false);
  };

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <LinearGradient colors={state.theme === 'dark' ? ["#0A0E1A", "#0D1525"] : ["#F5F7FA", "#E5E7EB"]} style={StyleSheet.absoluteFill} />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Memories</Text>
          <Text style={styles.headerSub}>{state.memories.length} shared moments</Text>
        </View>
        <Pressable
          style={styles.addBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowModal(true);
          }}
        >
          <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.addBtnGrad}>
            <Ionicons name="add" size={22} color="#fff" />
          </LinearGradient>
        </Pressable>
      </View>

      {state.memories.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIconWrap}>
            <LinearGradient colors={[COLORS.accentDim, "transparent"]} style={styles.emptyGlow} />
            <Ionicons name="heart-circle" size={64} color={COLORS.accentDim} />
          </View>
          <Text style={styles.emptyTitle}>No memories yet</Text>
          <Text style={styles.emptyDesc}>Start capturing your shared moments together</Text>
          <Pressable style={styles.emptyBtn} onPress={() => setShowModal(true)}>
            <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.emptyBtnGrad}>
              <Ionicons name="add" size={18} color="#fff" />
              <Text style={styles.emptyBtnText}>Add First Memory</Text>
            </LinearGradient>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={state.memories}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => (
            <MemoryCard
              memory={item}
              onDelete={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                deleteMemory(item.id);
              }}
              COLORS={COLORS}
              styles={styles}
              theme={state.theme}
            />
          )}
          contentContainerStyle={[styles.list, { paddingBottom: bottomPadding + 16 }]}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal visible={showModal} animationType="slide" transparent onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { paddingBottom: Math.max(insets.bottom, 24) }]}>
            <LinearGradient colors={state.theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={[StyleSheet.absoluteFill, { borderRadius: 24 }]} />

            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Memory</Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalForm}>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Title *</Text>
                  <TextInput
                    style={styles.input}
                    value={title}
                    onChangeText={setTitle}
                    placeholder="What's this memory about?"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="sentences"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Note</Text>
                  <TextInput
                    style={[styles.input, styles.textarea]}
                    value={note}
                    onChangeText={setNote}
                    placeholder="Describe this moment..."
                    placeholderTextColor={COLORS.textMuted}
                    multiline
                    numberOfLines={4}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Date</Text>
                  <TextInput
                    style={styles.input}
                    value={dateStr}
                    onChangeText={setDateStr}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="numeric"
                  />
                </View>

                <Pressable
                  style={[styles.submitBtn, !title.trim() && styles.submitBtnDisabled]}
                  onPress={handleAdd}
                  disabled={!title.trim()}
                >
                  <LinearGradient
                    colors={title.trim() ? [COLORS.accent, "#C9274D"] : [COLORS.bgElevated, COLORS.bgElevated]}
                    style={styles.submitBtnGrad}
                  >
                    <Ionicons name="heart" size={18} color={title.trim() ? "#fff" : COLORS.textMuted} />
                    <Text style={[styles.submitBtnText, !title.trim() && { color: COLORS.textMuted }]}>
                      Save Memory
                    </Text>
                  </LinearGradient>
                </Pressable>
              </View>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: COLORS.text,
  },
  headerSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
    marginTop: 2,
  },
  addBtn: {},
  addBtnGrad: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  list: { padding: 16, gap: 12 },
  memoryCard: { borderRadius: 16, overflow: "hidden" },
  memoryCardInner: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  memoryHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  memoryDateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.accentDim,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  memoryDate: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: COLORS.accentSoft,
  },
  memoryTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.text,
  },
  memoryNote: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  memoryFooter: {},
  memoryIconRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  memoryFooterText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 40,
  },
  emptyIconWrap: { alignItems: "center", justifyContent: "center" },
  emptyGlow: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  emptyTitle: {
    fontSize: 22,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  emptyDesc: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 260,
  },
  emptyBtn: { marginTop: 8 },
  emptyBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    overflow: "hidden",
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: "center",
    marginBottom: 20,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: COLORS.text,
  },
  modalForm: { gap: 16 },
  fieldGroup: { gap: 8 },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  input: {
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: COLORS.text,
  },
  textarea: { height: 100, textAlignVertical: "top" },
  submitBtn: { marginTop: 8 },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 16,
  },
  submitBtnText: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
