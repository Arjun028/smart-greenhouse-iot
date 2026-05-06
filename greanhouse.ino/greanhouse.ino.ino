#include <SoftwareSerial.h>
#include <OneWire.h>
#include <DallasTemperature.h>

// ================= BLUETOOTH =================
#define BT_RX 2
#define BT_TX 3

SoftwareSerial bluetooth(BT_RX, BT_TX);

// ================= TEMPERATURE SENSOR =================
#define ONE_WIRE_BUS 12

OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature sensors(&oneWire);

// ================= PINS =================
#define MOISTURE_PIN A0
#define FAN_PIN 7
#define PUMP_PIN 8

// ================= SETTINGS =================
float TEMP_ON = 30.0;
float TEMP_OFF = 30.0;

int MOISTURE_DRY = 20;

// ================= STATES =================
bool fanState = false;

void setup() {

  // Bluetooth
  bluetooth.begin(9600);

  // Temperature sensor
  sensors.begin();

  // Outputs
  pinMode(FAN_PIN, OUTPUT);
  pinMode(PUMP_PIN, OUTPUT);

  // Initial states
  digitalWrite(FAN_PIN, HIGH); // Relay OFF (active LOW)
  digitalWrite(PUMP_PIN, LOW); // Pump OFF
}

void loop() {

  // ================= READ TEMPERATURE =================
  sensors.requestTemperatures();
  float temp = sensors.getTempCByIndex(0);

  // Sensor fail protection
  if (temp == -127.00) {
    temp = 0;
  }

  // ================= READ MOISTURE =================
  int rawMoisture = analogRead(MOISTURE_PIN);

  // Convert to percentage
  int moisture = map(rawMoisture, 1023, 0, 0, 100);

  // Keep between 0–100
  moisture = constrain(moisture, 0, 100);

  // ================= FAN CONTROL =================
  if (temp > TEMP_ON) {
    fanState = true;
  }

  if (temp < TEMP_OFF) {
    fanState = false;
  }

  // Relay active LOW
  digitalWrite(FAN_PIN, fanState ? LOW : HIGH);

  // ================= PUMP CONTROL =================
  int pump = 0;

  // Dry soil → pump ON
  if (moisture < MOISTURE_DRY) {

    digitalWrite(PUMP_PIN, HIGH);
    pump = 1;

  } else {

    digitalWrite(PUMP_PIN, LOW);
    pump = 0;
  }

  // ================= SEND DATA TO APP =================
  String data = "{";
  data += "\"temp\":" + String(temp, 1) + ",";
  data += "\"moisture\":" + String(moisture) + ",";
  data += "\"fan\":" + String(fanState ? 1 : 0) + ",";
  data += "\"pump\":" + String(pump);
  data += "}";

  bluetooth.println(data);

  // ================= LOOP DELAY =================
  delay(1000);
}