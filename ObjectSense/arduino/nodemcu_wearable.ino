/**
 * NodeMCU Assistive Wearable for Visually Impaired Users
 * 
 * Hardware Requirements:
 * - NodeMCU ESP8266 board
 * - 2x Servo motors (for vibration feedback on left/right hands)
 * - Power supply (USB or battery pack)
 * 
 * Connections:
 * - Left servo: GPIO D1 (GPIO5)
 * - Right servo: GPIO D2 (GPIO4)
 * 
 * Configuration:
 * - Update WIFI_SSID and WIFI_PASSWORD with your network credentials
 * - Update SERVER_IP with your server's IP address
 * - Update DEVICE_ID if using multiple wearables
 */

#include <ESP8266WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>
#include <Servo.h>

// WiFi Configuration
const char* WIFI_SSID = "YOUR_WIFI_SSID";        // Replace with your WiFi SSID
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD"; // Replace with your WiFi password

// Server Configuration
const char* SERVER_IP = "192.168.1.100";  // Replace with your server IP address
const uint16_t SERVER_PORT = 5000;        // WebSocket server port
const char* DEVICE_ID = "default";        // Device identifier (change if using multiple wearables)

// Servo Configuration
#define LEFT_SERVO_PIN D1   // GPIO5
#define RIGHT_SERVO_PIN D2  // GPIO4

// Servo objects
Servo leftServo;
Servo rightServo;

// WebSocket client
WebSocketsClient webSocket;

// Connection state
bool isConnected = false;
bool isRegistered = false;

void setup() {
  Serial.begin(115200);
  Serial.println("\n\n=== Assistive Wearable Starting ===");
  
  // Initialize servos
  leftServo.attach(LEFT_SERVO_PIN);
  rightServo.attach(RIGHT_SERVO_PIN);
  
  // Set servos to neutral position
  leftServo.write(90);
  rightServo.write(90);
  
  Serial.println("Servos initialized");
  
  // Connect to WiFi
  connectWiFi();
  
  // Setup WebSocket
  webSocket.begin(SERVER_IP, SERVER_PORT, "/ws");
  webSocket.onEvent(webSocketEvent);
  webSocket.setReconnectInterval(5000);
  
  Serial.println("WebSocket configured");
}

void loop() {
  webSocket.loop();
}

void connectWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(WIFI_SSID);
  
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected!");
    Serial.print("IP address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nWiFi connection failed!");
  }
}

void webSocketEvent(WStype_t type, uint8_t * payload, size_t length) {
  switch(type) {
    case WStype_DISCONNECTED:
      Serial.println("WebSocket disconnected");
      isConnected = false;
      isRegistered = false;
      break;
      
    case WStype_CONNECTED:
      Serial.println("WebSocket connected");
      isConnected = true;
      
      // Register as device
      registerDevice();
      break;
      
    case WStype_TEXT:
      handleMessage((char*)payload);
      break;
      
    case WStype_ERROR:
      Serial.println("WebSocket error");
      break;
  }
}

void registerDevice() {
  if (!isConnected) {
    return;
  }
  
  // Create registration message
  StaticJsonDocument<200> doc;
  doc["type"] = "register";
  doc["deviceType"] = "device";
  doc["deviceId"] = DEVICE_ID;
  
  String message;
  serializeJson(doc, message);
  
  Serial.print("Registering as device: ");
  Serial.println(message);
  
  webSocket.sendTXT(message);
}

void handleMessage(const char* payload) {
  Serial.print("Message received: ");
  Serial.println(payload);
  
  // Parse JSON message
  StaticJsonDocument<512> doc;
  DeserializationError error = deserializeJson(doc, payload);
  
  if (error) {
    Serial.print("JSON parse error: ");
    Serial.println(error.c_str());
    return;
  }
  
  const char* type = doc["type"];
  
  if (strcmp(type, "connected") == 0) {
    Serial.println("Connection confirmed");
  }
  else if (strcmp(type, "ack") == 0) {
    const char* messageType = doc["messageType"];
    if (strcmp(messageType, "register") == 0) {
      Serial.println("Registration acknowledged");
      isRegistered = true;
      
      // Test vibration to confirm device is ready
      testVibration();
    }
  }
  else if (strcmp(type, "vibrate") == 0) {
    // Validate deviceId matches our DEVICE_ID
    const char* targetDeviceId = doc["deviceId"];
    
    // Only respond if deviceId matches (or is missing for backward compatibility)
    if (targetDeviceId != nullptr && strcmp(targetDeviceId, DEVICE_ID) != 0) {
      Serial.print("Ignoring vibration for different device: ");
      Serial.println(targetDeviceId);
      return;
    }
    
    const char* side = doc["side"];
    int duration = doc["duration"] | 300; // Default 300ms
    
    Serial.print("Vibration command: ");
    Serial.print(side);
    Serial.print(" for ");
    Serial.print(duration);
    Serial.println("ms");
    
    handleVibration(side, duration);
  }
  else if (strcmp(type, "error") == 0) {
    const char* errorMsg = doc["error"];
    Serial.print("Server error: ");
    Serial.println(errorMsg);
  }
}

void handleVibration(const char* side, int duration) {
  if (strcmp(side, "left") == 0) {
    vibrateLeft(duration);
  }
  else if (strcmp(side, "right") == 0) {
    vibrateRight(duration);
  }
  else if (strcmp(side, "both") == 0) {
    vibrateBoth(duration);
  }
  else if (strcmp(side, "stop") == 0) {
    stopVibration();
  }
}

void vibrateLeft(int duration) {
  Serial.println("LEFT vibration");
  
  // Rapid servo movement creates vibration effect
  for (int i = 0; i < duration / 20; i++) {
    leftServo.write(70);
    delay(10);
    leftServo.write(110);
    delay(10);
  }
  
  // Return to neutral
  leftServo.write(90);
}

void vibrateRight(int duration) {
  Serial.println("RIGHT vibration");
  
  // Rapid servo movement creates vibration effect
  for (int i = 0; i < duration / 20; i++) {
    rightServo.write(70);
    delay(10);
    rightServo.write(110);
    delay(10);
  }
  
  // Return to neutral
  rightServo.write(90);
}

void vibrateBoth(int duration) {
  Serial.println("BOTH vibration");
  
  // Rapid servo movement creates vibration effect
  for (int i = 0; i < duration / 20; i++) {
    leftServo.write(70);
    rightServo.write(70);
    delay(10);
    leftServo.write(110);
    rightServo.write(110);
    delay(10);
  }
  
  // Return to neutral
  leftServo.write(90);
  rightServo.write(90);
}

void stopVibration() {
  Serial.println("STOP vibration");
  
  // Return servos to neutral position
  leftServo.write(90);
  rightServo.write(90);
}

void testVibration() {
  Serial.println("Testing vibration motors...");
  
  // Quick test pattern
  vibrateLeft(200);
  delay(300);
  vibrateRight(200);
  delay(300);
  vibrateBoth(300);
  
  Serial.println("Test complete - device ready!");
}
