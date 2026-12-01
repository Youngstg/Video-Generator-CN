# FACTS · Arduino Uno Rev3

Engineering specifications, dimensions, and component breakdown for Arduino Uno Rev3 (A000066).

## 1. Physical Outline & Substrate
- **Product**: Arduino Uno Rev3
- **Manufacturer**: Arduino LLC / Smart Projects (Ivrea, Italy)
- **Substrate**: 2-layer FR-4 printed circuit board with signature Italian Arduino Teal solder mask (`#008184` / `#00979C`) and white silkscreen.
- **Board Dimensions**: 68.6 mm length x 53.4 mm width (2.7 in x 2.1 in)
- **Board Thickness**: 1.6 mm
- **Mounting Holes**: 4 mounting holes (3.2 mm diameter) located at coordinates: (14.0, 2.5), (15.2, 50.8), (66.0, 35.6), (66.0, 7.6) mm.
- **Weight**: 25.0 grams

## 2. Microcontroller & Memory
- **SoC**: Microchip (Atmel) ATmega328P-PU
- **Package**: 28-pin Dual In-line Package (PDIP-28) seated in a 28-pin machined/stamped DIP socket.
- **Architecture**: 8-bit AVR RISC microcontroller (up to 20 MIPS throughput at 20 MHz)
- **Clock Frequency**: 16.000 MHz (external HC-49/US quartz crystal oscillator with two 22pF ceramic capacitors)
- **Flash Memory**: 32 KB (0.5 KB dedicated to Optiboot bootloader)
- **SRAM**: 2 KB
- **EEPROM**: 1 KB
- **Operating Voltage**: 5.0 V DC

## 3. Communication & USB Interface
- **USB Interface Bridge**: Microchip ATmega16U2 (32-pin QFN package)
- **Interface Clock**: 16.000 MHz ceramic resonator with built-in capacitors
- **USB Connector**: Full-size USB Type-B female through-hole receptacle with nickel-plated stainless steel shield.
- **Firmware**: USB-CDC serial bridge with DFU (Device Firmware Update) bootloader mode.

## 4. Power Management
- **DC Input**: 2.1 mm center-positive coaxial power barrel jack (5.5 mm outer).
- **Recommended Input Voltage**: 7.0 V - 12.0 V DC (limits: 6.0 V - 20.0 V).
- **5V Main Regulator**: Onsemi NCP1117ST50T3G / AMS1117-5.0 (SOT-223 package, 800 mA max output).
- **3.3V Secondary Regulator**: TI LP2985-33DBVR (SOT-23-5 package, 150 mA output).
- **Power Protection**: Resettable PTC Polyfuse (MF-MSMF050-2, 500 mA trip threshold) on USB VBUS power line.
- **Power Auto-Switch**: LM358 dual operational amplifier comparator circuit switching automatically between USB and external DC supply.

## 5. Input / Output & Headers
- **Digital I/O Pins**: 14 pins (D0 to D13) on 1x 10-pin and 1x 8-pin female 2.54mm pitch headers.
  - PWM Channels: 6 pins (D3, D5, D6, D9, D10, D11) with 8-bit timer output.
  - Famous 0.16" (4.06 mm) pitch gap between pin D7 and D8.
- **Analog Input Pins**: 6 pins (A0 to A5) on 1x 6-pin female header (10-bit ADC resolution).
- **Power Header**: 1x 8-pin female header (IOREF, RESET, 3.3V, 5V, GND x2, VIN).
- **ICSP Headers**: Two 2x3 male pin headers (ATmega328P SPI programming & ATmega16U2 DFU programming).
- **Indicators**: 4 SMD LEDs (ON = green, L = amber/yellow on D13, TX = amber/yellow, RX = amber/yellow).
- **Reset Button**: 6.0 mm x 6.0 mm tactile momentary push-button switch.

## References & Sources
- Arduino Uno Rev3 Official Schematic: `https://docs.arduino.cc/resources/schematics/A000066-schematics.pdf`
- Arduino Uno Rev3 Datasheet & CAD: `https://docs.arduino.cc/hardware/uno-rev3/`
- Microchip ATmega328P Complete Datasheet: DS40002061B
- Creative Commons Attribution Share-Alike (CC BY-SA 2.5) open-source hardware design.
