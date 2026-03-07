import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Tabs, router } from "expo-router";
import { NativeTabs, Icon, Label } from "expo-router/unstable-native-tabs";
import { BlurView } from "expo-blur";
import { SymbolView } from "expo-symbols";
import { Platform, StyleSheet, View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect } from "react";
import { useApp } from "@/context/AppContext";

function NativeTabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Icon sf={{ default: "message", selected: "message.fill" }} />
        <Label>Chat</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="memories">
        <Icon sf={{ default: "photo.on.rectangle", selected: "photo.fill.on.rectangle.fill" }} />
        <Label>Memories</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="mood">
        <Icon sf={{ default: "heart", selected: "heart.fill" }} />
        <Label>Mood</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <Icon sf={{ default: "person.2", selected: "person.2.fill" }} />
        <Label>Us</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const isWeb = Platform.OS === "web";
  const isIOS = Platform.OS === "ios";
  const { state, COLORS, clearUnreadMessages } = useApp();
  const [isTabBarVisible, setIsTabBarVisible] = React.useState(true);

  return (
    <>
    <Tabs
      screenOptions={{
        headerShown: false,
        headerStyle: {
          backgroundColor: COLORS.bg,
        },
        headerTintColor: COLORS.text,
        headerTitleStyle: {
          fontFamily: "Inter_600SemiBold",
        },
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.tabIconDefault,
        tabBarStyle: isTabBarVisible ? {
          backgroundColor: isIOS ? "transparent" : COLORS.bg,
          borderTopWidth: isWeb ? 1 : 0,
          borderTopColor: COLORS.border,
          elevation: 0,
          ...(isWeb ? { height: 60 } : {}),
        } : { display: 'none' },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView intensity={80} tint={state.theme === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
          ) : isWeb ? (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.bg }]} />
          ) : null,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          headerShown: true,
          headerRight: () => (
            <Pressable onPress={() => setIsTabBarVisible(false)} style={{ marginRight: 15 }}>
              <Ionicons name="chevron-down" size={24} color={COLORS.text} />
            </Pressable>
          ),
          tabBarIcon: ({ color }) =>
            Platform.OS === "ios" ? (
              <SymbolView name="house.fill" tintColor={color} size={22} />
            ) : (
              <Ionicons name="home" size={22} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="memories"
        options={{
          title: "Memories",
          headerShown: true,
          headerRight: () => (
            <Pressable onPress={() => setIsTabBarVisible(false)} style={{ marginRight: 15 }}>
              <Ionicons name="chevron-down" size={24} color={COLORS.text} />
            </Pressable>
          ),
          tabBarIcon: ({ color }) =>
            Platform.OS === "ios" ? (
              <SymbolView name="photo.on.rectangle" tintColor={color} size={22} />
            ) : (
              <Ionicons name="images" size={22} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: "Chat",
          tabBarStyle: { display: 'none' },
          tabBarIcon: ({ color }) => (
            <View style={{ position: 'relative' }}>
              {Platform.OS === "ios" ? (
                <SymbolView name="message.fill" tintColor={color} size={22} />
              ) : (
                <Ionicons name="chatbubble" size={22} color={color} />
              )}
              {state.hasUnreadMessages && (
                <View style={{
                  position: 'absolute',
                  top: -2,
                  right: -2,
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: COLORS.accent,
                }} />
              )}
            </View>
          ),
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push('/chat');
          },
        }}
      />
      <Tabs.Screen
        name="mood"
        options={{
          title: "Mood",
          headerShown: true,
          headerRight: () => (
            <Pressable onPress={() => setIsTabBarVisible(false)} style={{ marginRight: 15 }}>
              <Ionicons name="chevron-down" size={24} color={COLORS.text} />
            </Pressable>
          ),
          tabBarIcon: ({ color }) =>
            Platform.OS === "ios" ? (
              <SymbolView name="heart.fill" tintColor={color} size={22} />
            ) : (
              <Ionicons name="heart" size={22} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Us",
          headerShown: true,
          headerRight: () => (
            <Pressable onPress={() => setIsTabBarVisible(false)} style={{ marginRight: 15 }}>
              <Ionicons name="chevron-down" size={24} color={COLORS.text} />
            </Pressable>
          ),
          tabBarIcon: ({ color }) =>
            Platform.OS === "ios" ? (
              <SymbolView name="person.2.fill" tintColor={color} size={22} />
            ) : (
              <Ionicons name="people" size={22} color={color} />
            ),
        }}
      />
    </Tabs>
    {!isTabBarVisible && (
      <Pressable
        style={{
          position: 'absolute',
          bottom: 20,
          right: 20,
          width: 50,
          height: 50,
          borderRadius: 25,
          backgroundColor: COLORS.accent,
          alignItems: 'center',
          justifyContent: 'center',
          elevation: 5,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
        }}
        onPress={() => setIsTabBarVisible(true)}
      >
        <Ionicons name="menu" size={24} color="#fff" />
      </Pressable>
    )}
  </>
  );
}

export default function TabLayout() {
  const { state } = useApp();

  useEffect(() => {
    if (!state.isOnboarded) {
      router.replace("/onboarding");
    }
  }, [state.isOnboarded]);

  if (!state.isOnboarded) return null;

  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}
