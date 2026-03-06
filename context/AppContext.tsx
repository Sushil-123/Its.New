import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Mood = "happy" | "sad" | "tired" | "excited" | "in_love" | "anxious" | "peaceful";

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  read: boolean;
  edited?: boolean;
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
}

export interface AppState {
  userId: string;
  partnerId: string | null;
  coupleId: string | null;
  inviteCode: string | null;
  profile: UserProfile;
  partnerProfile: PartnerProfile | null;
  messages: Message[];
  memories: Memory[];
  moods: MoodEntry[];
  isOnboarded: boolean;
  isPinEnabled: boolean;
  pin: string;
  isUnlocked: boolean;
}

interface AppContextValue {
  state: AppState;
  sendMessage: (text: string) => void;
  markMessageRead: (id: string) => void;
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
  lock: () => void;
  getMyCurrentMood: () => MoodEntry | undefined;
  getPartnerCurrentMood: () => MoodEntry | undefined;
  getDaysTogether: () => number;
  getNextAnniversary: () => number;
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
    profile: DEFAULT_PROFILE,
    partnerProfile: null,
    messages: [],
    memories: [],
    moods: [],
    isOnboarded: false,
    isPinEnabled: false,
    pin: "",
    isUnlocked: true,
  });
  const [loaded, setLoaded] = useState(false);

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

  const sendMessage = (text: string) => {
    const msg: Message = {
      id: generateId(),
      senderId: state.userId,
      text,
      timestamp: Date.now(),
      read: false,
    };
    setState((prev) => ({ ...prev, messages: [...prev.messages, msg] }));
  };

  const markMessageRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === id ? { ...m, read: true } : m)),
    }));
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
    const code = generateInviteCodeValue();
    setState((prev) => ({ ...prev, inviteCode: code }));
    return code;
  };

  const pairWithCode = (code: string): boolean => {
    if (code.length === 8) {
      const coupleId = generateId();
      const partnerId = generateId();
      const demoPartner: PartnerProfile = {
        id: partnerId,
        name: "Your Love",
        nickname: "Sweetheart",
        birthday: "",
        bio: "Waiting for you to connect...",
        favoriteThings: "",
        photoUri: undefined,
      };
      setState((prev) => ({
        ...prev,
        partnerId,
        coupleId,
        partnerProfile: demoPartner,
      }));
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

  const value = useMemo(() => ({
    state,
    sendMessage,
    markMessageRead,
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
    getMyCurrentMood,
    getPartnerCurrentMood,
    getDaysTogether,
    getNextAnniversary,
  }), [state]);

  if (!loaded) return null;

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
