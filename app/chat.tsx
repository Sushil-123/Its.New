import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  Pressable,
  Platform,
  KeyboardAvoidingView,
  Modal,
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
import EmojiPicker from "@/components/EmojiPicker";
import { useApp, Message } from "@/context/AppContext";
import { router } from "expo-router";

function MessageBubble({ message, isMe, COLORS, styles, theme }: { message: Message; isMe: boolean; COLORS: any; styles: any; theme: 'dark' | 'light' }) {
  const date = new Date(message.timestamp);
  const time = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <Animated.View
      entering={FadeInDown.duration(300).springify()}
      style={[styles.bubbleRow, isMe ? styles.bubbleRowMe : styles.bubbleRowPartner]}
    >
      {!isMe && (
        <View style={styles.avatar}>
          <LinearGradient colors={theme === 'dark' ? ["#4A5878", "#2D3A55"] : ["#D1D5DB", "#9CA3AF"]} style={styles.avatarGrad}>
            <Ionicons name="heart" size={14} color={COLORS.accentSoft} />
          </LinearGradient>
        </View>
      )}
      <View style={[styles.bubbleWrap, isMe ? styles.bubbleWrapMe : styles.bubbleWrapPartner]}>
        {isMe ? (
          <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.bubbleGrad}>
            <Text style={styles.bubbleTextMe}>{message.text}</Text>
          </LinearGradient>
        ) : (
          <View style={styles.bubblePartnerBg}>
            <Text style={styles.bubbleTextPartner}>{message.text}</Text>
          </View>
        )}
        <View style={[styles.timeRow, isMe ? { alignSelf: "flex-end" } : { alignSelf: "flex-start" }]}>
          <Text style={styles.timeText}>{time}</Text>
          {isMe && (
            <Ionicons
              name={message.read ? "checkmark-done" : "checkmark"}
              size={12}
              color={message.read ? COLORS.accentSoft : COLORS.textMuted}
            />
          )}
        </View>
      </View>
    </Animated.View>
  );
}

function TypingIndicator({ COLORS, styles, theme }: { COLORS: any; styles: any; theme: 'dark' | 'light' }) {
  const dot1 = useSharedValue(0);
  const dot2 = useSharedValue(0);
  const dot3 = useSharedValue(0);

  React.useEffect(() => {
    const animate = () => {
      dot1.value = withTiming(1, { duration: 400 }, () => {
        dot1.value = withTiming(0, { duration: 400 });
      });
      setTimeout(() => {
        dot2.value = withTiming(1, { duration: 400 }, () => {
          dot2.value = withTiming(0, { duration: 400 });
        });
      }, 150);
      setTimeout(() => {
        dot3.value = withTiming(1, { duration: 400 }, () => {
          dot3.value = withTiming(0, { duration: 400 });
        });
      }, 300);
    };
    const interval = setInterval(animate, 900);
    return () => clearInterval(interval);
  }, []);

  const d1 = useAnimatedStyle(() => ({ opacity: 0.3 + dot1.value * 0.7, transform: [{ scale: 1 + dot1.value * 0.3 }] }));
  const d2 = useAnimatedStyle(() => ({ opacity: 0.3 + dot2.value * 0.7, transform: [{ scale: 1 + dot2.value * 0.3 }] }));
  const d3 = useAnimatedStyle(() => ({ opacity: 0.3 + dot3.value * 0.7, transform: [{ scale: 1 + dot3.value * 0.3 }] }));

  return (
    <View style={styles.typingRow}>
      <View style={styles.avatar}>
        <LinearGradient colors={theme === 'dark' ? ["#4A5878", "#2D3A55"] : ["#D1D5DB", "#9CA3AF"]} style={styles.avatarGrad}>
          <Ionicons name="heart" size={14} color={COLORS.accentSoft} />
        </LinearGradient>
      </View>
      <View style={styles.typingBubble}>
        <Animated.View style={[styles.dot, d1]} />
        <Animated.View style={[styles.dot, d2]} />
        <Animated.View style={[styles.dot, d3]} />
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const { state, COLORS, sendMessage, clearUnreadMessages } = useApp();
  const [text, setText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const sendScale = useSharedValue(1);

  React.useEffect(() => {
    clearUnreadMessages();
  }, []);

  const partnerName = state.partnerProfile?.nickname || state.partnerProfile?.name || "Partner";
  const isConnected = !!state.partnerId;

  const styles = getStyles(COLORS);

  const handleSend = () => {
    if (!text.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendScale.value = withSpring(0.85, { damping: 8 }, () => {
      sendScale.value = withSpring(1, { damping: 8 });
    });
    sendMessage(text.trim());
    setText("");
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const sendBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendScale.value }],
  }));

  const topPadding = Platform.OS === "web" ? Math.max(insets.top, 20) : insets.top;
  const bottomPadding = Platform.OS === "web" ? 20 : insets.bottom;

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <LinearGradient
        colors={state.theme === 'dark' ? ["#0A0E1A", "#0D1525"] : ["#F5F7FA", "#E5E7EB"]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <Pressable onPress={() => router.push('/(tabs)')} hitSlop={10}>
          <Ionicons name="close" size={28} color={COLORS.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <View style={styles.partnerAvatar}>
            <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.partnerAvatarGrad}>
              <Ionicons name="heart" size={16} color="#fff" />
            </LinearGradient>
            {isConnected && <View style={styles.onlineDot} />}
          </View>
          <View>
            <Text style={styles.headerName}>{partnerName}</Text>
            <Text style={styles.headerStatus}>{isConnected ? "Connected" : "Not paired yet"}</Text>
          </View>
        </View>
        <View style={{ width: 28 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        {!isConnected && (
          <View style={styles.notPaired}>
            <Ionicons name="heart-dislike" size={48} color={COLORS.textMuted} />
            <Text style={styles.notPairedTitle}>No partner connected</Text>
            <Text style={styles.notPairedDesc}>
              Go to the Us tab to connect with your partner using an invite code.
            </Text>
          </View>
        )}

        {isConnected && state.messages.length === 0 && (
          <View style={styles.emptyChat}>
            <LinearGradient colors={[COLORS.accentDim, "transparent"]} style={styles.emptyChatGlow} />
            <Ionicons name="heart" size={52} color={COLORS.accentDim} />
            <Text style={styles.emptyChatText}>Say hello to {partnerName}</Text>
            <Text style={styles.emptyChatSub}>Your messages are end-to-end encrypted</Text>
          </View>
        )}

        {isConnected && state.messages.length > 0 && (
          <FlatList
            ref={flatListRef}
            data={state.messages}
            keyExtractor={(m) => m.id}
            renderItem={({ item }) => (
              <MessageBubble message={item} isMe={item.senderId === state.userId} COLORS={COLORS} styles={styles} theme={state.theme} />
            )}
            contentContainerStyle={[styles.messageList, { paddingBottom: 16 }]}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            ListFooterComponent={isTyping ? <TypingIndicator COLORS={COLORS} styles={styles} theme={state.theme} /> : null}
          />
        )}

        {isConnected && (
          <View style={[styles.inputBar, { paddingBottom: bottomPadding + 8 }]}>
            <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowEmojiPicker(true); }}>
              <Ionicons name="happy-outline" size={28} color={COLORS.textSecondary} />
            </Pressable>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.textInput}
                value={text}
                onChangeText={setText}
                placeholder={`Message ${partnerName}...`}
                placeholderTextColor={COLORS.textMuted}
                multiline
                maxLength={1000}
                returnKeyType="send"
                onSubmitEditing={handleSend}
              />
            </View>
            <Animated.View style={sendBtnStyle}>
              <Pressable
                style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
                onPress={handleSend}
                disabled={!text.trim()}
              >
                <LinearGradient
                  colors={text.trim() ? [COLORS.accent, "#C9274D"] : [COLORS.bgElevated, COLORS.bgElevated]}
                  style={styles.sendBtnGrad}
                >
                  <Ionicons name="send" size={18} color={text.trim() ? "#fff" : COLORS.textMuted} />
                </LinearGradient>
              </Pressable>
            </Animated.View>
          </View>
        )}
      </KeyboardAvoidingView>

      <Modal visible={showEmojiPicker} animationType="slide" transparent onRequestClose={() => setShowEmojiPicker(false)}>
        <View style={styles.emojiModal}>
          <View style={[styles.emojiContainer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
            <LinearGradient colors={state.theme === 'dark' ? ["#111827", "#0F1A2E"] : ["#FFFFFF", "#F3F4F6"]} style={[StyleSheet.absoluteFill, { borderRadius: 24 }]} />
            <View style={styles.emojiHeader}>
              <Text style={styles.emojiTitle}>Pick an emoji</Text>
              <Pressable onPress={() => setShowEmojiPicker(false)}>
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </Pressable>
            </View>
            <EmojiPicker onSelect={(emoji) => { setText(text + emoji); setShowEmojiPicker(false); }} theme={state.theme} />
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerCenter: { flexDirection: "row", alignItems: "center", gap: 12 },
  partnerAvatar: { position: "relative" },
  partnerAvatarGrad: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  onlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.bg,
  },
  headerName: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.text,
  },
  headerStatus: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
    marginTop: 1,
  },
  messageList: { paddingHorizontal: 16, paddingTop: 12 },
  bubbleRow: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "flex-end",
  },
  bubbleRowMe: { justifyContent: "flex-end" },
  bubbleRowPartner: { justifyContent: "flex-start" },
  avatar: { marginRight: 8 },
  avatarGrad: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  bubbleWrap: { maxWidth: "72%" },
  bubbleWrapMe: { alignItems: "flex-end" },
  bubbleWrapPartner: { alignItems: "flex-start" },
  bubbleGrad: {
    borderRadius: 18,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubblePartnerBg: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleTextMe: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#fff",
    lineHeight: 22,
  },
  bubbleTextPartner: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: COLORS.text,
    lineHeight: 22,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 3,
  },
  timeText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
  },
  typingRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  typingBubble: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accentSoft,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 10,
  },
  inputWrap: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 6,
    justifyContent: 'center',
  },
  textInput: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: COLORS.text,
    lineHeight: 20,
    maxHeight: 100,
  },
  sendBtn: {},
  sendBtnDisabled: { opacity: 0.6 },
  sendBtnGrad: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  notPaired: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 40,
  },
  notPairedTitle: {
    fontSize: 20,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  notPairedDesc: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
    textAlign: "center",
    lineHeight: 22,
  },
  emptyChat: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 40,
  },
  emptyChatGlow: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  emptyChatText: {
    fontSize: 20,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  emptyChatSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
    textAlign: "center",
  },
  emojiModal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  emojiContainer: {
    height: "70%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
  },
  emojiHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  emojiTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.text,
  },
});
