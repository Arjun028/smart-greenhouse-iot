# Smart Greenhouse Monitor

A desktop app built with **Electron + React + Vite + TypeScript** that connects to an Arduino Uno via **HC-05 Bluetooth** to monitor and control a real greenhouse in real-time.

---

## Hardware List

| Component | Details |
|---|---|
| Arduino Uno | Any revision |
| DS18B20 | Waterproof temperature sensor (OneWire) |
| Soil Moisture Sensor | Analog capacitive or resistive |
| 5V Cooling Fan | Controlled via 5V relay module |
| 5V Water Pump | Controlled via TIP122 NPN transistor |
| HC-05 Bluetooth | NOT HC-06 — has command mode |
| 4.7kΩ resistor | DS18B20 pull-up (data → VCC) |
| 1kΩ resistor | TIP122 base current limiter |
| 1N4007 diode | Flyback protection across pump |

---

## Wiring Diagram

### HC-05 Bluetooth Module

> **⚠️ IMPORTANT — Voltage Divider Required!**
> The HC-05 RX pin is 3.3V tolerant. Arduino TX outputs 5V, which **will damage HC-05** without a voltage divider.

```
Arduino        HC-05
─────────      ──────────
5V        ──►  VCC
GND       ──►  GND
Pin 2     ◄──  TX   (HC-05 transmits → Arduino receives, no divider needed)
Pin 3     ──►  RX   (via voltage divider below ↓)

Voltage Divider for Arduino Pin 3 → HC-05 RX:
  Pin 3 ──[1kΩ]──┬──► HC-05 RX
                 │
               [2kΩ]
                 │
                GND

(Use 1kΩ + 2kΩ or 2kΩ + 3.3kΩ — ratio must give ~3.3V from 5V)
```

### DS18B20 Temperature Sensor

```
DS18B20        Arduino
───────        ───────
Red  (VCC) ──► 5V
Black (GND) ─► GND
Yellow (DATA)─► Pin 4

Also: 4.7kΩ pull-up resistor between DATA and VCC
```

### Soil Moisture Sensor

```
Sensor         Arduino
──────         ───────
VCC   ──────►  5V
GND   ──────►  GND
AO    ──────►  A0  (analog output)
```

### Fan (via Relay Module)

```
Relay Module   Arduino
────────────   ───────
VCC   ──────►  5V
GND   ──────►  GND
IN    ──────►  Pin 7

Fan Power:
  COM ──── External 5V+
  NO  ──── Fan positive lead
  Fan negative ──── External GND
```

### Water Pump (via TIP122 NPN Transistor)

```
Arduino Pin 6 ──[1kΩ]──► TIP122 Base
                          TIP122 Collector ──► Pump negative
                          TIP122 Emitter  ──► GND

External 5V+ ──────────► Pump positive

Flyback protection:
  1N4007 diode across pump terminals (Cathode → positive, Anode → negative)
```

---

## Arduino Setup

### Required Libraries

Install via **Arduino IDE → Tools → Manage Libraries**:

1. **OneWire** by Paul Stoffregen
2. **DallasTemperature** by Miles Burton

### Sketch Location

```
smart-greenhouse-electron/
└── arduino/
    └── greenhouse.ino   ← open this in Arduino IDE
```

### Calibration (Important!)

Open the sketch and update these constants for your soil moisture sensor:

```cpp
#define MOISTURE_DRY  780   // ADC reading when sensor is in dry air
#define MOISTURE_WET  340   // ADC reading when sensor is submerged in water
```

**How to calibrate:**
1. Upload the sketch
2. Open Serial Monitor (9600 baud)
3. Hold sensor in dry air — note the ADC value printed → set as `MOISTURE_DRY`
4. Submerge sensor in water — note ADC value → set as `MOISTURE_WET`
5. Re-upload

---

## Data Protocol

### Arduino → App (every 2 seconds)

```json
{"temp":28.5,"moisture":62,"fan":0,"pump":0}
```

| Field | Type | Description |
|---|---|---|
| `temp` | float | Temperature in °C (DS18B20) |
| `moisture` | int | Soil moisture 0–100% |
| `fan` | 0 or 1 | Fan relay state |
| `pump` | 0 or 1 | Pump transistor state |

### App → Arduino (commands)

| Command | Action |
|---|---|
| `FAN_ON\n` | Turn cooling fan ON |
| `FAN_OFF\n` | Turn cooling fan OFF |
| `PUMP_ON\n` | Turn water pump ON |
| `PUMP_OFF\n` | Turn water pump OFF |

---

## HC-05 Pairing (Windows)

1. Power on your Arduino with HC-05 connected
2. HC-05 LED should **blink rapidly** (not paired)
3. Open **Windows Settings → Bluetooth → Add device**
4. Pair with `HC-05` — default PIN is **`1234`** (or `0000`)
5. After pairing, open **Device Manager → Ports (COM & LPT)**
6. You'll see **two** new COM ports — use the **higher-numbered** one
7. Select that port in the app at **9600 baud**

---

## Running the App

### Development Mode

```powershell
cd smart-greenhouse-electron
npm run dev:wait
```

### Build Installer (.exe)

```powershell
npm run build
# Output: release/Smart Greenhouse Setup 1.0.0.exe
```

> **Note:** Building requires Windows Build Tools (C++ compiler for `serialport`).
> Install with: `npm install --global windows-build-tools`
> Or install "Desktop development with C++" via Visual Studio Installer.

---

## Alerts

| Condition | Alert |
|---|---|
| Temperature > 35°C | 🔴 High temperature warning |
| Moisture < 30% | 🔴 Low moisture warning |

---

## Architecture

```
Electron Main Process (Node.js)
  ├── main.ts           — BrowserWindow, IPC handlers
  ├── serialManager.ts  — serialport wrapper (open/read/write/close)
  └── preload.ts        — context bridge (exposes API to renderer)
         ↕  IPC (ipcRenderer / ipcMain)
React Renderer Process
  ├── useSerial.ts      — IPC wrapper hook
  ├── useSensorData.ts  — parse data, simulation mode, history
  ├── ConnectionScreen  — COM port selector, connect/simulate
  └── DashboardScreen   — gauges, charts, toggles, log
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| No COM ports shown | Pair HC-05 in Windows Bluetooth first |
| Connection fails | Try the other COM port (HC-05 creates two) |
| All zeros / no data | Check wiring, verify Serial Monitor shows JSON |
| Temp reads -127°C | DS18B20 not connected or missing 4.7kΩ pull-up |
| Moisture always 0% or 100% | Recalibrate `MOISTURE_DRY` / `MOISTURE_WET` |
| Pump won't turn on | Check TIP122 base resistor, verify 5V supply to pump |
