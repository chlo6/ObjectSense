import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertObjectSchema, type WebSocketMessage } from "@shared/schema";
import { z } from "zod";

// WebSocket message validation schemas
const vibrationCommandSchema = z.object({
  type: z.literal('vibrate'),
  side: z.enum(['left', 'right', 'both', 'stop']),
  duration: z.number().optional(),
  deviceId: z.string().optional(), // Target device ID (optional, defaults to 'default')
});

const calibrationDataSchema = z.object({
  type: z.literal('calibration'),
  objectName: z.string(),
  position: z.object({
    x: z.number(),
    y: z.number(),
    z: z.number(),
  }),
});

const findCommandSchema = z.object({
  type: z.literal('find'),
  objectName: z.string(),
  currentPosition: z.object({
    x: z.number(),
    y: z.number(),
    z: z.number(),
  }),
});

const deviceRegistrationSchema = z.object({
  type: z.literal('register'),
  deviceType: z.enum(['controller', 'device']), // controller = phone, device = NodeMCU
  deviceId: z.string().default('default'), // Device identifier
});

const webSocketMessageSchema = z.union([
  vibrationCommandSchema,
  calibrationDataSchema,
  findCommandSchema,
  deviceRegistrationSchema,
]);

interface WebSocketClient {
  ws: WebSocket;
  type: 'controller' | 'device' | 'unknown'; // controller = phone app, device = NodeMCU
  deviceId?: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // API Routes

  // GET /api/objects - Get all tracked objects
  app.get("/api/objects", async (req, res) => {
    try {
      const objects = await storage.getAllObjects();
      res.json(objects);
    } catch (error) {
      console.error("Error fetching objects:", error);
      res.status(500).json({ error: "Failed to fetch objects" });
    }
  });

  // POST /api/objects - Create new object
  app.post("/api/objects", async (req, res) => {
    try {
      // Validate request body
      const validatedData = insertObjectSchema.parse(req.body);
      
      // Check if object with same name already exists
      const existing = await storage.getObjectByName(validatedData.name);
      if (existing) {
        return res.status(409).json({ 
          error: "Object with this name already exists" 
        });
      }

      const object = await storage.createObject(validatedData);
      res.status(201).json(object);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid request data",
          details: error.errors 
        });
      }
      console.error("Error creating object:", error);
      res.status(500).json({ error: "Failed to create object" });
    }
  });

  // DELETE /api/objects/:id - Delete object
  app.delete("/api/objects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({ error: "Object ID is required" });
      }

      const deleted = await storage.deleteObject(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Object not found" });
      }

      res.status(204).send();
    } catch (error) {
      console.error("Error deleting object:", error);
      res.status(500).json({ error: "Failed to delete object" });
    }
  });

  // GET /api/objects/search?q=query - Search objects
  app.get("/api/objects/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      
      if (!query) {
        return res.status(400).json({ error: "Search query is required" });
      }

      const objects = await storage.searchObjects(query);
      res.json(objects);
    } catch (error) {
      console.error("Error searching objects:", error);
      res.status(500).json({ error: "Failed to search objects" });
    }
  });

  // Create HTTP server
  const httpServer = createServer(app);

  // WebSocket Server for real-time NodeMCU communication
  // Use distinct path to avoid conflict with Vite's HMR websocket
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Track connected clients with their types
  const clients = new Map<WebSocket, WebSocketClient>();

  function sendToClient(client: WebSocketClient, message: any) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(message));
    }
  }

  function sendError(client: WebSocketClient, error: string) {
    sendToClient(client, {
      type: 'error',
      error,
      timestamp: Date.now(),
    });
  }

  function sendAck(client: WebSocketClient, messageType: string) {
    sendToClient(client, {
      type: 'ack',
      messageType,
      timestamp: Date.now(),
    });
  }

  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');
    
    // Initially, client type is unknown until registration
    const client: WebSocketClient = {
      ws,
      type: 'unknown',
    };
    clients.set(ws, client);

    ws.on('message', (data: Buffer) => {
      try {
        const rawMessage = JSON.parse(data.toString());
        
        // Validate message structure
        const validationResult = webSocketMessageSchema.safeParse(rawMessage);
        
        if (!validationResult.success) {
          console.error('Invalid WebSocket message:', validationResult.error);
          sendError(client, 'Invalid message format');
          return;
        }

        const message = validationResult.data;
        console.log('Received WebSocket message:', message);

        // Handle device registration
        if (message.type === 'register') {
          client.type = message.deviceType;
          client.deviceId = message.deviceId || 'default';
          console.log(`Client registered as ${message.deviceType} with ID: ${client.deviceId}`);
          sendAck(client, 'register');
          return;
        }

        // Handle vibration commands - route to specific NodeMCU device
        if (message.type === 'vibrate') {
          // Only controllers can send vibration commands
          if (client.type !== 'controller') {
            sendError(client, 'Only controllers can send vibration commands');
            return;
          }

          // Resolve target device ID in priority order:
          // 1. Explicit deviceId in message (override)
          // 2. Controller's registered deviceId
          // 3. Reject if neither exists
          const targetDeviceId = message.deviceId || client.deviceId;
          
          if (!targetDeviceId) {
            sendError(client, 'No target device specified. Please register first.');
            return;
          }
          
          let deviceFound = false;
          let devicesNotified = 0;
          
          clients.forEach((targetClient) => {
            // Send vibration commands ONLY to matching NodeMCU devices
            // Match by deviceId and ensure it's a device type, not a controller
            if (
              targetClient.type === 'device' && 
              targetClient.deviceId === targetDeviceId &&
              targetClient.ws !== ws
            ) {
              sendToClient(targetClient, message);
              devicesNotified++;
              deviceFound = true;
            }
          });

          if (!deviceFound) {
            console.warn(`No device found with ID: ${targetDeviceId}`);
            sendError(client, `Device '${targetDeviceId}' not connected`);
            return;
          }

          console.log(`Vibration command sent to ${devicesNotified} device(s) with ID: ${targetDeviceId}`);
          sendAck(client, 'vibrate');
          return;
        }

        // Handle calibration data (logging/analytics)
        if (message.type === 'calibration') {
          console.log('Calibration data received:', message);
          sendAck(client, 'calibration');
          return;
        }

        // Handle find command (logging/analytics)
        if (message.type === 'find') {
          console.log('Find command received:', message);
          sendAck(client, 'find');
          return;
        }

      } catch (error) {
        console.error('Error processing WebSocket message:', error);
        sendError(client, 'Failed to process message');
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      clients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });

    // Send connection confirmation
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ 
        type: 'connected', 
        status: 'ready',
        message: 'Please register as controller or device',
        timestamp: Date.now()
      }));
    }
  });

  wss.on('error', (error) => {
    console.error('WebSocket Server error:', error);
  });

  console.log('WebSocket server initialized at /ws');

  return httpServer;
}
