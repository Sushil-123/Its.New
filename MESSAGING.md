# Real-Time Messaging Implementation

## How It Works

1. **WebSocket Server**: Located in `server/routes.ts`, handles real-time message transfer
2. **Local Storage**: All messages are stored in AsyncStorage on each device
3. **No Database**: Server only transfers messages, doesn't store them

## Flow

1. User A generates a code (room ID)
2. User B enters the code
3. Both users connect to WebSocket with the same `coupleId` (the code)
4. When User A sends a message:
   - Message saved to User A's local storage
   - Message sent through WebSocket to server
   - Server forwards to User B (same coupleId)
   - User B receives and saves to their local storage

## Running

**IMPORTANT: You must run BOTH server and app for messaging to work**

```bash
# Terminal 1: Start server (REQUIRED for messaging)
npm run server:dev

# Terminal 2: Start Expo
npm run expo:dev
```

Server runs on port 5000, WebSocket available at `ws://localhost:5000/ws`

## Note

- App works without server, but messages won't transfer between users
- Messages are always saved locally even if server is offline
- When server starts, new messages will transfer in real-time
