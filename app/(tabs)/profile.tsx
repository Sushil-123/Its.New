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
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useApp } from "@/context/AppContext";

function StatCard({ value, label, icon, color, COLORS, styles, theme }: { value: string; label: string; icon: string; color: string; COLORS: any; styles: any; theme: 'dark' | 'light' }) {
  return (
    <Animated.View entering={FadeInDown.duration(400).springify()} style={styles.statCard}>
      <LinearGradient colors={theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={styles.statCardInner}>
        <View style={[styles.statIcon, { backgroundColor: color + "22" }]}>
          <Ionicons name={icon as any} size={20} color={color} />
        </View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </LinearGradient>
    </Animated.View>
  );
}

function ProfileField({ icon, label, value, COLORS, styles }: { icon: string; label: string; value: string; COLORS: any; styles: any }) {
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
  const { state, COLORS, updateProfile, generateInviteCode, pairWithCode, unpairPartner, toggleTheme } = useApp();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPairModal, setShowPairModal] = useState(false);
  const [showUnpairModal, setShowUnpairModal] = useState(false);
  const [showBirthdayPicker, setShowBirthdayPicker] = useState(false);
  const [showRelStartPicker, setShowRelStartPicker] = useState(false);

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

  const thumbPosition = useSharedValue(state.theme === 'light' ? 1 : 0);
  const iconRotate = useSharedValue(state.theme === 'light' ? 1 : 0);
  const iconScale = useSharedValue(1);
  
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(thumbPosition.value * 22, { damping: 15, stiffness: 150 }) }],
  }));
  
  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${iconRotate.value * 180}deg` },
      { scale: withSpring(iconScale.value, { damping: 10 }) },
    ],
  }));

  const topPadding = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const { getDaysTogether, getNextAnniversary } = useApp();
  const daysTogether = getDaysTogether();
  const nextAnniversary = getNextAnniversary();

  const styles = getStyles(COLORS);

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
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      setPairError("Invalid code. Try again.");
    }
  };

  const handleUnpair = () => {
    unpairPartner();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowUnpairModal(false);
  };

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <LinearGradient colors={state.theme === 'dark' ? ["#0A0E1A", "#0D1525"] : ["#F5F7FA", "#E5E7EB"]} style={StyleSheet.absoluteFill} />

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

            <LinearGradient colors={state.theme === 'dark' ? ["#4A5878", "#2D3A55"] : ["#D1D5DB", "#9CA3AF"]} style={styles.bigAvatar}>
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
              COLORS={COLORS}
              styles={styles}
              theme={state.theme}
            />
            <StatCard
              value={nextAnniversary.toString()}
              label="Days to Anniversary"
              icon="calendar"
              color={COLORS.success}
              COLORS={COLORS}
              styles={styles}
              theme={state.theme}
            />
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Profile</Text>
          <LinearGradient colors={state.theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={styles.sectionCard}>
            <ProfileField icon="person" label="Name" value={state.profile.name} COLORS={COLORS} styles={styles} />
            <ProfileField icon="heart" label="Nickname" value={state.profile.nickname} COLORS={COLORS} styles={styles} />
            <ProfileField icon="calendar" label="Birthday" value={state.profile.birthday} COLORS={COLORS} styles={styles} />
            <ProfileField icon="chatbubble" label="Bio" value={state.profile.bio} COLORS={COLORS} styles={styles} />
            <ProfileField icon="star" label="Favorites" value={state.profile.favoriteThings} COLORS={COLORS} styles={styles} />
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
            <LinearGradient colors={state.theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={styles.sectionCard}>
              <ProfileField icon="person" label="Name" value={state.partnerProfile.name} COLORS={COLORS} styles={styles} />
              <ProfileField icon="heart" label="Nickname" value={state.partnerProfile.nickname} COLORS={COLORS} styles={styles} />
              <ProfileField icon="calendar" label="Birthday" value={state.partnerProfile.birthday} COLORS={COLORS} styles={styles} />
              <ProfileField icon="chatbubble" label="Bio" value={state.partnerProfile.bio} COLORS={COLORS} styles={styles} />
              <ProfileField icon="star" label="Favorites" value={state.partnerProfile.favoriteThings} COLORS={COLORS} styles={styles} />
            </LinearGradient>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Connection</Text>
          <LinearGradient colors={state.theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={styles.sectionCard}>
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

            {state.coupleId && state.inviteCode && (
              <View style={styles.codeDisplaySmall}>
                <Text style={styles.codeLabel}>Your Room Code</Text>
                <Text style={styles.codeValueSmall}>{state.inviteCode}</Text>
              </View>
            )}

            {!state.coupleId && (
              <Pressable style={styles.connectBtn} onPress={() => { setShowPairModal(true); setPairMode(null); }}>
                <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.connectBtnGrad}>
                  <Ionicons name="link" size={16} color="#fff" />
                  <Text style={styles.connectBtnText}>Connect with Partner</Text>
                </LinearGradient>
              </Pressable>
            )}

            {state.coupleId && (
              <Pressable style={styles.unpairBtn} onPress={() => setShowUnpairModal(true)}>
                <View style={styles.unpairBtnInner}>
                  <Ionicons name="unlink" size={16} color="#FF6B6B" />
                  <Text style={styles.unpairBtnText}>Unpair Partner</Text>
                </View>
              </Pressable>
            )}

            <View style={styles.idRow}>
              <Text style={styles.idLabel}>Your ID</Text>
              <Text style={styles.idValue}>{state.userId.slice(0, 16)}...</Text>
            </View>
          </LinearGradient>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <LinearGradient colors={state.theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={styles.sectionCard}>
            <View style={styles.privacyRow}>
              <View style={styles.privacyLeft}>
                <Ionicons name={state.theme === 'dark' ? 'moon' : 'sunny'} size={18} color={COLORS.accent} />
                <View>
                  <Text style={styles.privacyTitle}>Theme</Text>
                  <Text style={styles.privacyDesc}>{state.theme === 'dark' ? 'Dark mode' : 'Light mode'}</Text>
                </View>
              </View>
              <Pressable
                style={[styles.privacyToggle, state.theme === 'light' && styles.privacyToggleOn]}
                onPress={() => {
                  thumbPosition.value = state.theme === 'dark' ? 1 : 0;
                  iconRotate.value = withSpring(state.theme === 'dark' ? 1 : 0, { damping: 12 });
                  iconScale.value = 0.7;
                  iconScale.value = withSpring(1, { damping: 8 });
                  toggleTheme();
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <Animated.View style={[styles.privacyThumb, thumbStyle]}>
                  <Animated.View style={iconStyle}>
                    <Ionicons 
                      name={state.theme === 'dark' ? 'moon' : 'sunny'} 
                      size={14} 
                      color="#fff" 
                    />
                  </Animated.View>
                </Animated.View>
              </Pressable>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>

      <Modal visible={showEditModal} animationType="slide" transparent onRequestClose={() => setShowEditModal(false)}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={0}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { paddingBottom: Math.max(insets.bottom, 24), maxHeight: '90%' }]}>
            <LinearGradient colors={state.theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={[StyleSheet.absoluteFill, { borderRadius: 24 }]} />
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <Pressable onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.modalForm}>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Name</Text>
                  <TextInput
                    style={styles.input}
                    value={editName}
                    onChangeText={setEditName}
                    placeholder="Your name"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Nickname</Text>
                  <TextInput
                    style={styles.input}
                    value={editNickname}
                    onChangeText={setEditNickname}
                    placeholder="Your nickname"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Birthday</Text>
                  <Pressable onPress={() => setShowBirthdayPicker(true)}>
                    <View style={[styles.input, { justifyContent: 'center' }]} pointerEvents="none">
                      <Text style={{ color: editBirthday ? COLORS.text : COLORS.textMuted }}>
                        {editBirthday || "YYYY-MM-DD"}
                      </Text>
                    </View>
                  </Pressable>
                  {showBirthdayPicker && (
                    <DateTimePicker
                      value={editBirthday ? new Date(editBirthday) : new Date()}
                      mode="date"
                      display="default"
                      onChange={(e, date) => {
                        setShowBirthdayPicker(Platform.OS === 'ios');
                        if (date) setEditBirthday(date.toISOString().split('T')[0]);
                      }}
                    />
                  )}
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Bio</Text>
                  <TextInput
                    style={[styles.input, styles.textarea]}
                    value={editBio}
                    onChangeText={setEditBio}
                    placeholder="About you..."
                    placeholderTextColor={COLORS.textMuted}
                    multiline
                    numberOfLines={3}
                  />
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Favorite Things</Text>
                  <TextInput
                    style={[styles.input, styles.textarea]}
                    value={editFavorites}
                    onChangeText={setEditFavorites}
                    placeholder="Coffee, sunsets, hiking..."
                    placeholderTextColor={COLORS.textMuted}
                    multiline
                    numberOfLines={3}
                  />
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Relationship Start</Text>
                  <Pressable onPress={() => setShowRelStartPicker(true)}>
                    <View style={[styles.input, { justifyContent: 'center' }]} pointerEvents="none">
                      <Text style={{ color: editRelStart ? COLORS.text : COLORS.textMuted }}>
                        {editRelStart || "YYYY-MM-DD"}
                      </Text>
                    </View>
                  </Pressable>
                  {showRelStartPicker && (
                    <DateTimePicker
                      value={editRelStart ? new Date(editRelStart) : new Date()}
                      mode="date"
                      display="default"
                      onChange={(e, date) => {
                        setShowRelStartPicker(Platform.OS === 'ios');
                        if (date) setEditRelStart(date.toISOString().split('T')[0]);
                      }}
                    />
                  )}
                </View>
                <Pressable style={styles.submitBtn} onPress={handleSaveProfile}>
                  <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.submitBtnGrad}>
                    <Text style={styles.submitBtnText}>Save</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={showPairModal} animationType="slide" transparent onRequestClose={() => setShowPairModal(false)}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { paddingBottom: Math.max(insets.bottom, 24) }]}>
            <LinearGradient colors={state.theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={[StyleSheet.absoluteFill, { borderRadius: 24 }]} />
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
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={showUnpairModal} animationType="fade" transparent onRequestClose={() => setShowUnpairModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <LinearGradient colors={state.theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={[StyleSheet.absoluteFill, { borderRadius: 20 }]} />
            <View style={styles.confirmIcon}>
              <Ionicons name="warning" size={48} color="#FF6B6B" />
            </View>
            <Text style={styles.confirmTitle}>Unpair Partner?</Text>
            <Text style={styles.confirmDesc}>Are you sure you want to disconnect from your partner? This will clear your connection.</Text>
            <View style={styles.confirmButtons}>
              <Pressable style={styles.confirmCancelBtn} onPress={() => setShowUnpairModal(false)}>
                <Text style={styles.confirmCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.confirmUnpairBtn} onPress={handleUnpair}>
                <LinearGradient colors={["#FF6B6B", "#E85555"]} style={styles.confirmUnpairBtnGrad}>
                  <Text style={styles.confirmUnpairText}>Unpair</Text>
                </LinearGradient>
              </Pressable>
            </View>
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
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.75)", justifyContent: "flex-end" },
  modalContainer: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, overflow: "hidden" },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border, alignSelf: "center", marginBottom: 20 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  modalTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: COLORS.text },
  modalForm: { gap: 16 },
  fieldGroup: { gap: 8 },
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: 1 },
  input: { backgroundColor: COLORS.bgElevated, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, fontFamily: "Inter_400Regular", color: COLORS.text, minHeight: 44 },
  textarea: { minHeight: 80, textAlignVertical: "top", paddingTop: 12 },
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
  codeDisplaySmall: {
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.accentDim,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  codeValueSmall: { fontSize: 20, fontFamily: "Inter_700Bold", color: COLORS.accent, letterSpacing: 4 },
  unpairBtn: { marginTop: 4 },
  unpairBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 10,
    paddingVertical: 12,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: "#FF6B6B33",
  },
  unpairBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FF6B6B" },
  confirmModal: {
    marginHorizontal: 24,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 16,
  },
  confirmIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FF6B6B22",
    alignItems: "center",
    justifyContent: "center",
  },
  confirmTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: COLORS.text, textAlign: "center" },
  confirmDesc: { fontSize: 15, fontFamily: "Inter_400Regular", color: COLORS.textSecondary, textAlign: "center", lineHeight: 22 },
  confirmButtons: { flexDirection: "row", gap: 12, width: "100%", marginTop: 8 },
  confirmCancelBtn: {
    flex: 1,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  confirmCancelText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: COLORS.text },
  confirmUnpairBtn: { flex: 1 },
  confirmUnpairBtnGrad: { borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  confirmUnpairText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  errorText: { fontSize: 14, fontFamily: "Inter_400Regular", color: "#FF6B6B", textAlign: "center" },
});
