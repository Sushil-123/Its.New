# JeLih — Private Couple Messaging App

## Overview

JeLih is a private, intimate mobile application for couples in long-distance relationships. It provides a secure, personal space for two partners to communicate, share memories, and stay emotionally connected.

## Architecture

**Frontend**: Expo (React Native) with Expo Router for file-based navigation  
**Backend**: Express.js minimal server (port 5000) — serves as API relay  
**Storage**: AsyncStorage for local persistence  
**State**: React Context (AppContext) for global app state  

## Key Features

- **Animated Splash/Loader** — Custom heart logo animation on app start
- **Onboarding Flow** — Profile setup, partner pairing via invite codes
- **Private Chat** — Real-time-style messaging with delivered/read indicators, typing indicator
- **Memories Timeline** — Save shared moments with titles, notes, and dates
- **Mood Sharing** — Daily mood tracking with partner visibility and history
- **Partner Profile / Us Tab** — Relationship stats (days together, anniversary countdown), profile editing, partner connection
- **App Lock** — PIN protection for privacy
- **End-to-End Encryption UI** — Visual indicator in chat header

## File Structure

```
app/
  _layout.tsx          # Root layout with SplashLoader, providers
  onboarding.tsx       # Multi-step onboarding flow
  (tabs)/
    _layout.tsx        # Tab bar (NativeTabs for iOS 26, classic otherwise)
    index.tsx          # Chat screen
    memories.tsx       # Memories timeline
    mood.tsx           # Mood sharing
    profile.tsx        # Us / Profile / Connection screen

components/
  SplashLoader.tsx     # Custom animated splash/intro
  ErrorBoundary.tsx    # Error boundary
  ErrorFallback.tsx    # Error UI

context/
  AppContext.tsx        # Global state — messages, memories, moods, profiles

constants/
  colors.ts            # Dark theme: deep navy bg, rose accent
```

## Design

- Dark theme: `#0A0E1A` background, `#E8547A` rose accent
- Font: Inter (all weights)
- Native tabs with liquid glass on iOS 26+
- Animated entrance on splash screen

## Workflows

- **Start Backend**: `npm run server:dev` — Express on port 5000
- **Start Frontend**: `npm run expo:dev` — Expo Metro on port 8081
