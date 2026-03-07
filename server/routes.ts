import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "node:http";
import { WebSocketServer, WebSocket } from "ws";

interface Client {
  ws: WebSocket;
  userId: string;
  coupleId: string;
}

interface UserProfile {
  userId: string;
  name: string;
  nickname: string;
  birthday: string;
  bio: string;
  favoriteThings: string;
  relationshipStart: string;
}

interface Couple {
  coupleId: string;
  users: string[];
  profiles: Map<string, UserProfile>;
}

const clients = new Map<string, Client>();
const couples = new Map<string, Couple>();

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(express.json());
  
  app.post("/api/pair", (req, res) => {
    const { userId, coupleId, profile } = req.body;
    
    if (!couples.has(coupleId)) {
      couples.set(coupleId, { coupleId, users: [], profiles: new Map() });
    }
    
    const couple = couples.get(coupleId)!;
    
    if (couple.users.length >= 2 && !couple.users.includes(userId)) {
      return res.status(400).json({ error: "Room full" });
    }
    
    if (!couple.users.includes(userId)) {
      couple.users.push(userId);
    }
    
    couple.profiles.set(userId, profile);
    
    const partnerProfile = Array.from(couple.profiles.values()).find(p => p.userId !== userId);
    
    res.json({ success: true, partnerProfile });
  });

  app.get("/api/partner/:coupleId/:userId", (req, res) => {
    const { coupleId, userId } = req.params;
    const couple = couples.get(coupleId);
    
    if (!couple) {
      return res.json({ partnerProfile: null });
    }
    
    const partnerProfile = Array.from(couple.profiles.values()).find(p => p.userId !== userId);
    res.json({ partnerProfile });
  });

  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws: WebSocket) => {
    let currentClient: Client | null = null;
    console.log('New WebSocket connection');

    ws.on("message", (data: Buffer) => {
      try {
        const msg = JSON.parse(data.toString());
        console.log('Received message:', msg);

        if (msg.type === "join") {
          currentClient = { ws, userId: msg.userId, coupleId: msg.coupleId };
          clients.set(msg.userId, currentClient);
          console.log(`User ${msg.userId} joined room ${msg.coupleId}`);
          console.log('Total clients:', clients.size);
          
          // Store profile if provided
          if (msg.profile) {
            if (!couples.has(msg.coupleId)) {
              couples.set(msg.coupleId, { coupleId: msg.coupleId, users: [], profiles: new Map() });
            }
            const couple = couples.get(msg.coupleId)!;
            if (!couple.users.includes(msg.userId)) {
              couple.users.push(msg.userId);
            }
            couple.profiles.set(msg.userId, msg.profile);
          }
          
          // Notify other clients in the room
          const couple = couples.get(msg.coupleId);
          if (couple && msg.profile) {
            clients.forEach((client) => {
              if (client.coupleId === msg.coupleId && client.userId !== msg.userId) {
                client.ws.send(JSON.stringify({ type: "profile", profile: msg.profile }));
              }
            });
          }
        }

        if (msg.type === "message" && currentClient) {
          console.log(`Broadcasting message from ${currentClient.userId} in room ${currentClient.coupleId}`);
          let sent = 0;
          clients.forEach((client) => {
            if (client.coupleId === currentClient!.coupleId && client.userId !== currentClient!.userId) {
              client.ws.send(JSON.stringify(msg));
              sent++;
              console.log(`Message sent to ${client.userId}`);
            }
          });
          console.log(`Message sent to ${sent} clients`);
        }

        if (msg.type === "profile" && currentClient) {
          clients.forEach((client) => {
            if (client.coupleId === currentClient!.coupleId && client.userId !== currentClient!.userId) {
              client.ws.send(JSON.stringify(msg));
            }
          });
        }

        if (msg.type === "edit") {
          clients.forEach((client) => {
            if (client.coupleId === currentClient!.coupleId && client.userId !== currentClient!.userId) {
              client.ws.send(JSON.stringify(msg));
            }
          });
        }

        if (msg.type === "delete") {
          clients.forEach((client) => {
            if (client.coupleId === currentClient!.coupleId && client.userId !== currentClient!.userId) {
              client.ws.send(JSON.stringify(msg));
            }
          });
        }

        if (msg.type === "reaction") {
          clients.forEach((client) => {
            if (client.coupleId === currentClient!.coupleId && client.userId !== currentClient!.userId) {
              client.ws.send(JSON.stringify(msg));
            }
          });
        }

        if (msg.type === "delivered" || msg.type === "read") {
          console.log(`Received ${msg.type} confirmation for message ${msg.messageId}`);
          // Send back to the original sender
          const senderClient = Array.from(clients.values()).find(client => 
            client.coupleId === currentClient!.coupleId && client.userId !== currentClient!.userId
          );
          if (senderClient) {
            console.log(`Forwarding ${msg.type} confirmation to sender`);
            senderClient.ws.send(JSON.stringify(msg));
          } else {
            console.log('Sender client not found for confirmation');
          }
        }
      } catch (e) {
        console.error('Error processing message:', e);
      }
    });

    ws.on("close", () => {
      if (currentClient) {
        console.log(`User ${currentClient.userId} disconnected`);
        clients.delete(currentClient.userId);
      }
    });
  });

  return httpServer;
}
