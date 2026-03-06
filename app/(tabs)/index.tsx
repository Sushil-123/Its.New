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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import COLORS from "@/constants/colors";
import { useApp, Message } from "@/context/AppContext";

const TYPING_MESSAGES = [
  "Thinking of you...",
  "Writing something sweet...",
  "Almost done...",
];

function MessageBubble({ message, isMe }: { message: Message; isMe: boolean }) {
  const date = new Date(message.timestamp);
  const time = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <Animated.View
      entering={FadeInDown.duration(300).springify()}
      style={[styles.bubbleRow, isMe ? styles.bubbleRowMe : styles.bubbleRowPartner]}
    >
      {!isMe && (
        <View style={styles.avatar}>
          <LinearGradient colors={["#4A5878", "#2D3A55"]} style={styles.avatarGrad}>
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

function TypingIndicator() {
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
        <LinearGradient colors={["#4A5878", "#2D3A55"]} style={styles.avatarGrad}>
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
  const { state, sendMessage } = useApp();
  const [text, setText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const sendScale = useSharedValue(1);

  const partnerName = state.partnerProfile?.nickname || state.partnerProfile?.name || "Partner";
  const isConnected = !!state.partnerId;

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
    if (isConnected && Math.random() > 0.4) {
      setIsTyping(true);
      setTimeout(() => setIsTyping(false), 2000 + Math.random() * 2000);
    }
  };

  const sendBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendScale.value }],
  }));

  const topPadding = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <LinearGradient
        colors={["#0A0E1A", "#0D1525"]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.partnerAvatar}>
            <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.partnerAvatarGrad}>
              <Ionicons name="heart" size={18} color="#fff" />
            </LinearGradient>
            {isConnected && <View style={styles.onlineDot} />}
          </View>
          <View>
            <Text style={styles.headerName}>{partnerName}</Text>
            <Text style={styles.headerStatus}>{isConnected ? "Connected" : "Not paired yet"}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          {isConnected && (
            <View style={styles.connectedBadge}>
              <Ionicons name="lock-closed" size={12} color={COLORS.accentSoft} />
              <Text style={styles.connectedText}>E2E</Text>
            </View>
          )}
        </View>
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
              <MessageBubble message={item} isMe={item.senderId === state.userId} />
            )}
            contentContainerStyle={[styles.messageList, { paddingBottom: 16 }]}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            ListFooterComponent={isTyping ? <TypingIndicator /> : null}
          />
        )}

        {isConnected && (
          <View style={[styles.inputBar, { paddingBottom: bottomPadding + 8 }]}>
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
    </View>
  );
}

const styles = StyleSheet.create({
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
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerRight: {},
  partnerAvatar: { position: "relative" },
  partnerAvatarGrad: {
    width: 44,
    height: 44,
    borderRadius: 22,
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
  connectedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.accentDim,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  connectedText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.accentSoft,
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
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 120,
  },
  textInput: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: COLORS.text,
    lineHeight: 22,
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
});
