# Object Finder - Assistive Wearable App

## Overview
An assistive wearable application designed for visually impaired users to track and locate household objects using voice commands, phone sensors, and haptic feedback through NodeMCU-controlled vibration motors.

## Purpose & Goals
- Enable visually impaired users to independently locate household objects
- Use voice-first interaction with Web Speech API
- Provide directional guidance through vibration feedback (left/right wearable motors)
- Simple calibration process using phone orientation sensors
- Real-time communication with NodeMCU wearable via WebSocket

## Tech Stack
### Frontend
- React 18 with TypeScript
- Wouter for routing
- TanStack Query for state management
- Tailwind CSS + shadcn/ui components
- Web Speech API for voice recognition
- Device Orientation API for position tracking
- WebSocket for real-time NodeMCU communication

### Backend
- Express.js
- WebSocket server (ws library)
- In-memory storage (MemStorage)
- RESTful API for object CRUD

### Hardware Integration
- NodeMCU ESP8266/ESP32
- Vibration motors (left and right sides)
- WiFi connection to phone app

## Project Architecture

### Data Model (`shared/schema.ts`)
```typescript
objects {
  id: string (UUID)
  name: string
  x: number (orientation beta)
  y: number (orientation gamma)
  z: number (orientation alpha)
  timestamp: number
}
```

### API Endpoints
- `GET /api/objects` - Get all tracked objects
- `POST /api/objects` - Create new calibrated object
- `DELETE /api/objects/:id` - Delete object
- `WebSocket /ws` - Real-time vibration commands

### Pages & Routes
1. **Home (`/`)** - Voice command hub, shows tracked object count
2. **Calibrate (`/calibrate`)** - Two-step calibration: voice input → position capture
3. **Find (`/find?object=name`)** - Directional guidance mode with vibration feedback
4. **Objects (`/objects`)** - List, search, and manage tracked objects

### Key Components
- `ModeIndicator` - Shows current mode (ready/calibrating/finding) with color coding
- `VoiceButton` - Large circular microphone button with pulse animation
- `DirectionIndicator` - Shows left/right/found directional guidance
- `TranscriptDisplay` - Real-time speech recognition feedback
- `BottomNav` - Accessible bottom navigation bar
- `ThemeToggle` - Dark/light mode support

### Voice Commands
- "Find [object name]" - Locate calibrated object
- "Calibrate" - Start calibration mode
- "Objects" or "List" - View tracked objects

## User Flow

### Calibration Flow
1. User navigates to Calibration mode
2. Tap microphone and say object name (e.g., "Keys")
3. Hold phone near object and tap "Capture Position"
4. App records device orientation (x, y, z) as object location
5. Object saved to database

### Finding Flow
1. User says "Find [object name]"
2. App searches database for matching object
3. Navigate to Finding mode
4. App calculates direction based on current vs. stored orientation
5. Sends WebSocket commands to NodeMCU:
   - `{ type: "vibrate", side: "left" }` - Move hand left
   - `{ type: "vibrate", side: "right" }` - Move hand right
   - `{ type: "vibrate", side: "both" }` - Object found!
6. User follows vibration feedback to locate object

## Design System

### Color Palette
**Light Mode:**
- Background: `0 0% 98%`
- Primary: `210 100% 45%` (blue)
- Success: `142 70% 40%` (green - calibration)
- Alert: `25 95% 50%` (orange - finding)

**Dark Mode:**
- Background: `220 15% 12%`
- Primary: `210 100% 65%` (bright blue)
- Success: `142 70% 50%` (green)
- Alert: `25 95% 60%` (orange)

### Typography
- Font: Inter (primary), JetBrains Mono (monospace)
- Headers: 48px (mode), 32px (actions), 24px (instructions)
- Large touch targets: minimum 56px height
- High contrast for accessibility

### Accessibility Features
- Voice-first interface
- Large touch targets (64px+ for primary buttons)
- High contrast color schemes
- Screen reader optimized
- Haptic feedback support
- Reduced motion respects user preferences

## WebSocket Protocol

### Device Registration System
The WebSocket server uses role-based access control with device-specific routing:

**Controller (Phone App):**
```typescript
// Registration
{
  type: "register",
  deviceType: "controller",
  deviceId: "default" // or unique ID for multi-device setups
}
```

**Device (NodeMCU Wearable):**
```typescript
// Registration
{
  type: "register",
  deviceType: "device",
  deviceId: "default" // must match controller's deviceId
}
```

### Controller → Server Messages
```typescript
// Vibration command (only controllers can send)
{
  type: "vibrate",
  side: "left" | "right" | "both" | "stop",
  duration?: number,
  deviceId: "default" // targets specific wearable
}

// Calibration complete (logging/analytics)
{
  type: "calibration",
  objectName: string,
  position: { x, y, z }
}

// Finding object (logging/analytics)
{
  type: "find",
  objectName: string,
  currentPosition: { x, y, z }
}
```

### Server → Client Responses
```typescript
// Connection confirmed
{
  type: "connected",
  status: "ready",
  message: "Please register as controller or device"
}

// Acknowledgement
{
  type: "ack",
  messageType: "register" | "vibrate" | "calibration" | "find"
}

// Error response
{
  type: "error",
  error: string
}
```

### Server → Device (NodeMCU) Messages
```typescript
// Vibration command (routed from controller)
{
  type: "vibrate",
  side: "left" | "right" | "both" | "stop",
  duration?: number,
  deviceId: "default" // device validates this matches
}
```

### Security Model
- Only registered controllers can send vibration commands
- Devices can only receive commands, not send
- Each controller paired to specific device via deviceId
- Commands only reach devices with matching deviceId
- Unregistered clients are rejected

## NodeMCU Integration

### Arduino Code (`arduino/nodemcu_wearable.ino`)
Complete firmware with:
- WiFi connection and auto-reconnect
- WebSocket client with device registration
- JSON message parsing (ArduinoJson)
- Servo motor control for vibration feedback
- DeviceId validation (multi-device support)
- Automatic device testing on connection
- Comprehensive error handling and logging

### Hardware Setup
**Components:**
- NodeMCU ESP8266 board
- 2x Servo motors (SG90 or similar)
- USB cable or battery pack for power

**Wiring:**
```
NodeMCU Pin    →    Component
----------------------------------------
D1 (GPIO5)     →    Left Servo (Signal)
D2 (GPIO4)     →    Right Servo (Signal)
3.3V           →    Both Servos (VCC)
GND            →    Both Servos (GND)
```

**Setup Instructions:**
See `arduino/README.md` for complete setup guide including:
- Arduino IDE configuration
- Library installation (ArduinoJson, WebSockets, Servo)
- WiFi and server configuration
- Upload instructions
- Troubleshooting guide

## Recent Changes

### 2025-10-19: Complete MVP Implementation

**Task 1 - Frontend (Architect Approved):**
- Implemented complete schema with object tracking in `shared/schema.ts`
- Built all React pages: Home, Calibrate, Find, Objects
- Created custom hooks:
  - `useSpeechRecognition` - Web Speech API integration
  - `useDeviceOrientation` - iOS-compatible permission handling
  - `useWebSocket` - WebSocket client with auto-registration
- Designed accessible UI following Material Design principles
- Implemented dark/light theme support
- Added comprehensive loading/error states
- Fixed iOS permission handling (requires user gesture)

**Task 2 - Backend (Architect Approved):**
- Built Express server with REST API endpoints
- Implemented WebSocket server at `/ws` path
- Created device registration system:
  - Role-based access (controller vs device)
  - Device-specific routing via deviceId
  - Security: only controllers can send commands
- Added message validation with Zod schemas
- Implemented acknowledgement/error responses
- Integrated MemStorage for object CRUD
- Multi-device support ready

**Task 3 - Integration & Arduino (Architect Approved):**
- Created `useWebSocket` hook with proper registration
- Updated Find page with WebSocket integration
- Added connection status indicator in UI
- Implemented complete NodeMCU firmware:
  - WiFi connection with auto-reconnect
  - WebSocket client registration as 'device'
  - DeviceId validation for multi-device support
  - Servo motor control for vibration feedback
  - Automatic device testing on startup
- Created comprehensive Arduino setup guide
- Fixed critical routing issues:
  - DeviceId inclusion in vibration commands
  - Registration gating to prevent error spam
  - NodeMCU deviceId validation

## User Preferences
- Dark mode by default (better for low-light accessibility)
- Voice-first interaction (minimal manual input)
- Large, clear UI elements
- High contrast colors
- Immediate haptic feedback

## Development Notes
- Speech recognition requires HTTPS or localhost
- Device orientation needs user permission on iOS
- WebSocket connection auto-reconnects
- In-memory storage (data lost on server restart)
- Position tracking uses phone orientation as proxy for 3D space
- Production version would use more sophisticated positioning (AR, computer vision, etc.)

## Next Steps (Future Enhancements)
- Computer vision for more accurate object position detection
- Distance estimation (closer/farther vibration patterns)
- 3D spatial mapping of room layout
- Bluetooth Low Energy option for NodeMCU
- Object categories and tags
- Multi-user support
- Cloud persistence
- Voice feedback (text-to-speech)
