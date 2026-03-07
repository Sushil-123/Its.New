import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  Pressable,
  Platform,
  KeyboardAvoidingView,
  Clipboard,
  Modal,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import EmojiPicker from "@/components/EmojiPicker";
import { useApp, Message } from "@/context/AppContext";
import { router } from "expo-router";

function MessageBubble({ message, isMe, COLORS, styles, theme, onLongPress, currentTime, onReplyPress, highlightedMessageId, setHighlightedMessageId, onLayout, messageRef, bubbleRef, contentRef }: { message: Message; isMe: boolean; COLORS: any; styles: any; theme: 'dark' | 'light'; onLongPress: () => void; currentTime: number; onReplyPress?: (messageId: string) => void; highlightedMessageId?: string | null; setHighlightedMessageId?: (id: string | null) => void; onLayout?: (id: string, layout: any) => void; messageRef?: any; bubbleRef?: any; contentRef?: any }) {
  const localBubbleRef = useRef<View>(null);
  const actualBubbleRef = bubbleRef || localBubbleRef;
  const localContentRef = useRef<View>(null);
  const actualContentRef = contentRef || localContentRef;


  const date = new Date(message.timestamp);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((today.getTime() - messageDate.getTime()) / (1000 * 60 * 60 * 24));
  
  let timeDisplay;
  if (diffDays === 0) {
    timeDisplay = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } else if (diffDays === 1) {
    timeDisplay = "Yesterday " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } else if (diffDays === 2) {
    timeDisplay = date.toLocaleDateString([], { weekday: 'long' }) + " " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } else {
    timeDisplay = date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) + " " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  if (message.deleted) {
    const deletedTime = message.deletedAt ? new Date(message.deletedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
    return (
      <View style={[styles.bubbleRow, isMe ? styles.bubbleRowMe : styles.bubbleRowPartner]}>
        <View style={[styles.bubbleWrap, isMe ? styles.bubbleWrapMe : styles.bubbleWrapPartner]}>
          <View style={styles.deletedBubble}>
            <Text style={styles.deletedText}>This message was deleted</Text>
            {deletedTime && <Text style={styles.deletedTime}>{deletedTime}</Text>}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View
      ref={messageRef}
      onLayout={(e) => onLayout && onLayout(message.id, e.nativeEvent.layout)}
      style={[styles.bubbleRow, isMe ? styles.bubbleRowMe : styles.bubbleRowPartner]}
    >
      {!isMe && (
        <View style={styles.avatar}>
          <LinearGradient colors={theme === 'dark' ? ["#4A5878", "#2D3A55"] : ["#D1D5DB", "#9CA3AF"]} style={styles.avatarGrad}>
            <Ionicons name="heart" size={14} color={COLORS.accentSoft} />
          </LinearGradient>
        </View>
      )}
      <Pressable ref={actualBubbleRef} onLongPress={onLongPress} style={[styles.bubbleWrap, isMe ? styles.bubbleWrapMe : styles.bubbleWrapPartner]}>
        {message.replyTo && onReplyPress && (
          <Pressable onPress={() => onReplyPress(message.replyTo!)} style={styles.replyBubble}>
            <Text style={styles.replyToLabel}>Replied to:</Text>
            <Text style={styles.replyToText} numberOfLines={1}>{message.replyToText}</Text>
          </Pressable>
        )}
        {isMe ? (
          <LinearGradient ref={actualContentRef} colors={[COLORS.accent, "#C9274D"]} style={styles.bubbleGrad}>
            <Text style={styles.bubbleTextMe}>{message.text}</Text>
            {message.edited && <Text style={styles.editedText}>edited</Text>}
          </LinearGradient>
        ) : (
          <View ref={actualContentRef} style={styles.bubblePartnerBg}>
            <Text style={styles.bubbleTextPartner}>{message.text}</Text>
            {message.edited && <Text style={styles.editedText}>edited</Text>}
          </View>
        )}
        {message.reactions && Object.keys(message.reactions).length > 0 && (
          <View style={styles.reactions}>
            {Object.values(message.reactions).map((reaction, i) => (
              <Text key={i} style={styles.reaction}>{reaction}</Text>
            ))}
          </View>
        )}
        <View style={[styles.timeRow, isMe ? { alignSelf: "flex-end" } : { alignSelf: "flex-start" }]}>
          <Text style={styles.timeText}>{timeDisplay}</Text>
          {isMe && message.failed && (
            <Pressable onPress={() => console.log('Retry sending message')}>
              <Ionicons name="alert-circle" size={12} color="#FF4444" />
            </Pressable>
          )}
        </View>
        </Pressable>
    </View>
  );
}

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const { state, COLORS, sendMessage, editMessage, reactToMessage, clearUnreadMessages, setPartnerNickname, markMessageRead } = useApp();
  const [text, setText] = useState("");
  const textInputRef = useRef<TextInput>(null);
  const savedHeight = useRef(40);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [editingNickname, setEditingNickname] = useState(false);
  const [newNickname, setNewNickname] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);
  const [overlayLayout, setOverlayLayout] = useState<any>(null);
  const messageLayouts = useRef<{[key: string]: any}>({});
  const flatListLayoutY = useRef(0);
  const messageRefs = useRef<{[key: string]: any}>({});
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const footerTranslateY = useSharedValue(200);
  const flatListRef = useRef<FlatList>(null);
  const sendScale = useSharedValue(1);

  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const scrollButtonOpacity = useSharedValue(0);
  const scrollButtonScale = useSharedValue(0.8);
  const contentHeight = useRef(0);
  const layoutHeight = useRef(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  // Log keyboard height for debugging
  console.log('Keyboard height:', keyboardHeight);

  React.useEffect(() => {
    if (selectedMessage) {
      footerTranslateY.value = withTiming(0, { duration: 150 });
    } else {
      footerTranslateY.value = withTiming(200, { duration: 150 });
      setShowReactionPicker(false);
    }
  }, [selectedMessage, footerTranslateY]);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  React.useEffect(() => {
    clearUnreadMessages();
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: false });
      setIsInitialLoad(false);
    }, 300);

    if (Platform.OS === 'android') {
      const show = Keyboard.addListener("keyboardDidShow", (e) => {
        setKeyboardHeight(e.endCoordinates.height);
        setIsKeyboardVisible(true);
      });

      const hide = Keyboard.addListener("keyboardDidHide", () => {
        setKeyboardHeight(0);
        setIsKeyboardVisible(false);
      });

      return () => {
        show.remove();
        hide.remove();
      };
    }
    return () => {};
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    const unreadPartnerMessages = state.messages.filter(m => !m.read && m.senderId !== state.userId);
    unreadPartnerMessages.forEach(message => {
      markMessageRead(message.id);
    });
  }, [state.messages, state.userId, markMessageRead]);

  const partnerName = state.partnerProfile?.partnerSetNickname || state.partnerProfile?.nickname || state.partnerProfile?.name || "Partner";
  const isConnected = !!state.partnerId;

  const styles = getStyles(COLORS);

  const handleNicknameEdit = () => {
    if (editingNickname && newNickname.trim()) {
      setPartnerNickname(newNickname.trim());
      setEditingNickname(false);
      setNewNickname("");
    } else {
      setEditingNickname(true);
      setNewNickname(state.partnerProfile?.partnerSetNickname || "");
    }
  };

  const handleSend = () => {
    if (!text.trim()) return;
    if (editingMessage) {
      const originalMessage = state.messages.find(m => m.id === editingMessage);
      if (originalMessage && text.trim() === originalMessage.text) {
        setEditingMessage(null);
        setText("");
        return;
      }
      editMessage(editingMessage, text.trim());
      setEditingMessage(null);
    } else {
      sendMessage(text.trim(), replyTo?.id, replyTo?.text);
      setReplyTo(null);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendScale.value = withSpring(0.85, { damping: 8 }, () => {
      sendScale.value = withSpring(1, { damping: 8 });
    });
    setText("");
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const scrollToMessage = (messageId: string) => {
    const index = state.messages.findIndex(m => m.id === messageId);
    if (index !== -1 && flatListRef.current) {
      flatListRef.current.scrollToIndex({ index, animated: true, viewPosition: 0.5 });
      setTimeout(() => {
        setHighlightedMessageId(messageId);
        const ref = messageRefs.current[messageId];
        if (ref && ref.measureInWindow) {
          ref.measureInWindow((x: number, y: number, width: number, height: number) => {
            const screenCenter = layoutHeight.current / 2;
            const padding = 5;
            const topOverlayHeight = screenCenter - (height / 2) - padding;
            setOverlayLayout({ y: topOverlayHeight, height: height + (padding * 2) });
          });
        }
      }, 1200);
    }
  };

  const handleMessageLongPress = (message: Message) => {
    setSelectedMessage(message);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const shouldShowDateSeparator = (currentMsg: Message, prevMsg: Message | null) => {
    if (!prevMsg) return true;
    const currentDate = new Date(currentMsg.timestamp);
    const prevDate = new Date(prevMsg.timestamp);
    return currentDate.toDateString() !== prevDate.toDateString();
  };

  const formatDateSeparator = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });
    }
  };

  const sendBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendScale.value }],
  }));

  const footerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: footerTranslateY.value }],
  }));

  const topPadding = Platform.OS === "web" ? Math.max(insets.top, 20) : insets.top;

  useEffect(() => {
    if (Platform.OS === 'web') {
      const style = document.createElement('style');
      style.textContent = 'input:focus, textarea:focus { outline: none !important; }';
      document.head.appendChild(style);
      return () => { document.head.removeChild(style); };
    }
  }, []);

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <LinearGradient
        colors={state.theme === 'dark' ? ["#0A0E1A", "#0D1525"] : ["#F5F7FA", "#E5E7EB"]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable onPress={() => router.push('/(tabs)')} hitSlop={10}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </Pressable>
          <View style={styles.partnerAvatar}>
            <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.partnerAvatarGrad}>
              <Ionicons name="heart" size={16} color="#fff" />
            </LinearGradient>
            {isConnected && <View style={styles.onlineDot} />}
          </View>
          <View>
            {editingNickname ? (
              <TextInput
                style={[styles.headerName, { borderBottomWidth: 1, borderBottomColor: COLORS.accent }]}
                value={newNickname}
                onChangeText={setNewNickname}
                onSubmitEditing={handleNicknameEdit}
                onBlur={() => setEditingNickname(false)}
                autoFocus
                placeholder="Set nickname"
                placeholderTextColor={COLORS.textMuted}
              />
            ) : (
              <Pressable onPress={handleNicknameEdit}>
                <Text style={styles.headerName}>{partnerName}</Text>
              </Pressable>
            )}
            <Text style={styles.headerStatus}>{isConnected ? "Connected" : "Not paired yet"}</Text>
          </View>
        </View>
        <Pressable onPress={() => router.push('/chat-settings')} hitSlop={10}>
          <Ionicons name="information-circle-outline" size={24} color={COLORS.text} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? topPadding : 0}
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
            <Text style={styles.emptyChatSub}>Start your conversation</Text>
          </View>
        )}

        {isConnected && state.messages.length > 0 && (
          <FlatList
            ref={flatListRef}
            data={state.messages}
            keyExtractor={(m) => m.id}
            onLayout={(e) => { flatListLayoutY.current = e.nativeEvent.layout.y; }}
            renderItem={({ item, index }) => {
              const prevMsg = index > 0 ? state.messages[index - 1] : null;
              const showDate = shouldShowDateSeparator(item, prevMsg);
              return (
                <>
                  {showDate && (
                    <View style={styles.dateSeparator}>
                      <View style={styles.dateLine} />
                      <Text style={styles.dateText}>{formatDateSeparator(item.timestamp)}</Text>
                      <View style={styles.dateLine} />
                    </View>
                  )}
                  <MessageBubble 
                    message={item} 
                    isMe={item.senderId === state.userId} 
                    COLORS={COLORS} 
                    styles={styles} 
                    theme={state.theme} 
                    onLongPress={() => handleMessageLongPress(item)}
                    currentTime={currentTime}
                    onReplyPress={scrollToMessage}
                    highlightedMessageId={highlightedMessageId}
                    setHighlightedMessageId={setHighlightedMessageId}
                    onLayout={(id, layout) => { messageLayouts.current[id] = layout; }}
                    messageRef={(ref: any) => { if (ref) messageRefs.current[item.id] = ref; }}
                    bubbleRef={(ref: any) => { if (ref) messageRefs.current[item.id] = ref; }}
                    contentRef={(ref: any) => { if (ref) messageRefs.current[item.id] = ref; }}
                  />
                </>
              );
            }}
            contentContainerStyle={[styles.messageList, { paddingBottom: Platform.OS === 'android' ? 100 : 10 }]}
            decelerationRate="fast"
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => {
              if (isInitialLoad && !isUserScrolling) {
                flatListRef.current?.scrollToEnd({ animated: false });
              }
            }}
            onScroll={(e) => {
              const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
              contentHeight.current = contentSize.height;
              layoutHeight.current = layoutMeasurement.height;
              const distanceFromBottom = contentSize.height - (contentOffset.y + layoutMeasurement.height);
              const shouldShow = distanceFromBottom > 300;
              if (shouldShow !== showScrollButton) {
                setShowScrollButton(shouldShow);
                scrollButtonOpacity.value = withTiming(shouldShow ? 1 : 0, { duration: 200 });
                scrollButtonScale.value = withSpring(shouldShow ? 1 : 0.8, { damping: 12 });
              }
            }}
            onScrollBeginDrag={() => setIsUserScrolling(true)}
            onMomentumScrollEnd={() => setIsUserScrolling(false)}
            getItemLayout={undefined}
            onScrollToIndexFailed={(info) => {
              setTimeout(() => {
                flatListRef.current?.scrollToIndex({ index: info.index, animated: true, viewPosition: 0.5 });
              }, 100);
            }}
            ListFooterComponent={null}
          />
        )}

        {overlayLayout && (
          <Pressable 
            style={StyleSheet.absoluteFill}
            onPress={() => { setHighlightedMessageId(null); setOverlayLayout(null); }}
          >
            <View style={[styles.overlayTop, { height: overlayLayout.y }]} />
            <View style={[styles.overlayBottom, { top: overlayLayout.y + overlayLayout.height }]} />
          </Pressable>
        )}

        {showScrollButton && (
          <Animated.View style={[styles.scrollToBottomBtn, { opacity: scrollButtonOpacity, transform: [{ scale: scrollButtonScale }] }]}>
            <Pressable
              onPress={() => {
                setHighlightedMessageId(null);
                setOverlayLayout(null);
                flatListRef.current?.scrollToEnd({ animated: true });
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={styles.scrollBtnPressable}
            >
              <View style={styles.scrollBtnGrad}>
                <Ionicons name="arrow-down" size={20} color="#fff" />
              </View>
            </Pressable>
          </Animated.View>
        )}

        {selectedMessage && (
          <Modal visible={true} animationType="fade" transparent onRequestClose={() => setSelectedMessage(null)}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setSelectedMessage(null)}>
              <Animated.View style={[styles.messageActionsFooter, footerStyle, { paddingBottom: Math.max(insets.bottom, 10) }]}>
                <View style={styles.actionButtons}>
                  <Pressable onPress={() => { Clipboard.setString(selectedMessage.text); setSelectedMessage(null); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }} style={styles.actionBtn}>
                    <Ionicons name="copy" size={22} color={COLORS.accent} />
                    <Text style={styles.actionText}>Copy</Text>
                  </Pressable>
                  <Pressable onPress={() => { setShowReactionPicker(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }} style={styles.actionBtn}>
                    <Ionicons name="happy" size={22} color={COLORS.accent} />
                    <Text style={styles.actionText}>React</Text>
                  </Pressable>
                  <Pressable onPress={() => { setReplyTo(selectedMessage); setSelectedMessage(null); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }} style={styles.actionBtn}>
                    <Ionicons name="arrow-undo" size={22} color={COLORS.accent} />
                    <Text style={styles.actionText}>Reply</Text>
                  </Pressable>
                  {selectedMessage.senderId === state.userId && (
                    <Pressable onPress={() => { setEditingMessage(selectedMessage.id); setText(selectedMessage.text); setSelectedMessage(null); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }} style={styles.actionBtn}>
                      <Ionicons name="create" size={22} color={COLORS.accent} />
                      <Text style={styles.actionText}>Edit</Text>
                    </Pressable>
                  )}
                </View>
              </Animated.View>
            </Pressable>
          </Modal>
        )}

        {isConnected && !selectedMessage && (Platform.OS === 'ios' || Platform.OS === 'web') && (
          <View>
            {replyTo && (
              <View style={styles.replyPreview}>
                <View style={styles.replyPreviewContent}>
                  <Ionicons name="arrow-undo" size={16} color={COLORS.accent} />
                  <View style={styles.replyPreviewText}>
                    <Text style={styles.replyPreviewLabel}>Replying to:</Text>
                    <Text style={styles.replyPreviewMessage} numberOfLines={1}>{replyTo.text}</Text>
                  </View>
                </View>
                <Pressable onPress={() => setReplyTo(null)} hitSlop={8}>
                  <Ionicons name="close" size={20} color={COLORS.textMuted} />
                </Pressable>
              </View>
            )}
            <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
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
          </View>
        )}
      </KeyboardAvoidingView>

      {isConnected && !selectedMessage && Platform.OS === 'android' && (
        <View style={styles.inputBarAndroid}>
          {replyTo && (
            <View style={styles.replyPreview}>
              <View style={styles.replyPreviewContent}>
                <Ionicons name="arrow-undo" size={16} color={COLORS.accent} />
                <View style={styles.replyPreviewText}>
                  <Text style={styles.replyPreviewLabel}>Replying to:</Text>
                  <Text style={styles.replyPreviewMessage} numberOfLines={1}>{replyTo.text}</Text>
                </View>
              </View>
              <Pressable onPress={() => setReplyTo(null)} hitSlop={8}>
                <Ionicons name="close" size={20} color={COLORS.textMuted} />
              </Pressable>
            </View>
          )}
          <View style={styles.inputBar}>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowEmojiPicker(true); }}>
            <Ionicons name="happy-outline" size={28} color={COLORS.textSecondary} />
          </Pressable>
          <View style={styles.inputWrap}>
            <TextInput
              ref={textInputRef}
              style={[styles.textInput, !isKeyboardVisible && { height: 40 }]}
              value={text}
              onChangeText={setText}
              placeholder={`Message ${partnerName}...`}
              placeholderTextColor={COLORS.textMuted}
              multiline
              maxLength={1000}
              returnKeyType="send"
              onSubmitEditing={handleSend}
              onContentSizeChange={(e) => {
                if (isKeyboardVisible) {
                  savedHeight.current = Math.min(Math.max(40, e.nativeEvent.contentSize.height), 110);
                }
              }}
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
        </View>
      )}

      {showReactionPicker && selectedMessage && (
        <Modal visible={true} animationType="fade" transparent onRequestClose={() => setShowReactionPicker(false)}>
          <Pressable 
            style={styles.emojiModalOverlay}
            onPress={() => setShowReactionPicker(false)}
          >
            <Pressable style={styles.emojiModalContentNew} onPress={(e) => e.stopPropagation()}>
              <EmojiPicker onSelect={(emoji) => { reactToMessage(selectedMessage.id, emoji); setSelectedMessage(null); setShowReactionPicker(false); }} theme={state.theme} mode="reaction" />
            </Pressable>
          </Pressable>
        </Modal>
      )}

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
            <EmojiPicker onSelect={(emoji) => { setText(text + emoji); setShowEmojiPicker(false); }} theme={state.theme} mode="message" />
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
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 26,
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
    minHeight: 40,
  },
  textInput: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: COLORS.text,
    paddingTop: 10,
    paddingBottom: 10,
    ...(Platform.OS === 'web' ? { height: 40 } : { minHeight: 40, maxHeight: 110, lineHeight: 22 }),
  } as any,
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
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 16,
    zIndex: 10,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  messageActionsFooter: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.bgCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    zIndex: 100,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 32,
  },
  actionBtn: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    padding: 8,
  },
  actionText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: COLORS.text,
  },
  emojiModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  emojiModalContentNew: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    width: '90%',
    height: '70%',
    overflow: 'hidden',
  },

  overlayTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  overlayBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },

  replyBubble: {
    backgroundColor: COLORS.bgElevated,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent,
    borderRadius: 6,
    padding: 6,
    marginBottom: 6,
  },
  replyToLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.accent,
    marginBottom: 2,
  },
  replyToText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: COLORS.textSecondary,
  },
  editedText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
    fontStyle: 'italic',
    marginTop: 2,
  },
  deletedBubble: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    opacity: 0.6,
  },
  deletedText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  deletedTime: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
    fontStyle: 'italic',
    marginTop: 2,
  },
  reactions: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
  },
  reaction: {
    fontSize: 16,
  },
  dateSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    paddingHorizontal: 16,
  },
  dateLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dateText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textMuted,
    marginHorizontal: 12,
  },
  scrollToBottomBtn: {
    position: 'absolute',
    bottom: 80,
    alignSelf: 'center',
    zIndex: 50,
  },
  scrollBtnPressable: {},

  scrollBtnGrad: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(233, 39, 77, 0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backdropFilter: 'blur(10px)',
  } as any,
  replyPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COLORS.bgElevated,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  replyPreviewContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  replyPreviewText: {
    flex: 1,
  },
  replyPreviewLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.accent,
  },
  replyPreviewMessage: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  inputBarAndroid: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.bg,
    paddingBottom: 10,
  },
});
