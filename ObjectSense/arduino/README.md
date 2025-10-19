# NodeMCU Wearable Setup Guide

## Hardware Requirements

- **NodeMCU ESP8266** development board
- **2x Servo Motors** (SG90 or similar) for vibration feedback
- **USB cable** for programming and power
- **Optional**: Battery pack for portable operation

## Wiring Diagram

```
NodeMCU Pin    →    Servo Motor
----------------------------------------
D1 (GPIO5)     →    Left Servo (Signal)
D2 (GPIO4)     →    Right Servo (Signal)
3.3V           →    Both Servos (VCC)
GND            →    Both Servos (GND)
```

**Important Notes:**
- Servos draw significant current. For portable operation, use an external battery pack.
- Connect servo VCC to 3.3V or use external 5V power supply with shared ground.
- Ensure all grounds (NodeMCU + Servos + Power) are connected together.

## Software Requirements

### Arduino IDE Setup

1. **Install Arduino IDE**
   - Download from: https://www.arduino.cc/en/software

2. **Add ESP8266 Board Support**
   - Open Arduino IDE
   - Go to: `File → Preferences`
   - Add to "Additional Board Manager URLs":
     ```
     http://arduino.esp8266.com/stable/package_esp8266com_index.json
     ```
   - Go to: `Tools → Board → Boards Manager`
   - Search for "esp8266"
   - Install "esp8266 by ESP8266 Community"

3. **Install Required Libraries**
   - Go to: `Tools → Manage Libraries`
   - Install:
     - `ArduinoJson` by Benoit Blanchon
     - `WebSockets` by Markus Sattler

4. **Install Servo Library** (usually pre-installed)
   - If not available, install `Servo` library

## Configuration

1. **Open the sketch**
   - Open `nodemcu_wearable.ino` in Arduino IDE

2. **Update WiFi credentials**
   ```cpp
   const char* WIFI_SSID = "YOUR_WIFI_SSID";
   const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
   ```

3. **Update server IP address**
   - Find your server's IP address:
     - On the server, run: `hostname -I` (Linux) or `ipconfig` (Windows)
   - Update in code:
   ```cpp
   const char* SERVER_IP = "192.168.1.100";  // Your server IP
   ```

4. **Device ID** (optional, for multiple wearables)
   ```cpp
   const char* DEVICE_ID = "default";  // Keep as "default" for single device
   ```

## Uploading to NodeMCU

1. **Connect NodeMCU** to computer via USB

2. **Select Board**
   - Go to: `Tools → Board → ESP8266 Boards`
   - Select: `NodeMCU 1.0 (ESP-12E Module)`

3. **Select Port**
   - Go to: `Tools → Port`
   - Select the port showing your NodeMCU (e.g., COM3, /dev/ttyUSB0)

4. **Upload**
   - Click the "Upload" button (→)
   - Wait for "Done uploading" message

5. **Monitor Serial Output**
   - Go to: `Tools → Serial Monitor`
   - Set baud rate to: `115200`
   - You should see:
     ```
     === Assistive Wearable Starting ===
     Servos initialized
     Connecting to WiFi: YOUR_SSID
     WiFi connected!
     IP address: 192.168.1.XXX
     WebSocket connected
     Registering as device: {...}
     Registration acknowledged
     Testing vibration motors...
     Test complete - device ready!
     ```

## Troubleshooting

### WiFi Connection Issues
- Verify SSID and password are correct
- Ensure NodeMCU and server are on same network
- Check WiFi signal strength

### WebSocket Connection Issues
- Verify server IP address is correct
- Ensure server is running (port 5000)
- Check firewall settings on server

### Servo Issues
- Check wiring connections
- Verify servo power supply is adequate
- Test servos individually with simple sketch

### Upload Issues
- Install CH340 USB driver if port not detected
- Try different USB cable
- Press FLASH button during upload if needed

## Usage

1. **Power on** the NodeMCU (USB or battery)
2. Wait for **WiFi connection** (LED should stop blinking)
3. Wait for **WebSocket registration** (servos will test)
4. **Open the phone app** and start finding objects
5. **Follow vibration feedback**:
   - Left servo vibrates → Move left
   - Right servo vibrates → Move right
   - Both vibrate → Object found!

## Multiple Device Setup

To use multiple wearables:

1. **Update DEVICE_ID** for each NodeMCU:
   ```cpp
   const char* DEVICE_ID = "device1";  // For first wearable
   const char* DEVICE_ID = "device2";  // For second wearable
   ```

2. **In phone app**, register with matching deviceId

3. Each phone will control its paired wearable only

## Power Consumption

- **Active (WiFi + Servos)**: ~200-300mA
- **Idle (WiFi only)**: ~70-100mA
- **Recommended battery**: 2000mAh or larger for ~6+ hours operation

## Safety Notes

- Servos can get warm during extended use
- Use proper insulation to prevent short circuits
- Test vibration intensity before extended use
- Keep wearable away from water

## Support

For issues or questions, check:
- Serial monitor output for debugging
- Server logs for connection issues
- Network connectivity between devices
