/* Track: Smart gadgets. `code` blocks run in sketch.js, `show` blocks are only to read. */
const I = (part, label = 'Current', lead) => ({ label, show: 'amps', part, lead })
const V = (part, label, lead) => ({ label, show: 'volts', part, lead })

const BLINK = `// Runs once, at the start
void setup() {
  pinMode(13, OUTPUT);
}

// Runs again and again, forever
void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}`

export default {
  microcontrollers: {
    minutes: 8,
    heading: 'What a microcontroller is',
    blocks: [
      {
        p: 'A {microcontroller} is a complete tiny computer in one chip. It has no screen and no keyboard. In place of them it has **pins**, and your program decides what they do.',
      },
      { h: 'Why not just gates and a 555?' },
      {
        p: 'With chips and resistors, every change means new parts. With a microcontroller you change a line of code. One chip for a few coins can blink, measure, count, wait for weeks and talk to your phone.',
      },
      { h: 'What a pin can do' },
      {
        list: [
          '**Digital output:** give `0 V` or the supply voltage.',
          '**Digital input:** tell if a voltage is high or low.',
          '**Analog input:** measure a voltage and give you a number.',
          '**{PWM} output:** switch very fast, to dim a light or slow down a motor.',
        ],
      },
      {
        careful:
          'A pin is weak. On an Arduino Uno, take at most `20 mA` from one pin. An LED with a resistor is fine. A motor, a relay or an LED strip is not.',
      },
      { h: 'Two boards for beginners' },
      {
        table: [
          ['', 'Arduino Uno', 'ESP32 board'],
          ['Pins give', '`5 V`', '`3.3 V`'],
          ['Memory for data', '`2 kB`', 'about `500 kB`'],
          ['Speed', '`16 MHz`', 'up to `240 MHz`'],
          ['WiFi and Bluetooth', 'no', 'yes'],
          ['Forgives mistakes', 'quite well', 'less'],
          ['Good for', 'first steps', 'anything that goes online'],
        ],
      },
      {
        p: 'Both are programmed with the same free software, the Arduino IDE, and in almost the same way. This course uses the pin numbers of the Arduino Uno. The programs in the next lessons run right here in the page, so you can start without buying anything.',
      },
      { key: 'Needs WiFi or sleeps on a battery: ESP32. First steps: Arduino Uno.' },
      {
        check: 'You want to send the temperature of your balcony to your phone. Which board?',
        answers: [
          ['Arduino Uno', 'Not quite. It has no WiFi of its own.'],
          ['ESP32', 'Yes. WiFi is built in.', true],
          ['A 555 timer', 'Not quite. It can only blink or wait. It cannot measure and send.'],
        ],
      },
    ],
  },
  blink: {
    minutes: 10,
    heading: 'First program: blink',
    blocks: [
      {
        p: 'This is the first program that almost everybody writes. Press Run and watch the LED. Pin 13 of the Arduino drives it through a resistor.',
      },
      { code: BLINK, circuit: 'blink', reads: [I('D', 'LED current', 1)] },
      { h: 'Line by line' },
      {
        list: [
          '`setup()` runs once, when the board gets power.',
          '`loop()` starts after that and repeats forever.',
          '`pinMode(13, OUTPUT)` says that pin 13 will give a voltage, not measure one.',
          '`digitalWrite(13, HIGH)` puts `5 V` on the pin. `LOW` puts `0 V`.',
          '`delay(1000)` waits for 1000 milliseconds, which is one second.',
          'Text after `//` is a note for people. The board ignores it.',
        ],
      },
      {
        p: 'Three small things break most first programs: a missing `;` at the end of a line, a missing `}`, and wrong capital letters. `digitalwrite` is not the same as `digitalWrite`. Try it: take away a `;` and press Run.',
      },
      { key: 'setup runs once. loop runs forever.' },
      {
        code: BLINK,
        task: 'Make it flash like a lighthouse: a short flash of 0.1 seconds, then 2 seconds dark.',
        circuit: 'blink',
        reads: [I('D', 'LED current', 1)],
        answer: `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(100);
  digitalWrite(13, LOW);
  delay(2000);
}`,
      },
      {
        check: 'You forget the second delay, the one after LOW. What do you see?',
        answers: [
          [
            'The LED seems to be on all the time.',
            'Yes. It goes off, but the loop starts again at once and turns it on. Your eye cannot see such a short gap.',
            true,
          ],
          ['The LED stays off.', 'Not quite. It is on for a full second in each round.'],
          ['It blinks twice as fast.', 'Not quite. There is no visible dark time any more.'],
        ],
      },
    ],
  },
  inputs: {
    minutes: 12,
    heading: 'Buttons and sensors',
    blocks: [
      { p: 'Now the board listens. Press Run, and then hold the button in the circuit.' },
      {
        code: `void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}`,
        circuit: 'press',
        reads: [V('P2', 'At pin 2', 1), I('D', 'LED current')],
      },
      { h: 'Why LOW means pressed' },
      {
        p: 'The button sits between the pin and {ground}. When it is open, the pin would hang in the air. `INPUT_PULLUP` turns on a {pull-up resistor} inside the chip, so the pin reads `HIGH`. Pressing joins it to ground, and it reads `LOW`. It feels backwards, but it saves you a part.',
      },
      { h: 'Measuring a voltage' },
      {
        p: 'The pins A0 to A5 can measure. The part inside that does it is called an {ADC}. It turns `0` to `5 V` into a number from `0` to `1023`. Turn the knob while this program runs.',
      },
      {
        code: `void setup() {
  Serial.begin(9600);
}

void loop() {
  int number = analogRead(A0);
  float volts = number * 5.0 / 1023;
  Serial.print(number);
  Serial.print(" is ");
  Serial.println(volts);
  delay(500);
}`,
        circuit: 'knob',
        serial: true,
        controls: [{ part: 'K', key: 'pos', label: 'Knob', unit: '', min: 0, max: 1, step: 0.01 }],
        reads: [V('A', 'At pin A0', 1)],
      },
      {
        p: '`Serial.println` sends text to your computer. It is your best tool to find mistakes: print what the board really measures. On a real board you open the serial monitor in the Arduino IDE.',
      },
      {
        p: 'Note the `5.0`. With whole numbers only, the language drops everything after the point: `5 / 2` is `2`. One number with a point is enough to get `2.5`.',
      },
      { key: 'digitalRead gives HIGH or LOW. analogRead gives 0 to 1023.' },
      {
        p: 'Any sensor from the lesson on knobs and sensors works here: put it in a {voltage divider} and connect the middle point to A0.',
      },
      {
        careful:
          'Never put more than the supply voltage on a pin: `5 V` for the Uno, `3.3 V` for the ESP32. For a higher voltage, use a divider first.',
      },
      {
        code: `void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  int number = analogRead(A0);

  digitalWrite(9, LOW);
}`,
        task: 'Turn the LED on pin 9 on when the knob is above the middle.',
        circuit: 'knob',
        controls: [{ part: 'K', key: 'pos', label: 'Knob', unit: '', min: 0, max: 1, step: 0.01 }],
        reads: [V('A', 'At pin A0'), I('D', 'LED current', 1)],
        answer: `void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  int number = analogRead(A0);

  if (number > 512) {
    digitalWrite(9, HIGH);
  } else {
    digitalWrite(9, LOW);
  }
}`,
      },
      {
        check: 'analogRead gives 256 on an Arduino Uno. What is the voltage, about?',
        answers: [
          ['256 mV', 'Not quite. 1023 stands for 5 V, so 256 is a quarter of the range.'],
          ['1.25 V', 'Yes. A quarter of 5 V.', true],
          ['2.5 V', 'Not quite. That would be about 512.'],
        ],
      },
    ],
  },
  pwm: {
    minutes: 10,
    heading: 'Dimming and speed control with PWM',
    blocks: [
      {
        p: 'A digital pin can only give `0 V` or `5 V`. So how can it dim an LED? It switches on and off about 500 times each second. Your eye sees only the average. This is {PWM}.',
      },
      {
        code: `void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  // from dark to bright
  for (int level = 0; level <= 255; level = level + 5) {
    analogWrite(9, level);
    delay(20);
  }
  // and back
  for (int level = 255; level >= 0; level = level - 5) {
    analogWrite(9, level);
    delay(20);
  }
}`,
        circuit: 'dimmer',
        reads: [I('D', 'LED current, average', 1), V('P', 'Pin, average')],
      },
      {
        p: '`analogWrite` takes a number from `0`, always off, to `255`, always on. `128` means on for half of the time. The name is misleading: the output is never really in between.',
      },
      { h: 'A new word: for' },
      {
        p: '`for` counts. It has three parts: where to start, how long to go on, and what to do after each round. Here it takes `level` from 0 to 255 in steps of 5.',
      },
      { h: 'Good to know' },
      {
        list: [
          'On the Uno only the pins 3, 5, 6, 9, 10 and 11 can do this. They have a small `~` next to the number.',
          'The share of the time that it is on is called the **duty cycle**.',
          'It works for motors too. A motor is too slow to follow the pulses, so it runs at a part of its speed. But it needs a transistor, as you will see soon.',
        ],
      },
      { key: 'PWM gives full voltage for a part of the time.' },
      {
        code: `void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  int number = analogRead(A0);

  analogWrite(9, 128);
}`,
        task: 'Let the knob on A0 set the brightness. Remember: the knob gives 0 to 1023, and the LED wants 0 to 255.',
        circuit: 'knob',
        controls: [{ part: 'K', key: 'pos', label: 'Knob', unit: '', min: 0, max: 1, step: 0.01 }],
        reads: [V('A', 'At pin A0'), I('D', 'LED current, average', 1)],
        answer: `void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  int number = analogRead(A0);

  analogWrite(9, number / 4);
}`,
      },
      {
        check: 'A pin does PWM with analogWrite(9, 64). A slow meter shows the average. What does it show on an Uno?',
        answers: [
          ['About 1.25 V', 'Yes. 64 of 255 is about a quarter, and a quarter of 5 V is 1.25 V.', true],
          ['64 mV', 'Not quite. 255 stands for the full 5 V.'],
          ['5 V', 'Not quite. The pulses reach 5 V, but only for a quarter of the time.'],
        ],
      },
    ],
  },
  buses: {
    minutes: 10,
    heading: 'Talking to modules: I2C, SPI and serial',
    blocks: [
      {
        p: 'A display has thousands of dots. Nobody wants a wire for each. So the board and the module talk: they send bits one after another through a few wires. There are three common ways.',
      },
      {
        table: [
          ['', 'I2C', 'SPI', 'Serial (UART)'],
          ['Wires, plus ground', '2', '4', '2'],
          ['Modules on the same wires', 'many', 'many, with one extra wire each', 'one'],
          ['Speed', 'medium', 'fast', 'slow'],
          ['Typical', 'sensors, small displays', 'colour displays, SD cards', 'GPS, talking to a computer'],
        ],
      },
      { h: 'I2C: two wires for everybody' },
      {
        p: '{I2C} has a data wire, `SDA`, and a clock wire, `SCL`. Every module has an address, like a house number. The board calls an address, and only that module answers.',
      },
      {
        p: 'On the Uno, `SDA` is A4 and `SCL` is A5. On most ESP32 boards they are pins 21 and 22. Both wires need a {pull-up resistor|pull-up resistors}. Most modules already have them.',
      },
      {
        p: 'You do not write the bits yourself. Somebody has already done it, in a **library**. You install it in the Arduino IDE. This program reads a temperature sensor called BME280. It needs the real module, so you can only read it here:',
      },
      {
        show: `#include <Wire.h>
#include <Adafruit_BME280.h>

Adafruit_BME280 sensor;

void setup() {
  Serial.begin(9600);
  if (!sensor.begin(0x76)) {
    Serial.println("No sensor found. Check the wires.");
    while (true) delay(10);
  }
}

void loop() {
  Serial.println(sensor.readTemperature());
  delay(1000);
}`,
        name: 'Read a BME280 temperature sensor',
      },
      { h: 'When nothing answers' },
      {
        steps: [
          'Is ground joined between the two boards?',
          'Are `SDA` and `SCL` swapped?',
          'Is the address right? The same sensor often comes with `0x76` or `0x77`.',
          'Run the example called "I2C scanner". It lists every address that answers.',
          'Does the module take `5 V`, or only `3.3 V`?',
        ],
      },
      { key: 'I2C: two wires, and every module has its own address.' },
      {
        check: 'You connect two sensors of the same type to one I2C bus, and both have the address 0x76. What happens?',
        answers: [
          [
            'Both answer at once and the data is wrong.',
            'Yes. Two houses with the same number. Many modules have a small pad or a pin to change the address.',
            true,
          ],
          ['The faster one wins.', 'Not quite. They talk at the same time and disturb each other.'],
          ['That is no problem.', 'Not quite. Each address may appear only once on the bus.'],
        ],
      },
    ],
  },
  'driving-loads': {
    minutes: 11,
    heading: 'Driving motors, servos and LED strips',
    blocks: [
      {
        p: 'A pin gives `20 mA`. A small motor wants `500 mA`, and a metre of LED strip often more than `1 A`. So the pin does not carry the load. It only controls a {transistor} that does.',
      },
      {
        code: `void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  digitalWrite(9, HIGH);
  delay(1000);
  analogWrite(9, 60);
  delay(1000);
  digitalWrite(9, LOW);
  delay(1000);
}`,
        circuit: 'load',
        reads: [I('D', 'Load current, average', 1), I('P9', 'Pin current, average')],
      },
      {
        p: 'The load runs from its own `9 V` battery, and the pin only gives about `4 mA`. The same circuit works for much bigger loads with a {MOSFET}.',
      },
      { h: 'The grounds must be joined' },
      {
        p: 'Two supplies, one circuit: the minus of the battery and the `GND` of the board must be connected. Without that wire the current from the pin has no way back, and nothing works. This is the most common mistake of all.',
      },
      { key: 'Separate supply for the load. Join the grounds.' },
      { h: 'Which driver for which load' },
      {
        table: [
          ['Load', 'Use'],
          ['Motor, one direction', 'MOSFET that works from your pin voltage, and a diode across the motor'],
          ['Motor, both directions', 'A motor driver module, such as `TB6612` or `DRV8833`'],
          ['Servo', 'Signal straight from the pin, power from a separate `5 V` supply'],
          ['LED strip in one colour, `12 V`', 'MOSFET'],
          ['Strip with a chip in each LED (`WS2812B`)', 'One data pin, a library, and a strong `5 V` supply'],
          ['Relay coil', 'Transistor and diode, or a finished module'],
        ],
      },
      { h: 'How strong must the supply be?' },
      {
        p: 'One LED of a `WS2812B` strip takes up to `60 mA` at full white. For 60 of them that is `3.6 A`. Do the sum before you buy. Put a capacitor of `1000 µF` at the start of the strip and a resistor of about `330 Ω` in the data wire.',
      },
      {
        careful:
          'Never feed a motor or a long strip from the `5V` pin of the board. The board or the USB port of your computer can be damaged.',
      },
      {
        check: 'A servo moves, but each time the board starts again from the beginning. Why?',
        answers: [
          [
            'The program has a mistake.',
            'Not quite. It could be, but a restart exactly when something heavy moves points to the supply.',
          ],
          [
            'The servo pulls the supply down.',
            'Yes. The voltage dips and the board resets. Give the servo its own supply and join the grounds.',
            true,
          ],
          ['The signal wire is too long.', 'Not quite. Then the servo would shake, but the board would not restart.'],
        ],
      },
    ],
  },
  wifi: {
    minutes: 10,
    heading: 'Going online with an ESP32',
    blocks: [
      {
        p: 'An ESP32 has WiFi inside. It can fetch the weather, show a small web page, or send you a message when your plant is thirsty. A web page cannot fake a real network well, so the programs in this lesson are to read, and to run on a real board.',
      },
      { h: 'Join the network' },
      {
        show: `#include <WiFi.h>

const char* name = "your network";
const char* password = "your password";

void setup() {
  Serial.begin(115200);
  WiFi.begin(name, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println(WiFi.localIP());
}

void loop() {
}`,
        name: 'Connect an ESP32 to WiFi',
      },
      { h: 'Send a value' },
      {
        p: 'Most services take a simple web request, the same kind that your browser makes. `ntfy.sh` is a free one: you choose a topic name, and the app on your phone shows whatever is sent to it.',
      },
      {
        show: `#include <HTTPClient.h>

void send(String text) {
  HTTPClient http;
  http.begin("https://ntfy.sh/pick-a-long-secret-name");
  int answer = http.POST(text);
  Serial.println(answer);  // 200 means it worked
  http.end();
}`,
        name: 'Send a message to a phone',
      },
      {
        p: 'Anybody who knows the topic name can read the messages. So pick one that nobody can guess, and do not send anything private.',
      },
      { h: 'Things that go wrong' },
      {
        list: [
          'Most ESP32 types only see `2.4 GHz` networks, not `5 GHz`.',
          'While it sends, it takes short gulps of up to `500 mA`. A weak USB cable makes it restart.',
          'Networks fail. After a restart of your router the board must connect again by itself. Check `WiFi.status()` in the loop.',
          'Do not send in every round of the loop. Once every few minutes is enough, and services block you if you send too often.',
        ],
      },
      {
        careful:
          'Your WiFi password is in the program as plain text. Take it out before you share or publish your code. Do not open your router to the internet for a gadget you made yourself.',
      },
      { key: 'Connect, send, check the answer, and be ready for failure.' },
      {
        check:
          'Your board works at your desk with a USB cable, but restarts on a cheap battery pack each time it uses WiFi. Why?',
        answers: [
          ['The password is wrong.', 'Not quite. Then it would not connect, but it would not restart either.'],
          [
            'The supply cannot give the short high current.',
            'Yes. The voltage dips when the radio sends. A better supply and a capacitor of about 100 µF or more help.',
            true,
          ],
          ['WiFi does not work on batteries.', 'Not quite. It does, if the supply is strong enough.'],
        ],
      },
    ],
  },
  'low-power': {
    minutes: 10,
    heading: 'Running for months on a battery',
    blocks: [
      {
        p: 'An ESP32 with WiFi takes about `100 mA`. A cell of `2000 mAh` is empty after `20 hours`. And yet there are sensors that run for a year. The trick is simple: they sleep almost all of the time.',
      },
      { h: 'Do the sum' },
      { p: 'Say it wakes up once per hour, works for 5 seconds at `100 mA`, and sleeps the rest at `0.02 mA`.' },
      {
        steps: [
          'Work: `100 mA × 5 s ÷ 3600 s = 0.14 mA` on average.',
          'Sleep: about `0.02 mA`.',
          'Together `0.16 mA`. And `2000 ÷ 0.16 = 12,500 hours`, which is more than a year.',
        ],
      },
      {
        p: 'In real life the battery also loses charge by itself, so expect less. But you see where the gain is: work **shorter** and **less often**.',
      },
      { key: 'Average current decides the battery life.' },
      { h: 'Deep sleep' },
      {
        show: `void setup() {
  // 1. measure
  // 2. connect and send
  // 3. sleep for one hour
  esp_sleep_enable_timer_wakeup(3600ULL * 1000000);
  esp_deep_sleep_start();
}

void loop() {
  // never reached
}`,
        name: 'Wake up once per hour',
      },
      {
        p: 'After deep sleep the board starts from the beginning, so all the work is in `setup()`. Normal variables are lost. Put what you want to keep in a variable marked with `RTC_DATA_ATTR`.',
      },
      { h: 'The thieves' },
      {
        list: [
          '**The board itself.** Many boards have a power LED, a USB chip and a poor regulator. They can take `10 mA` even while the chip sleeps. Look for a board made for batteries.',
          '**Sensors that stay on.** Power them from a pin, and only while you measure.',
          '**A {voltage divider}** that measures the battery. Two resistors of `10 kΩ` take `0.2 mA` all the time. Use much bigger ones.',
          '**Waiting for WiFi.** If it does not connect within 10 seconds, give up and sleep.',
        ],
      },
      { h: 'Measure it' },
      {
        p: 'Put a meter in the plus wire. Start in the `10 A` or `mA` setting, because waking up needs a lot of current. Only when it sleeps, look at the small value. The `µA` setting has a high resistance, and the board may not start through it.',
      },
      {
        check: 'Your sensor takes 80 mA for 10 seconds each hour, and 5 mA while it sleeps. What do you improve first?',
        answers: [
          ['The 80 mA while it works', 'Not quite. On average that is only 80 × 10 ÷ 3600 = 0.2 mA.'],
          [
            'The 5 mA while it sleeps',
            'Yes. It is there all the time, 25 times more than the work. Something on the board stays awake.',
            true,
          ],
          ['A bigger battery', 'Not quite. That helps a little, but the waste stays.'],
        ],
      },
    ],
  },
}
