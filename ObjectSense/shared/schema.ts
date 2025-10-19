import { z } from "zod";

// Simple Zod schemas for in-memory storage (no database dependencies)
export const objectSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Object name is required"),
  x: z.number(),
  y: z.number(),
  z: z.number(),
  timestamp: z.number(),
});

export const insertObjectSchema = objectSchema.omit({ id: true });

export type StoredObject = z.infer<typeof objectSchema>;
export type InsertObject = z.infer<typeof insertObjectSchema>;

// WebSocket message types for NodeMCU communication
export type VibrationCommand = {
  type: 'vibrate';
  side: 'left' | 'right' | 'both' | 'stop';
  duration?: number;
};

export type CalibrationData = {
  type: 'calibration';
  objectName: string;
  position: {
    x: number;
    y: number;
    z: number;
  };
};

export type FindCommand = {
  type: 'find';
  objectName: string;
  currentPosition: {
    x: number;
    y: number;
    z: number;
  };
};

export type WebSocketMessage = VibrationCommand | CalibrationData | FindCommand;
