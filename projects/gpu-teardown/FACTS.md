# FACTS: GPU NVIDIA RTX Teardown Specifications

Every measurement, component count, and dimension used in the 3D model, overlay callouts, and voiceover is derived from published engineering teardowns and manufacturer datasheets (Ada Lovelace AD102 / GeForce RTX 4090 reference design).

---

## 1. Physical Dimensions & Enclosure
- **Length:** 304 mm (Reference / Founders Edition card length).
  - *Source:* NVIDIA GeForce RTX 4090 Specifications & TechPowerUp GPU Database.
- **Height / Width:** 137 mm (PCB to top edge).
  - *Source:* Official mechanical drawings and CAD envelope.
- **Thickness / Slot Width:** 61 mm (3-slot I/O bracket clearance).
  - *Source:* PCIe SIG card electromechanical specification & NVIDIA mechanical drawing.

---

## 2. Layer Stack (Top to Bottom)
1. **Fan Shroud & Dual Axial Fans:**
   - Dual 110 mm 7-blade counter-rotating fluid-dynamic bearing (FDB) fans.
   - High-rigidity aluminum-magnesium alloy casting.
2. **Dual-Fin Stack Heatsink & Vapor Chamber:**
   - CNC-machined nickel-plated copper base with vacuum vapor chamber.
   - 4x 8mm + 4x 6mm sintered composite copper heatpipes.
   - Over 120 stamped aluminum micro-fins for maximum surface dissipation.
3. **Die-Cast Aluminum Midplate Armor:**
   - 2.0 mm structural chassis preventing PCB sag.
   - Pre-applied high thermal conductivity pads (6.0 W/mK) for VRAM and DrMOS VRM stages.
4. **14-Layer High-TG Custom PCB:**
   - Substrate: 14-layer high-TG FR-4 with 2 oz copper power planes.
   - GPU Die: NVIDIA AD102-300-A1.
     - Process: TSMC 4N (custom 5nm node).
     - Die Size: 608.5 mm² (24.7 × 24.6 mm).
     - Transistor Count: 76.3 Billion transistors.
     - CUDA Cores: 16,384 cores (128 SMs).
   - VRAM Array:
     - 12x Micron GDDR6X BGA packages (D8BZC / MT61K512M32KPA-21).
     - Total Capacity: 24 GB (2 GB per chip).
     - Memory Bus: 384-bit wide interface.
     - Bandwidth: 1,008 GB/s (21 Gbps pin speed).
   - Power Delivery (VRM):
     - 20-phase GPU core VRM + 4-phase memory VRM.
     - Monolithic Power Systems (MPS) MP86957 70A DrMOS power stages.
     - High-inductance alloy chokes & solid polymer SMD capacitors.
   - Power Connector: 16-pin 12VHPWR (PCIe Gen 5 / ATX 3.0, up to 600W rating).
   - Bus Interface: PCIe 4.0 x16 gold finger connector.
   - Display Outputs: 3x DisplayPort 1.4a, 1x HDMI 2.1a on stamped stainless steel bracket.
5. **Vented Anodized Aluminum Backplate:**
   - 1.8 mm thick brushed black anodized aluminum.
   - Flow-through pass-through vent cutout allowing rear fan exhaust.

---

## 3. Label & Dimension Registry
| Identifier | Part Name | Specification | Anchoring / Projected Coordinate |
|---|---|---|---|
| `L01` | Shroud & Dual Fan | 110 mm Fluid Bearing · Dual Fan | Upper shroud perimeter |
| `L02` | Vapor Chamber Heatsink | Nickel-Copper Base · 8 Heatpipes | Fin stack corner |
| `L03` | Midplate Armor | Die-Cast Aluminum · 2.0 mm | Structural frame edge |
| `L04` | Main PCB Board | 14-Layer FR-4 · AD102 Core | PCB corner ground plane |
| `L05` | Metal Backplate | Anodized Aluminum · Flow-Through | Lower backplate corner |
| `C01` | Silikon Inti AD102 | 608 mm² · 76.3 Miliar Transistor | Center of GPU die package |
| `C02` | Memori GDDR6X | 24 GB Micron · 384-bit Bus | VRAM chip BGA package |
| `C03` | Power Delivery VRM | 24 Fase DrMOS · Induktor Paduan | Top VRM row choke |
| `D01` | Panjang Kartu | 304 mm | Front bracket to rear tip |
| `D02` | Lebar PCB | 137 mm | PCIe edge to top edge |
| `D03` | Ketebalan Slot | 61 mm | Backplate to fan outer edge |
