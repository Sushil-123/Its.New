import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { THEMES } from "@/constants/colors";

export type Mood = "happy" | "sad" | "tired" | "excited" | "in_love" | "anxious" | "peaceful";

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  read: boolean;
  delivered: boolean;
  edited?: boolean;
  editedAt?: number;
  reactions?: { [userId: string]: string };
  replyTo?: string;
  replyToText?: string;
  deleted?: boolean;
  deletedAt?: number;
  failed?: boolean;
}

export interface Memory {
  id: string;
  title: string;
  note: string;
  date: number;
  photoUri?: string;
}

export interface MoodEntry {
  id: string;
  mood: Mood;
  userId: string;
  timestamp: number;
  note?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  nickname: string;
  birthday: string;
  bio: string;
  favoriteThings: string;
  photoUri?: string;
  relationshipStart: string;
}

export interface PartnerProfile {
  id: string;
  name: string;
  nickname: string;
  birthday: string;
  bio: string;
  favoriteThings: string;
  photoUri?: string;
  partnerSetNickname?: string;
}

export interface AppState {
  userId: string;
  partnerId: string | null;
  coupleId: string | null;
  inviteCode: string | null;
  isPaired: boolean;
  profile: UserProfile;
  partnerProfile: PartnerProfile | null;
  messages: Message[];
  memories: Memory[];
  moods: MoodEntry[];
  isOnboarded: boolean;
  isPinEnabled: boolean;
  pin: string;
  isUnlocked: boolean;
  theme: 'dark' | 'light';
  hasUnreadMessages: boolean;
}

interface AppContextValue {
  state: AppState;
  COLORS: typeof THEMES.dark;
  sendMessage: (text: string, replyTo?: string, replyToText?: string) => void;
  editMessage: (id: string, text: string) => void;
  deleteMessage: (id: string, forEveryone: boolean) => void;
  reactToMessage: (messageId: string, reaction: string) => void;
  markMessageRead: (id: string) => void;
  markMessageDelivered: (id: string) => void;
  addMemory: (memory: Omit<Memory, "id">) => void;
  deleteMemory: (id: string) => void;
  setMood: (mood: Mood, note?: string) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  updatePartnerProfile: (profile: PartnerProfile) => void;
  completeOnboarding: (name: string, nickname: string, birthday: string, bio: string, relationshipStart: string) => void;
  generateInviteCode: () => string;
  pairWithCode: (code: string) => boolean;
  enablePin: (pin: string) => void;
  disablePin: () => void;
  unlock: (pin: string) => boolean;
  unpairPartner: () => void;
  getMyCurrentMood: () => MoodEntry | undefined;
  getPartnerCurrentMood: () => MoodEntry | undefined;
  getDaysTogether: () => number;
  getNextAnniversary: () => number;
  toggleTheme: () => void;
  setPartnerNickname: (nickname: string) => void;
  clearUnreadMessages: () => void;
}

const DEFAULT_PROFILE: UserProfile = {
  id: "",
  name: "",
  nickname: "",
  birthday: "",
  bio: "",
  favoriteThings: "",
  photoUri: undefined,
  relationshipStart: "",
};

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function generateInviteCodeValue(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEY = "@jelih_state";

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    userId: generateId(),
    partnerId: null,
    coupleId: null,
    inviteCode: null,
    isPaired: false,
    profile: DEFAULT_PROFILE,
    partnerProfile: null,
    messages: [],
    memories: [],
    moods: [],
    isOnboarded: false,
    isPinEnabled: false,
    pin: "",
    isUnlocked: true,
    theme: 'dark',
    hasUnreadMessages: false,
  });
  const [loaded, setLoaded] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const coupleIdRef = useRef<string | null>(null);
  const userIdRef = useRef<string>(state.userId);

  const COLORS = THEMES[state.theme];

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw);
          setState((prev) => ({ ...prev, ...saved, isUnlocked: !saved.isPinEnabled }));
        } catch {}
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const toSave = { ...state };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  }, [state, loaded]);

  useEffect(() => {
    userIdRef.current = state.userId;
    coupleIdRef.current = state.coupleId;
  }, [state.userId, state.coupleId]);

  useEffect(() => {
    if (!state.coupleId || !state.userId || !loaded) return;

    const getWsUrl = () => {
      if (typeof window !== 'undefined' && window.location) {
        return `ws://${window.location.hostname}:5000/ws`;
      }
      // For mobile devices, use your computer's IP address
      return 'ws://YOUR_ACTUAL_IP:5000/ws'; // Replace YOUR_ACTUAL_IP with your real IP
    };

    const ws = new WebSocket(getWsUrl());
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected, joining room:', state.coupleId);
      ws.send(JSON.stringify({ 
        type: "join", 
        userId: state.userId, 
        coupleId: state.coupleId,
        profile: {
          userId: state.userId,
          name: state.profile.name,
          nickname: state.profile.nickname,
          birthday: state.profile.birthday,
          bio: state.profile.bio,
          favoriteThings: state.profile.favoriteThings,
          relationshipStart: state.profile.relationshipStart,
        }
      }));
      
      const apiUrl = typeof window !== 'undefined' && window.location
        ? `http://${window.location.hostname}:5000/api/partner/${state.coupleId}/${state.userId}`
        : `http://192.168.1.100:5000/api/partner/${state.coupleId}/${state.userId}`; // Replace with your actual IP
      
      fetch(apiUrl)
        .then(res => res.json())
        .then(data => {
          if (data.partnerProfile) {
            setState((prev) => ({
              ...prev,
              partnerId: data.partnerProfile.userId,
              isPaired: true,
              partnerProfile: {
                id: data.partnerProfile.userId,
                name: data.partnerProfile.name,
                nickname: data.partnerProfile.nickname,
                birthday: data.partnerProfile.birthday,
                bio: data.partnerProfile.bio,
                favoriteThings: data.partnerProfile.favoriteThings,
              },
            }));
          }
        });
    };

    ws.onmessage = (event) => {
      console.log('Message received:', event.data);
      const msg = JSON.parse(event.data);
      if (msg.type === "message") {
        setState((prev) => ({ ...prev, messages: [...prev.messages, msg.message], hasUnreadMessages: true }));
        
        // Send delivery confirmation
        if (wsRef.current?.readyState === 1) {
          console.log('Sending delivery confirmation for message:', msg.message.id);
          wsRef.current.send(JSON.stringify({ type: "delivered", messageId: msg.message.id }));
        }
        
        // Send notification (only on native platforms and not in Expo Go)
        if (Platform.OS !== 'web' && Constants.appOwnership !== 'expo') {
          try {
            // eslint-disable-next-line @typescript-eslint/no-require-imports
            const Notifications = require('expo-notifications');
            Notifications.scheduleNotificationAsync({
              content: {
                title: state.partnerProfile?.nickname || state.partnerProfile?.name || "Partner",
                body: msg.message.text,
                sound: true,
              },
              trigger: null,
            });
          } catch (e) {
            console.log('Notification failed:', e);
          }
        }
      }
      if (msg.type === "delivered") {
        console.log('Received delivery confirmation for message:', msg.messageId);
        setState((prev) => ({
          ...prev,
          messages: prev.messages.map(m => m.id === msg.messageId ? { ...m, delivered: true, failed: false } : m)
        }));
      }
      if (msg.type === "read") {
        console.log('Received read confirmation for message:', msg.messageId);
        setState((prev) => ({
          ...prev,
          messages: prev.messages.map(m => m.id === msg.messageId ? { ...m, read: true } : m)
        }));
      }
      if (msg.type === "edit") {
        setState((prev) => ({
          ...prev,
          messages: prev.messages.map(m => m.id === msg.messageId ? { ...m, text: msg.text, edited: true, editedAt: Date.now() } : m)
        }));
      }
      if (msg.type === "delete") {
        setState((prev) => ({
          ...prev,
          messages: msg.unsent ? prev.messages.filter(m => m.id !== msg.messageId) : msg.forEveryone ? prev.messages.map(m => m.id === msg.messageId ? { ...m, deleted: true, text: "This message was deleted", deletedAt: msg.deletedAt } : m) : prev.messages
        }));
      }
      if (msg.type === "reaction") {
        setState((prev) => ({
          ...prev,
          messages: prev.messages.map(m => m.id === msg.messageId ? { ...m, reactions: { ...m.reactions, [msg.userId]: msg.reaction } } : m)
        }));
      }
      if (msg.type === "profile") {
        setState((prev) => ({
          ...prev,
          partnerId: msg.profile.userId,
          isPaired: true,
          partnerProfile: {
            id: msg.profile.userId,
            name: msg.profile.name,
            nickname: msg.profile.nickname,
            birthday: msg.profile.birthday,
            bio: msg.profile.bio,
            favoriteThings: msg.profile.favoriteThings,
          },
        }));
      }
      if (msg.type === "partnerNickname") {
        setState((prev) => ({
          ...prev,
          partnerProfile: prev.partnerProfile ? {
            ...prev.partnerProfile,
            partnerSetNickname: msg.nickname,
          } : null,
        }));
      }
    };

    ws.onerror = (error) => {
      console.log('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.coupleId, state.userId, loaded]);

  const sendMessage = (text: string, replyTo?: string, replyToText?: string) => {
    const msg: Message = {
      id: generateId(),
      senderId: state.userId,
      text,
      timestamp: Date.now(),
      read: false,
      delivered: false,
      replyTo,
      replyToText,
    };
    setState((prev) => ({ ...prev, messages: [...prev.messages, msg] }));
    
    console.log('Sending message:', msg, 'WebSocket state:', wsRef.current?.readyState);
    if (wsRef.current?.readyState === 1) {
      try {
        wsRef.current.send(JSON.stringify({ type: "message", message: msg }));
        console.log('Message sent via WebSocket');
      } catch (error) {
        console.log('Failed to send message:', error);
        setState((prev) => ({
          ...prev,
          messages: prev.messages.map(m => m.id === msg.id ? { ...m, failed: true } : m)
        }));
      }
    } else {
      console.log('WebSocket not connected, marking message as failed');
      setState((prev) => ({
        ...prev,
        messages: prev.messages.map(m => m.id === msg.id ? { ...m, failed: true } : m)
      }));
    }
  };

  const editMessage = (id: string, text: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map(m => m.id === id ? { ...m, text, edited: true, editedAt: Date.now() } : m)
    }));
    if (wsRef.current?.readyState === 1) {
      wsRef.current.send(JSON.stringify({ type: "edit", messageId: id, text }));
    }
  };

  const deleteMessage = (id: string, forEveryone: boolean) => {
    const message = state.messages.find(m => m.id === id);
    console.log('Deleting message:', message, 'forEveryone:', forEveryone);
    
    if (message?.senderId === state.userId && !forEveryone) {
      console.log('Unsending message');
      // Unsend - remove completely from both sides
      setState((prev) => ({ ...prev, messages: prev.messages.filter(m => m.id !== id) }));
      if (wsRef.current?.readyState === 1) {
        wsRef.current.send(JSON.stringify({ type: "delete", messageId: id, unsent: true }));
      }
    } else if (forEveryone) {
      console.log('Deleting for everyone');
      // Delete for everyone - mark as deleted
      setState((prev) => ({
        ...prev,
        messages: prev.messages.map(m => m.id === id ? { ...m, deleted: true, text: "This message was deleted", deletedAt: Date.now() } : m)
      }));
      if (wsRef.current?.readyState === 1) {
        wsRef.current.send(JSON.stringify({ type: "delete", messageId: id, forEveryone: true, deletedAt: Date.now() }));
      }
    } else {
      console.log('Removing for me only');
      // Remove for me only
      setState((prev) => ({ ...prev, messages: prev.messages.filter(m => m.id !== id) }));
    }
  };

  const reactToMessage = (messageId: string, reaction: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map(m => m.id === messageId ? { ...m, reactions: { ...m.reactions, [state.userId]: reaction } } : m)
    }));
    if (wsRef.current?.readyState === 1) {
      wsRef.current.send(JSON.stringify({ type: "reaction", messageId, reaction, userId: state.userId }));
    }
  };

  const markMessageDelivered = (id: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map(m => m.id === id ? { ...m, delivered: true } : m)
    }));
  };

  const markMessageRead = (id: string) => {
    console.log('Sending read confirmation for message:', id);
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === id ? { ...m, read: true } : m)),
    }));
    if (wsRef.current?.readyState === 1) {
      wsRef.current.send(JSON.stringify({ type: "read", messageId: id }));
    }
  };

  const addMemory = (memory: Omit<Memory, "id">) => {
    const newMemory: Memory = { ...memory, id: generateId() };
    setState((prev) => ({ ...prev, memories: [newMemory, ...prev.memories] }));
  };

  const deleteMemory = (id: string) => {
    setState((prev) => ({ ...prev, memories: prev.memories.filter((m) => m.id !== id) }));
  };

  const setMood = (mood: Mood, note?: string) => {
    const entry: MoodEntry = {
      id: generateId(),
      mood,
      userId: state.userId,
      timestamp: Date.now(),
      note,
    };
    setState((prev) => ({ ...prev, moods: [entry, ...prev.moods] }));
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...updates } }));
    
    if (wsRef.current?.readyState === 1 && state.coupleId) {
      wsRef.current.send(JSON.stringify({
        type: "profile",
        profile: {
          userId: state.userId,
          ...state.profile,
          ...updates,
        },
      }));
    }
  };

  const updatePartnerProfile = (profile: PartnerProfile) => {
    setState((prev) => ({ ...prev, partnerProfile: profile }));
  };

  const completeOnboarding = (name: string, nickname: string, birthday: string, bio: string, relationshipStart: string) => {
    setState((prev) => ({
      ...prev,
      isOnboarded: true,
      profile: { ...prev.profile, id: prev.userId, name, nickname, birthday, bio, favoriteThings: "", relationshipStart },
    }));
  };

  const generateInviteCode = (): string => {
    if (state.inviteCode && !state.isPaired) return state.inviteCode;
    const code = generateInviteCodeValue();
    
    setState((prev) => ({ ...prev, inviteCode: code, coupleId: code }));
    
    const apiUrl = typeof window !== 'undefined' && window.location
      ? `http://${window.location.hostname}:5000/api/pair`
      : 'http://192.168.1.100:5000/api/pair'; // Replace with your actual IP
    
    fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: state.userId,
        coupleId: code,
        profile: {
          userId: state.userId,
          name: state.profile.name,
          nickname: state.profile.nickname,
          birthday: state.profile.birthday,
          bio: state.profile.bio,
          favoriteThings: state.profile.favoriteThings,
          relationshipStart: state.profile.relationshipStart,
        },
      }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.partnerProfile) {
          setState((prev) => ({
            ...prev,
            partnerId: data.partnerProfile.userId,
            isPaired: true,
            partnerProfile: {
              id: data.partnerProfile.userId,
              name: data.partnerProfile.name,
              nickname: data.partnerProfile.nickname,
              birthday: data.partnerProfile.birthday,
              bio: data.partnerProfile.bio,
              favoriteThings: data.partnerProfile.favoriteThings,
            },
          }));
        }
      });
    
    return code;
  };

  const pairWithCode = (code: string): boolean => {
    if (code.length === 8) {
      const apiUrl = typeof window !== 'undefined' && window.location
        ? `http://${window.location.hostname}:5000/api/pair`
        : 'http://192.168.1.100:5000/api/pair'; // Replace with your actual IP
      
      setState((prev) => ({
        ...prev,
        coupleId: code,
        inviteCode: code,
      }));
      
      fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: state.userId,
          coupleId: code,
          profile: {
            userId: state.userId,
            name: state.profile.name,
            nickname: state.profile.nickname,
            birthday: state.profile.birthday,
            bio: state.profile.bio,
            favoriteThings: state.profile.favoriteThings,
            relationshipStart: state.profile.relationshipStart,
          },
        }),
      })
        .then(res => res.json())
        .then(data => {
          if (data.partnerProfile) {
            setState((prev) => ({
              ...prev,
              partnerId: data.partnerProfile.userId,
              isPaired: true,
              partnerProfile: {
                id: data.partnerProfile.userId,
                name: data.partnerProfile.name,
                nickname: data.partnerProfile.nickname,
                birthday: data.partnerProfile.birthday,
                bio: data.partnerProfile.bio,
                favoriteThings: data.partnerProfile.favoriteThings,
              },
            }));
          }
        });
      
      return true;
    }
    return false;
  };

  const enablePin = (pin: string) => {
    setState((prev) => ({ ...prev, isPinEnabled: true, pin, isUnlocked: true }));
  };

  const disablePin = () => {
    setState((prev) => ({ ...prev, isPinEnabled: false, pin: "", isUnlocked: true }));
  };

  const unlock = (pin: string): boolean => {
    if (pin === state.pin) {
      setState((prev) => ({ ...prev, isUnlocked: true }));
      return true;
    }
    return false;
  };

  const lock = () => {
    setState((prev) => ({ ...prev, isUnlocked: false }));
  };

  const unpairPartner = () => {
    setState((prev) => ({ ...prev, partnerId: null, coupleId: null, inviteCode: null, isPaired: false, partnerProfile: null }));
  };

  const getMyCurrentMood = (): MoodEntry | undefined => {
    return state.moods.find((m) => m.userId === state.userId);
  };

  const getPartnerCurrentMood = (): MoodEntry | undefined => {
    return state.moods.find((m) => m.userId === state.partnerId);
  };

  const getDaysTogether = (): number => {
    if (!state.profile.relationshipStart) return 0;
    const start = new Date(state.profile.relationshipStart);
    const now = new Date();
    const diff = now.getTime() - start.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  };

  const getNextAnniversary = (): number => {
    if (!state.profile.relationshipStart) return 0;
    const start = new Date(state.profile.relationshipStart);
    const now = new Date();
    const thisYear = new Date(now.getFullYear(), start.getMonth(), start.getDate());
    const nextYear = new Date(now.getFullYear() + 1, start.getMonth(), start.getDate());
    const next = thisYear > now ? thisYear : nextYear;
    return Math.ceil((next.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  };

  const toggleTheme = () => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  };

  const setPartnerNickname = (nickname: string) => {
    if (wsRef.current?.readyState === 1) {
      wsRef.current.send(JSON.stringify({
        type: "partnerNickname",
        nickname,
      }));
    }
  };

  const clearUnreadMessages = () => {
    setState((prev) => ({ ...prev, hasUnreadMessages: false }));
  };

  const value = useMemo(() => ({
    state,
    COLORS,
    sendMessage,
    editMessage,
    deleteMessage,
    reactToMessage,
    markMessageRead,
    markMessageDelivered,
    addMemory,
    deleteMemory,
    setMood,
    updateProfile,
    updatePartnerProfile,
    completeOnboarding,
    generateInviteCode,
    pairWithCode,
    enablePin,
    disablePin,
    unlock,
    lock,
    unpairPartner,
    getMyCurrentMood,
    getPartnerCurrentMood,
    getDaysTogether,
    getNextAnniversary,
    toggleTheme,
    setPartnerNickname,
    clearUnreadMessages,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [state, COLORS]);

  if (!loaded) return null;

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
