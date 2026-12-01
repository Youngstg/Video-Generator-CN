# Facts & Technical Specifications: 2.4 GHz USB Wireless Nano Dongle Connection

## 1. Physical Architecture & Form Factor
- **Form Factor**: USB Type-A Nano Dongle (overall length ~18 mm, insertion depth ~12 mm, exposed lip ~6 mm).
- **USB Shield**: Stamped stainless steel shell (neutral metallic `#DDD8CF`), thickness 0.3 mm.
- **Substrate**: 4-layer FR-4 printed circuit board (PCB), 1.0 mm thickness, copper weight 1 oz/ft².

## 2. Subsystem 1: USB Host Interface & Power Bus (Gold #E6B94F)
- **Contacts**: 4 hard-gold-plated phosphor bronze fingers (VBUS, D-, D+, GND), pitch 2.5 mm, gold plating 30 micro-inches.
- **Power**: 5.0 V DC (nominal), 15-25 mA operating current.
- **Regulation**: On-chip Low Dropout (LDO) regulator steps 5.0 V down to 3.3 V I/O and 1.8 V core.
- **Host Enumeration**: USB Full-Speed (12 Mbps), 1.5 kΩ pull-up on D+ line.
- **Report Rate**: HID report polling at 1 ms interval (1,000 Hz polling rate).

## 3. Subsystem 2: RF Transceiver & Baseband SoC (Mint #79B09F)
- **Silicon Die**: 2.4 GHz RF SoC (QFN-24 package, 4 mm x 4 mm, silicon die ~1.4 mm x 1.4 mm).
- **Oscillator**: 16.000 MHz / 32.000 MHz quartz crystal resonator (tolerance ±10 ppm).
- **Frequency Band**: 2.400 GHz to 2.4835 GHz ISM band.
- **Channels & Hopping**: 79 RF channels (1 MHz bandwidth), Frequency Hopping Spread Spectrum (FHSS) hopping at up to 1,000 hops/second to avoid Wi-Fi and Bluetooth interference.
- **Modulation**: GFSK (Gaussian Frequency Shift Keying) with BT = 0.5.
- **On-Air Data Rate**: 2 Mbps (2,000,000 bits per second).
- **Processing Time**: Packet assembly, AES-128 decryption, and CRC16 verification in under 40 microseconds.

## 4. Subsystem 3: RF Matching Network & Meandered Inverted-F Antenna (Violet/Blue #8A97D4)
- **Antenna Type**: Meandered Inverted-F Antenna (MIFA) etched onto the top/bottom copper layers of the PCB.
- **Quarter-Wave Resonance**: $\lambda/4 \approx 31.2\text{ mm}$ in vacuum, folded into an 8-segment serpentine trace (5.5 mm x 3.5 mm) accounting for FR-4 dielectric constant ($\epsilon_r \approx 4.4$).
- **Impedance Matching**: 50-ohm unbalanced pi-network (0402 SMD inductor and two capacitors) eliminating reflection loss (VSWR < 1.5:1).
- **Radiation Pattern**: Near omnidirectional toroidal dipole pattern, gain ~+1.5 dBi.
- **Propagation Speed**: Speed of light $c \approx 3 \times 10^8\text{ m/s}$ ($300\text{ mm / nanosecond}$).

## 5. Protagonist Action: Packet Reception & Handshake (Crimson #E8472A)
- **Packet Composition**: 1-byte Preamble + 4-byte Sync Word + 9-bit Header + 16-byte Payload (X/Y mouse coordinates, button flags) + 2-byte CRC16.
- **On-Air Duration**: A 24-byte packet transmits in exactly 96 microseconds at 2 Mbps.
- **Differential Transfer**: NRZI-encoded differential voltage toggle ($D+ \leftrightarrow D-$) injected into the USB host controller in under 125 microseconds.
- **End-to-End Latency**: Sub-1 ms response time from mouse movement to desktop cursor update.
