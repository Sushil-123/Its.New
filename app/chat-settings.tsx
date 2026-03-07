import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "@/context/AppContext";
import { router } from "expo-router";

export default function ChatSettingsScreen() {
  const insets = useSafeAreaInsets();
  const { state, COLORS, updateProfile, setPartnerNickname } = useApp();
  const [editingOwnNickname, setEditingOwnNickname] = useState(false);
  const [editingPartnerNickname, setEditingPartnerNickname] = useState(false);
  const [ownNickname, setOwnNickname] = useState(state.profile.nickname);
  const [partnerNicknameInput, setPartnerNicknameInput] = useState(state.partnerProfile?.partnerSetNickname || "");

  const styles = getStyles(COLORS);

  const handleSaveOwnNickname = () => {
    if (ownNickname.trim()) {
      updateProfile({ nickname: ownNickname.trim() });
      setEditingOwnNickname(false);
    }
  };

  const handleSavePartnerNickname = () => {
    if (partnerNicknameInput.trim()) {
      setPartnerNickname(partnerNicknameInput.trim());
      setEditingPartnerNickname(false);
    }
  };

  const handleClearChat = () => {
    Alert.alert(
      "Clear Chat",
      "Are you sure you want to clear all messages? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Clear", style: "destructive", onPress: () => {
          // TODO: Implement clear chat functionality
          console.log("Clear chat");
        }}
      ]
    );
  };

  const handleNotificationSettings = () => {
    Alert.alert(
      "Notification Settings",
      "Notification permission request will be implemented here.",
      [{ text: "OK" }]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={state.theme === 'dark' ? ["#0A0E1A", "#0D1525"] : ["#F5F7FA", "#E5E7EB"]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Chat Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nicknames</Text>
          
          <View style={styles.option}>
            <Text style={styles.optionLabel}>My Nickname</Text>
            {editingOwnNickname ? (
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={ownNickname}
                  onChangeText={setOwnNickname}
                  placeholder="Enter your nickname"
                  placeholderTextColor={COLORS.textMuted}
                  autoFocus
                />
                <Pressable onPress={handleSaveOwnNickname} style={styles.saveBtn}>
                  <Ionicons name="checkmark" size={20} color={COLORS.accent} />
                </Pressable>
              </View>
            ) : (
              <Pressable onPress={() => setEditingOwnNickname(true)} style={styles.valueBtn}>
                <Text style={styles.optionValue}>{state.profile.nickname || "Set nickname"}</Text>
                <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
              </Pressable>
            )}
          </View>

          <View style={styles.option}>
            <Text style={styles.optionLabel}>Partner Nickname</Text>
            {editingPartnerNickname ? (
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={partnerNicknameInput}
                  onChangeText={setPartnerNicknameInput}
                  placeholder="Enter partner nickname"
                  placeholderTextColor={COLORS.textMuted}
                  autoFocus
                />
                <Pressable onPress={handleSavePartnerNickname} style={styles.saveBtn}>
                  <Ionicons name="checkmark" size={20} color={COLORS.accent} />
                </Pressable>
              </View>
            ) : (
              <Pressable onPress={() => setEditingPartnerNickname(true)} style={styles.valueBtn}>
                <Text style={styles.optionValue}>{state.partnerProfile?.partnerSetNickname || "Set nickname"}</Text>
                <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
              </Pressable>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chat Options</Text>
          
          <Pressable onPress={handleClearChat} style={styles.option}>
            <Text style={styles.optionLabel}>Clear Chat</Text>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
          </Pressable>

          <Pressable onPress={handleNotificationSettings} style={styles.option}>
            <Text style={styles.optionLabel}>Notification Settings</Text>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const getStyles = (COLORS: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.text,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.text,
    marginBottom: 16,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: COLORS.bgCard,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionLabel: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: COLORS.text,
  },
  optionValue: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
  },
  valueBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    marginLeft: 16,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: COLORS.text,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.accent,
    paddingVertical: 4,
  },
  saveBtn: {
    padding: 4,
  },
});