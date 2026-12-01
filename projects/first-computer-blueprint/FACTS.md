# FACTS: Colossus Mark I (1943) — The World's First Electronic Digital Computer

## 1. Context & Purpose
- **Mission**: Decrypt the German Lorenz SZ40, SZ42a, and SZ42b cipher machines (codenamed "Tunny" by Bletchley Park).
- **Difference from Enigma**: 
  - Enigma was used by field units, U-boats, and Luftwaffe. It had 3 to 4 rotors and was broken by the electromechanical Turing-Welchman Bombe.
  - Lorenz was the German High Command's supreme strategic teleprinter cipher (*Geheimschreiber*), used personally by Adolf Hitler, Gerd von Rundstedt, and Field Marshals to communicate high-level strategic directives between Berlin, Paris, and front commands.
  - Lorenz had 12 rotors: 5 $\chi$ (chi) wheels, 5 $\psi$ (psi) wheels, and 2 $\mu$ (motor) wheels, generating $1.6 \times 10^{19}$ cryptographic combinations.

## 2. Engineering Specifications
- **Chief Engineer**: Thomas "Tommy" Harold Flowers (1905–1998) at Post Office Research Station, Dollis Hill, London.
- **Mathematical Framework**: Max Newman (head of the "Newmanry" cryptanalytic section at Bletchley Park), inspired by Alan Turing's statistical methods (Banburismus and delta-testing).
- **First Operational Date**: 8 December 1943 (built in 11 months); arrived at Bletchley Park and operational in January 1944. Mark II operational in June 1944.
- **Components**:
  - **Thermionic Valves (Vacuum Tubes)**: 1,500 valves in Colossus Mark I (mainly standard Post Office telephone amplifier pentodes EF36, 6V6, and 807s), expanded to 2,400 valves in Mark II.
  - **Paper Tape Reader ("Bedstead")**: Special mechanical optical transport designed by Arnold Lynch. Slotted 5-hole telegraph paper tape rotated in a continuous loop at 5,000 characters per second (nearly 50 km/h; tape traveled at ~48 km/h).
  - **Sensors**: Selenium photocell array reading 5 data tracks + 1 sprocket timing track simultaneously.
  - **Logic & Registers**: Thyratron tube ring counters acting as electronic shift registers and boolean logic gates (AND, NOT, XOR coincidence counters).
  - **Parallelism**: Colossus read the ciphertext once per run while simultaneously generating the pseudorandom Lorenz wheel sequences electronically via internal vacuum tube circuits.
  - **Output**: Creed high-speed teleprinter printing statistical tally counts.

## 3. Historical Impact & Secrecy
- **D-Day Decryption (June 1944)**: Decrypted messages confirmed that Field Marshal Rommel and Hitler were convinced the Allied invasion at Normandy was a diversion, keeping German Panzer divisions locked in Pas-de-Calais. Historians estimate Colossus shortened WWII in Europe by 18 to 24 months, saving countless lives.
- **Absolute Secrecy**: In 1945, Winston Churchill issued an ULTRA executive order to dismantle 8 of the 10 Colossus machines into pieces "no larger than a man's fist" and incinerate all technical drawings. Tommy Flowers burned his blueprints in the furnace at Dollis Hill. The existence of Colossus was kept an absolute state secret until declassification in the late 1970s and 2000.
