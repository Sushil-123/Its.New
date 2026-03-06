import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Modal,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import COLORS from "@/constants/colors";
import { useApp } from "@/context/AppContext";

function StatCard({ value, label, icon, color }: { value: string; label: string; icon: string; color: string }) {
  return (
    <Animated.View entering={FadeInDown.duration(400).springify()} style={styles.statCard}>
      <LinearGradient colors={["#111827", "#0F1A2E"]} style={styles.statCardInner}>
        <View style={[styles.statIcon, { backgroundColor: color + "22" }]}>
          <Ionicons name={icon as any} size={20} color={color} />
        </View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </LinearGradient>
    </Animated.View>
  );
}

function ProfileField({ icon, label, value }: { icon: string; label: string; value: string }) {
  if (!value) return null;
  return (
    <View style={styles.profileField}>
      <Ionicons name={icon as any} size={16} color={COLORS.accent} />
      <View style={styles.profileFieldText}>
        <Text style={styles.profileFieldLabel}>{label}</Text>
        <Text style={styles.profileFieldValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { state, updateProfile, enablePin, disablePin, generateInviteCode, pairWithCode } = useApp();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPairModal, setShowPairModal] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);

  const [editName, setEditName] = useState(state.profile.name);
  const [editNickname, setEditNickname] = useState(state.profile.nickname);
  const [editBirthday, setEditBirthday] = useState(state.profile.birthday);
  const [editBio, setEditBio] = useState(state.profile.bio);
  const [editFavorites, setEditFavorites] = useState(state.profile.favoriteThings);
  const [editRelStart, setEditRelStart] = useState(state.profile.relationshipStart);

  const [pairCode, setPairCode] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [pairMode, setPairMode] = useState<"generate" | "enter" | null>(null);
  const [pairError, setPairError] = useState("");

  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinError, setPinError] = useState("");

  const topPadding = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const { getDaysTogether, getNextAnniversary } = useApp();
  const daysTogether = getDaysTogether();
  const nextAnniversary = getNextAnniversary();

  const handleSaveProfile = () => {
    updateProfile({
      name: editName,
      nickname: editNickname,
      birthday: editBirthday,
      bio: editBio,
      favoriteThings: editFavorites,
      relationshipStart: editRelStart,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowEditModal(false);
  };

  const handleGenerateCode = () => {
    const code = generateInviteCode();
    setGeneratedCode(code);
    setPairMode("generate");
  };

  const handlePair = () => {
    if (pairCode.length !== 8) { setPairError("Enter an 8-character code"); return; }
    const ok = pairWithCode(pairCode.toUpperCase());
    if (ok) {
      setPairError("");
      setShowPairModal(false);
      setPairMode(null);
      setPairCode("");
    } else {
      setPairError("Invalid code. Try again.");
    }
  };

  const handleEnablePin = () => {
    if (newPin.length < 4) { setPinError("PIN must be at least 4 digits"); return; }
    if (newPin !== confirmPin) { setPinError("PINs do not match"); return; }
    enablePin(newPin);
    setNewPin(""); setConfirmPin(""); setPinError("");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowPinModal(false);
  };

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <LinearGradient colors={["#0A0E1A", "#0D1525"]} style={StyleSheet.absoluteFill} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Us</Text>
        <Pressable onPress={() => {
          setEditName(state.profile.name);
          setEditNickname(state.profile.nickname);
          setEditBirthday(state.profile.birthday);
          setEditBio(state.profile.bio);
          setEditFavorites(state.profile.favoriteThings);
          setEditRelStart(state.profile.relationshipStart);
          setShowEditModal(true);
        }}>
          <Ionicons name="pencil" size={20} color={COLORS.textSecondary} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, { paddingBottom: bottomPadding + 16 }]}>
        <View style={styles.coupleSection}>
          <View style={styles.avatarRow}>
            <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.bigAvatar}>
              <Text style={styles.bigAvatarLetter}>
                {state.profile.name ? state.profile.name[0].toUpperCase() : "?"}
              </Text>
            </LinearGradient>

            <View style={styles.heartBetween}>
              <Ionicons name="heart" size={28} color={COLORS.accent} />
            </View>

            <LinearGradient colors={["#4A5878", "#2D3A55"]} style={styles.bigAvatar}>
              <Text style={styles.bigAvatarLetter}>
                {state.partnerProfile?.name ? state.partnerProfile.name[0].toUpperCase() : "?"}
              </Text>
            </LinearGradient>
          </View>

          <Text style={styles.coupleNames}>
            {state.profile.nickname || state.profile.name || "You"} {"\u00B7"} {state.partnerProfile?.nickname || state.partnerProfile?.name || "Partner"}
          </Text>

          {state.profile.relationshipStart ? (
            <Text style={styles.relStart}>
              Together since {new Date(state.profile.relationshipStart).toLocaleDateString([], { year: "numeric", month: "long", day: "numeric" })}
            </Text>
          ) : null}
        </View>

        {state.profile.relationshipStart ? (
          <View style={styles.statsRow}>
            <StatCard
              value={daysTogether.toString()}
              label="Days Together"
              icon="heart"
              color={COLORS.accent}
            />
            <StatCard
              value={nextAnniversary.toString()}
              label="Days to Anniversary"
              icon="calendar"
              color={COLORS.success}
            />
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Profile</Text>
          <LinearGradient colors={["#111827", "#0F1A2E"]} style={styles.sectionCard}>
            <ProfileField icon="person" label="Name" value={state.profile.name} />
            <ProfileField icon="heart" label="Nickname" value={state.profile.nickname} />
            <ProfileField icon="calendar" label="Birthday" value={state.profile.birthday} />
            <ProfileField icon="chatbubble" label="Bio" value={state.profile.bio} />
            <ProfileField icon="star" label="Favorites" value={state.profile.favoriteThings} />
            {!state.profile.name && (
              <View style={styles.emptyProfile}>
                <Ionicons name="person-outline" size={32} color={COLORS.textMuted} />
                <Text style={styles.emptyProfileText}>Tap the pencil to edit your profile</Text>
              </View>
            )}
          </LinearGradient>
        </View>

        {state.partnerProfile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Partner Profile</Text>
            <LinearGradient colors={["#111827", "#0F1A2E"]} style={styles.sectionCard}>
              <ProfileField icon="person" label="Name" value={state.partnerProfile.name} />
              <ProfileField icon="heart" label="Nickname" value={state.partnerProfile.nickname} />
              <ProfileField icon="calendar" label="Birthday" value={state.partnerProfile.birthday} />
              <ProfileField icon="chatbubble" label="Bio" value={state.partnerProfile.bio} />
              <ProfileField icon="star" label="Favorites" value={state.partnerProfile.favoriteThings} />
            </LinearGradient>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Connection</Text>
          <LinearGradient colors={["#111827", "#0F1A2E"]} style={styles.sectionCard}>
            <View style={styles.connectionRow}>
              <Ionicons
                name={state.coupleId ? "checkmark-circle" : "close-circle"}
                size={20}
                color={state.coupleId ? COLORS.success : COLORS.textMuted}
              />
              <Text style={[styles.connectionText, { color: state.coupleId ? COLORS.success : COLORS.textMuted }]}>
                {state.coupleId ? "Partner connected" : "No partner connected"}
              </Text>
            </View>

            {!state.coupleId && (
              <Pressable style={styles.connectBtn} onPress={() => { setShowPairModal(true); setPairMode(null); }}>
                <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.connectBtnGrad}>
                  <Ionicons name="link" size={16} color="#fff" />
                  <Text style={styles.connectBtnText}>Connect with Partner</Text>
                </LinearGradient>
              </Pressable>
            )}

            <View style={styles.idRow}>
              <Text style={styles.idLabel}>Your ID</Text>
              <Text style={styles.idValue}>{state.userId.slice(0, 16)}...</Text>
            </View>
          </LinearGradient>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy</Text>
          <LinearGradient colors={["#111827", "#0F1A2E"]} style={styles.sectionCard}>
            <View style={styles.privacyRow}>
              <View style={styles.privacyLeft}>
                <Ionicons name="lock-closed" size={18} color={COLORS.accent} />
                <View>
                  <Text style={styles.privacyTitle}>App Lock</Text>
                  <Text style={styles.privacyDesc}>{state.isPinEnabled ? "PIN enabled" : "Tap to enable PIN"}</Text>
                </View>
              </View>
              <Pressable
                style={[styles.privacyToggle, state.isPinEnabled && styles.privacyToggleOn]}
                onPress={() => {
                  if (state.isPinEnabled) {
                    disablePin();
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  } else {
                    setNewPin(""); setConfirmPin(""); setPinError("");
                    setShowPinModal(true);
                  }
                }}
              >
                <View style={[styles.privacyThumb, state.isPinEnabled && styles.privacyThumbOn]} />
              </Pressable>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>

      <Modal visible={showEditModal} animationType="slide" transparent onRequestClose={() => setShowEditModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { paddingBottom: Math.max(insets.bottom, 24) }]}>
            <LinearGradient colors={["#111827", "#0F1A2E"]} style={[StyleSheet.absoluteFill, { borderRadius: 24 }]} />
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <Pressable onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalForm}>
                {[
                  { label: "Name", value: editName, set: setEditName, placeholder: "Your name" },
                  { label: "Nickname", value: editNickname, set: setEditNickname, placeholder: "Your nickname" },
                  { label: "Birthday (YYYY-MM-DD)", value: editBirthday, set: setEditBirthday, placeholder: "YYYY-MM-DD" },
                  { label: "Bio", value: editBio, set: setEditBio, placeholder: "About you...", multi: true },
                  { label: "Favorite Things", value: editFavorites, set: setEditFavorites, placeholder: "Coffee, sunsets, hiking...", multi: true },
                  { label: "Relationship Start (YYYY-MM-DD)", value: editRelStart, set: setEditRelStart, placeholder: "YYYY-MM-DD" },
                ].map((f) => (
                  <View key={f.label} style={styles.fieldGroup}>
                    <Text style={styles.label}>{f.label}</Text>
                    <TextInput
                      style={[styles.input, f.multi && styles.textarea]}
                      value={f.value}
                      onChangeText={f.set}
                      placeholder={f.placeholder}
                      placeholderTextColor={COLORS.textMuted}
                      multiline={f.multi}
                      numberOfLines={f.multi ? 3 : 1}
                    />
                  </View>
                ))}
                <Pressable style={styles.submitBtn} onPress={handleSaveProfile}>
                  <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.submitBtnGrad}>
                    <Text style={styles.submitBtnText}>Save</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={showPairModal} animationType="slide" transparent onRequestClose={() => setShowPairModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { paddingBottom: Math.max(insets.bottom, 24) }]}>
            <LinearGradient colors={["#111827", "#0F1A2E"]} style={[StyleSheet.absoluteFill, { borderRadius: 24 }]} />
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Connect Partner</Text>
              <Pressable onPress={() => setShowPairModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </Pressable>
            </View>
            {pairMode === null && (
              <View style={styles.modalForm}>
                <Pressable style={styles.optionCard} onPress={handleGenerateCode}>
                  <Ionicons name="qr-code" size={26} color={COLORS.accent} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.optionTitle}>Generate Code</Text>
                    <Text style={styles.optionDesc}>Share with your partner</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
                </Pressable>
                <Pressable style={styles.optionCard} onPress={() => setPairMode("enter")}>
                  <Ionicons name="key" size={26} color={COLORS.accentSoft} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.optionTitle}>Enter Code</Text>
                    <Text style={styles.optionDesc}>Use your partner's invite code</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
                </Pressable>
              </View>
            )}
            {pairMode === "generate" && (
              <View style={styles.modalForm}>
                <View style={styles.codeDisplay}>
                  <Text style={styles.codeLabel}>Invite Code</Text>
                  <Text style={styles.codeValue}>{generatedCode}</Text>
                  <Text style={styles.codeHint}>Share this with your partner</Text>
                </View>
                <Pressable style={styles.submitBtn} onPress={() => setShowPairModal(false)}>
                  <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.submitBtnGrad}>
                    <Text style={styles.submitBtnText}>Done</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            )}
            {pairMode === "enter" && (
              <View style={styles.modalForm}>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Partner's Code</Text>
                  <TextInput
                    style={[styles.input, { textAlign: "center", fontSize: 24, letterSpacing: 4, fontFamily: "Inter_700Bold" }]}
                    value={pairCode}
                    onChangeText={(t) => setPairCode(t.toUpperCase())}
                    placeholder="8-char code"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                    maxLength={8}
                  />
                </View>
                {pairError ? <Text style={styles.errorText}>{pairError}</Text> : null}
                <Pressable style={styles.submitBtn} onPress={handlePair}>
                  <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.submitBtnGrad}>
                    <Text style={styles.submitBtnText}>Pair</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>

      <Modal visible={showPinModal} animationType="slide" transparent onRequestClose={() => setShowPinModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { paddingBottom: Math.max(insets.bottom, 24) }]}>
            <LinearGradient colors={["#111827", "#0F1A2E"]} style={[StyleSheet.absoluteFill, { borderRadius: 24 }]} />
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Set App PIN</Text>
              <Pressable onPress={() => setShowPinModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </Pressable>
            </View>
            <View style={styles.modalForm}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>New PIN</Text>
                <TextInput
                  style={[styles.input, { textAlign: "center", letterSpacing: 6, fontSize: 22 }]}
                  value={newPin}
                  onChangeText={setNewPin}
                  placeholder="····"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  secureTextEntry
                  maxLength={8}
                />
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Confirm PIN</Text>
                <TextInput
                  style={[styles.input, { textAlign: "center", letterSpacing: 6, fontSize: 22 }]}
                  value={confirmPin}
                  onChangeText={setConfirmPin}
                  placeholder="····"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  secureTextEntry
                  maxLength={8}
                />
              </View>
              {pinError ? <Text style={styles.errorText}>{pinError}</Text> : null}
              <Pressable style={styles.submitBtn} onPress={handleEnablePin}>
                <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.submitBtnGrad}>
                  <Text style={styles.submitBtnText}>Enable PIN</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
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
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: COLORS.text },
  scroll: { padding: 16, gap: 20 },
  coupleSection: { alignItems: "center", gap: 10, paddingVertical: 16 },
  avatarRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  bigAvatar: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  bigAvatarLetter: { fontSize: 32, fontFamily: "Inter_700Bold", color: "#fff" },
  heartBetween: {},
  coupleNames: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: COLORS.text },
  relStart: { fontSize: 13, fontFamily: "Inter_400Regular", color: COLORS.textMuted },
  statsRow: { flexDirection: "row", gap: 12 },
  statCard: { flex: 1, borderRadius: 14, overflow: "hidden" },
  statCardInner: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    gap: 8,
  },
  statIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 28, fontFamily: "Inter_700Bold", color: COLORS.text },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular", color: COLORS.textMuted, textAlign: "center" },
  section: { gap: 10 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold", color: COLORS.text, marginLeft: 2 },
  sectionCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  profileField: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  profileFieldText: { flex: 1 },
  profileFieldLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 0.8 },
  profileFieldValue: { fontSize: 15, fontFamily: "Inter_400Regular", color: COLORS.text, marginTop: 2, lineHeight: 22 },
  emptyProfile: { alignItems: "center", gap: 8, paddingVertical: 16 },
  emptyProfileText: { fontSize: 14, fontFamily: "Inter_400Regular", color: COLORS.textMuted, textAlign: "center" },
  connectionRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  connectionText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  connectBtn: { marginTop: 4 },
  connectBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 10, paddingVertical: 12 },
  connectBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
  idRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  idLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: COLORS.textMuted },
  idValue: { fontSize: 12, fontFamily: "Inter_400Regular", color: COLORS.textMuted, letterSpacing: 1 },
  privacyRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  privacyLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  privacyTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: COLORS.text },
  privacyDesc: { fontSize: 12, fontFamily: "Inter_400Regular", color: COLORS.textMuted, marginTop: 2 },
  privacyToggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  privacyToggleOn: { backgroundColor: COLORS.accentDim, borderColor: COLORS.accent },
  privacyThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.textMuted,
  },
  privacyThumbOn: { backgroundColor: COLORS.accent, alignSelf: "flex-end" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.75)", justifyContent: "flex-end" },
  modalContainer: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, overflow: "hidden" },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border, alignSelf: "center", marginBottom: 20 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  modalTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: COLORS.text },
  modalForm: { gap: 16 },
  fieldGroup: { gap: 8 },
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: 1 },
  input: { backgroundColor: COLORS.bgElevated, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, fontSize: 16, fontFamily: "Inter_400Regular", color: COLORS.text },
  textarea: { height: 80, textAlignVertical: "top" },
  submitBtn: {},
  submitBtnGrad: { borderRadius: 14, paddingVertical: 16, alignItems: "center" },
  submitBtnText: { fontSize: 17, fontFamily: "Inter_600SemiBold", color: "#fff" },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 16,
    gap: 14,
  },
  optionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: COLORS.text },
  optionDesc: { fontSize: 13, fontFamily: "Inter_400Regular", color: COLORS.textSecondary, marginTop: 2 },
  codeDisplay: {
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.accentDim,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  codeLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: 1.5 },
  codeValue: { fontSize: 36, fontFamily: "Inter_700Bold", color: COLORS.accent, letterSpacing: 6 },
  codeHint: { fontSize: 13, fontFamily: "Inter_400Regular", color: COLORS.textMuted },
  errorText: { fontSize: 14, fontFamily: "Inter_400Regular", color: "#FF6B6B", textAlign: "center" },
});
