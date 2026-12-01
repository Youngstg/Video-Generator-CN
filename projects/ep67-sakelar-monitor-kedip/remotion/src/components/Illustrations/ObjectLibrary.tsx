import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EpisodeTheme } from '../../types';

interface SvgProps {
  theme: EpisodeTheme;
  width?: number;
  screenContent?: 'desktop' | 'code' | 'terminal' | 'browser';
  isCharging?: boolean;
  touchHand?: boolean;
}

// ==========================================
// REUSABLE ULTRA-REALISTIC UNIBODY LAPTOP
// High-end isometric/perspective MacBook Pro style
// ==========================================
export const UltraRealisticLaptopSvg: React.FC<SvgProps> = ({
  theme,
  width = 720,
  screenContent = 'desktop',
  isCharging = true,
  touchHand = true,
}) => {
  const frame = useCurrentFrame();
  const vibY = touchHand ? Math.sin(frame * 1.8) * 1.5 : 0;
  const vibX = touchHand ? Math.cos(frame * 1.8) * 1.5 : 0;
  const pulse = (Math.sin(frame * 0.3) + 1) / 2;

  return (
    <svg width={width} height={width * 0.9} viewBox="0 0 740 660" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Metallic body gradients */}
        <linearGradient id="chassisGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="40%" stopColor="#E2E8F0" />
          <stop offset="80%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>

        <linearGradient id="edgeBevel" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#CBD5E1" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#64748B" stopOpacity="0.8" />
        </linearGradient>

        <linearGradient id="screenGlass" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0B132B" />
          <stop offset="50%" stopColor="#1C2541" />
          <stop offset="100%" stopColor="#0B132B" />
        </linearGradient>

        <linearGradient id="wallPaper" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="35%" stopColor="#38BDF8" />
          <stop offset="70%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>

        <linearGradient id="glassStreak" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <filter id="dropShadow" x="-10%" y="-10%" width="120%" height="130%" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="16" stdDeviation="20" floodColor="#0F172A" floodOpacity="0.18" />
        </filter>

        <filter id="handShadow" x="-20%" y="-20%" width="140%" height="140%" filterUnits="userSpaceOnUse">
          <feDropShadow dx="4" dy="8" stdDeviation="6" floodColor="#0F172A" floodOpacity="0.25" />
        </filter>
      </defs>

      {/* Background Soft Stage Plate */}
      <rect x="15" y="15" width="710" height="630" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Top Status Badges */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="260" height="40" rx="20" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#0284C7" />
        <text x="38" y="25" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          💻 Bodi Laptop Aluminium
        </text>
      </g>

      {isCharging && (
        <g transform="translate(470, 40)">
          <rect x="0" y="0" width="230" height="40" rx="20" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
          <circle cx="20" cy="20" r="6" fill="#F59E0B" />
          <text x="36" y="25" fill="#B45309" fontFamily="'JetBrains Mono', monospace" fontSize="12" fontWeight="800">
            ⚡ CHARGING (2-PIN PLUG)
          </text>
        </g>
      )}

      {/* MAIN LAPTOP ASSEMBLY IN PERSPECTIVE */}
      <g transform="translate(60, 70)" filter="url(#dropShadow)">
        {/* ================================================= */}
        {/* 1. LAPTOP SCREEN LID (ANGLED UPRIGHT IN PERSPECTIVE) */}
        {/* ================================================= */}
        <g transform="translate(50, 10)">
          {/* Aluminum Display Shell Backing */}
          <rect x="0" y="0" width="520" height="295" rx="18" fill="#94A3B8" />
          <rect x="2" y="2" width="516" height="291" rx="16" fill="#0F172A" />

          {/* Thin Bezel Inner Display Glass */}
          <rect x="10" y="10" width="500" height="275" rx="8" fill="url(#screenGlass)" />

          {/* Screen Content */}
          {screenContent === 'desktop' && (
            <g transform="translate(10, 10)">
              {/* Wallpaper */}
              <rect x="0" y="0" width="500" height="275" rx="8" fill="url(#wallPaper)" />
              {/* Abstract Wave Shapes */}
              <path d="M0 160 Q130 70 260 180 T500 120 L500 275 L0 275 Z" fill="#0B132B" opacity="0.45" />
              <path d="M0 210 Q180 140 330 230 T500 180 L500 275 L0 275 Z" fill="#1E293B" opacity="0.6" />

              {/* Top Menu Bar */}
              <rect x="0" y="0" width="500" height="20" fill="#0F172A" opacity="0.65" />
              <circle cx="16" cy="10" r="4" fill="#FFFFFF" opacity="0.8" />
              <text x="30" y="14" fill="#FFFFFF" fontFamily="'Inter', sans-serif" fontSize="10" fontWeight="600" opacity="0.9">
                Device  Sensors  Power  Diagnostics  Terminal
              </text>
              {/* Battery & Clock on right */}
              <text x="420" y="14" fill="#FFFFFF" fontFamily="'JetBrains Mono', monospace" fontSize="10" fontWeight="600">
                ⚡ 78%   12:00
              </text>

              {/* Centered App Window / Terminal Card */}
              <g transform="translate(85, 45)">
                <rect x="0" y="0" width="330" height="180" rx="10" fill="#0F172A" opacity="0.92" stroke="#334155" strokeWidth="1.5" />
                {/* Window Dots */}
                <circle cx="16" cy="14" r="4" fill="#EF4444" />
                <circle cx="28" cy="14" r="4" fill="#F59E0B" />
                <circle cx="40" cy="14" r="4" fill="#22C55E" />
                <text x="165" y="17" textAnchor="middle" fill="#94A3B8" fontFamily="'JetBrains Mono', monospace" fontSize="10">
                  terminal — bash (50Hz)
                </text>
                {/* Code / Status output */}
                <text x="18" y="45" fill="#38BDF8" fontFamily="'JetBrains Mono', monospace" fontSize="11" fontWeight="700">
                  $ cat /sys/class/power_supply/AC/type
                </text>
                <text x="18" y="68" fill="#94A3B8" fontFamily="'JetBrains Mono', monospace" fontSize="10">
                  AC Adapter: Connected (2-Pin Plug)
                </text>
                <text x="18" y="86" fill="#F59E0B" fontFamily="'JetBrains Mono', monospace" fontSize="10">
                  Earth Ground Pin: NOT DETECTED (0V Ref)
                </text>
                <text x="18" y="104" fill="#EF4444" fontFamily="'JetBrains Mono', monospace" fontSize="10" fontWeight="700">
                  Chassis Floating Potential: ~95V AC (50Hz)
                </text>
                <text x="18" y="128" fill="#4ADE80" fontFamily="'JetBrains Mono', monospace" fontSize="10">
                  Current Leakage: 0.12 mA (Safe for Human)
                </text>
                <text x="18" y="152" fill="#E2E8F0" fontFamily="'JetBrains Mono', monospace" fontSize="10">
                  Tingling sensation detected on touch...
                </text>
              </g>

              {/* Diagonal Glossy Glass Streak */}
              <polygon points="0,0 260,0 70,275 0,275" fill="url(#glassStreak)" />
            </g>
          )}

          {/* Display Notch / Webcam */}
          <path d="M235 10 L237 22 C238 24, 242 25, 245 25 L275 25 C278 25, 282 24, 283 22 L285 10 Z" fill="#0F172A" />
          <circle cx="260" cy="18" r="3" fill="#1E293B" stroke="#0284C7" strokeWidth="0.8" />
        </g>

        {/* Display Hinge Cylinder */}
        <g transform="translate(160, 298)">
          <rect x="0" y="0" width="300" height="12" rx="5" fill="#334155" stroke="#1E293B" strokeWidth="1" />
          <line x1="10" y1="6" x2="290" y2="6" stroke="#475569" strokeWidth="1.5" />
        </g>

        {/* ================================================= */}
        {/* 2. LAPTOP LOWER CHASSIS (TAPERED PERSPECTIVE BASE) */}
        {/* ================================================= */}
        <g transform="translate(10, 305)">
          {/* Main Unibody Top Deck (Trapezoid Perspective for Depth) */}
          <polygon
            points="50,0 550,0 600,200 0,200"
            fill="url(#chassisGrad)"
            stroke="#94A3B8"
            strokeWidth="2"
          />

          {/* Front Beveled Edge (Lip with Thumb Notch) */}
          <rect x="0" y="200" width="600" height="16" rx="4" fill="#94A3B8" />
          <rect x="250" y="200" width="100" height="6" rx="3" fill="#64748B" />
          {/* Specular White Highlight line on front edge */}
          <line x1="5" y1="200" x2="595" y2="200" stroke="url(#edgeBevel)" strokeWidth="1.5" />

          {/* Dual Precision Speaker Grilles (Slanted with vanishing perspective) */}
          <g>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((row) => {
              const yPos = 20 + row * 8;
              const leftX1 = (300 + (2 * 0.025 - 1) * 213.5 * (1 + yPos / 1000)).toFixed(1);
              const leftX2 = (300 + (2 * 0.075 - 1) * 213.5 * (1 + yPos / 1000)).toFixed(1);
              const rightX1 = (300 + (2 * 0.925 - 1) * 213.5 * (1 + yPos / 1000)).toFixed(1);
              const rightX2 = (300 + (2 * 0.975 - 1) * 213.5 * (1 + yPos / 1000)).toFixed(1);
              return (
                <g key={row}>
                  <line x1={leftX1} y1={yPos} x2={leftX2} y2={yPos} stroke="#64748B" strokeWidth="1.5" strokeDasharray="2 3" opacity="0.65" />
                  <line x1={rightX1} y1={yPos} x2={rightX2} y2={yPos} stroke="#64748B" strokeWidth="1.5" strokeDasharray="2 3" opacity="0.65" />
                </g>
              );
            })}
          </g>

          {/* KEYBOARD WELL (AUTHENTIC TRAPEZOID 3D PERSPECTIVE) */}
          <g>
            {/* Recessed well tray matching chassis slope (points at y=12 and y=122) */}
            <polygon
              points="78,12 522,12 546,122 54,122"
              fill="#111827"
              stroke="#0F172A"
              strokeWidth="2"
            />

            {/* 6 Rows of Authentic 3D Chiclet Perspective Keys */}
            {[
              { yTop: 16, yBot: 25, units: [1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.08] },
              { yTop: 28, yBot: 42, units: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.6] },
              { yTop: 45, yBot: 60, units: [1.5, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.1] },
              { yTop: 63, yBot: 79, units: [1.8, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.8] },
              { yTop: 82, yBot: 98, units: [2.3, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 2.3] },
              { yTop: 101, yBot: 119, units: [1.2, 1.2, 1.2, 1.4, 5.6, 1.4, 1.2, 1.4] },
            ].map((row, rIdx) => {
              let currentU = 0;
              return (
                <g key={rIdx}>
                  {row.units.map((unit, kIdx) => {
                    const uSpan = unit / 14.6;
                    const u0 = currentU;
                    const u1 = currentU + uSpan;
                    currentU = u1;

                    const padU = 0.0035;
                    const uL = u0 + padU;
                    const uR = u1 - padU;

                    const xTL = 300 + (2 * uL - 1) * 213.5 * (1 + row.yTop / 1000);
                    const xTR = 300 + (2 * uR - 1) * 213.5 * (1 + row.yTop / 1000);
                    const xBR = 300 + (2 * uR - 1) * 213.5 * (1 + row.yBot / 1000);
                    const xBL = 300 + (2 * uL - 1) * 213.5 * (1 + row.yBot / 1000);

                    const yBevel = row.yBot - 1.6;
                    const xBR_top = 300 + (2 * uR - 1) * 213.5 * (1 + yBevel / 1000);
                    const xBL_top = 300 + (2 * uL - 1) * 213.5 * (1 + yBevel / 1000);

                    return (
                      <g key={kIdx}>
                        {/* Keycap Lower Bevel/Shadow Edge */}
                        <polygon
                          points={`${xTL.toFixed(1)},${row.yTop} ${xTR.toFixed(1)},${row.yTop} ${xBR.toFixed(1)},${row.yBot} ${xBL.toFixed(1)},${row.yBot}`}
                          fill="#0A0F1D"
                        />
                        {/* Keycap Top Face */}
                        <polygon
                          points={`${xTL.toFixed(1)},${row.yTop} ${xTR.toFixed(1)},${row.yTop} ${xBR_top.toFixed(1)},${yBevel} ${xBL_top.toFixed(1)},${yBevel}`}
                          fill="#1E293B"
                          stroke="#334155"
                          strokeWidth="0.6"
                        />
                        {/* Spacebar subtle illumination line */}
                        {rIdx === 5 && kIdx === 4 && (
                          <line
                            x1={300 + (2 * (u0 + uSpan * 0.25) - 1) * 213.5 * (1 + ((row.yTop + yBevel) / 2) / 1000)}
                            y1={(row.yTop + yBevel) / 2}
                            x2={300 + (2 * (u0 + uSpan * 0.75) - 1) * 213.5 * (1 + ((row.yTop + yBevel) / 2) / 1000)}
                            y2={(row.yTop + yBevel) / 2}
                            stroke="#475569"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                          />
                        )}
                        {/* F and J key tactile bumps */}
                        {rIdx === 3 && (kIdx === 3 || kIdx === 6) && (
                          <line
                            x1={300 + (2 * (u0 + uSpan * 0.35) - 1) * 213.5 * (1 + (yBevel - 2) / 1000)}
                            y1={yBevel - 2}
                            x2={300 + (2 * (u0 + uSpan * 0.65) - 1) * 213.5 * (1 + (yBevel - 2) / 1000)}
                            y2={yBevel - 2}
                            stroke="#64748B"
                            strokeWidth="1"
                            strokeLinecap="round"
                          />
                        )}
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>

          {/* LARGE FORCE TOUCH GLASS TRACKPAD (PERSPECTIVE TRAPEZOID) */}
          <g>
            <polygon
              points="218,130 382,130 387,192 213,192"
              fill="#CBD5E1"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            {/* Subtle inner highlight */}
            <polygon
              points="220,132 380,132 384,190 216,190"
              fill="#E2E8F0"
              opacity="0.6"
            />
          </g>

          {/* MAGSAFE / USB-C CHARGER PLUG ON LEFT SIDE */}
          {isCharging && (
            <g transform="translate(-32, 45)">
              {/* Flexible Cable Arc */}
              <path
                d="M-40 80 C-30 60, -20 15, 8 15"
                stroke="#E2E8F0"
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M-40 80 C-30 60, -20 15, 8 15"
                stroke="#94A3B8"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              {/* Aluminum Connector Head */}
              <rect x="6" y="6" width="30" height="18" rx="4" fill="#94A3B8" stroke="#475569" strokeWidth="1" />
              <rect x="10" y="8" width="18" height="14" rx="2" fill="#E2E8F0" />
              {/* Glowing Amber Charge Status LED */}
              <circle cx="20" cy="15" r="3.5" fill="#F59E0B" />
              <circle cx="20" cy="15" r="7" fill="#F59E0B" opacity={0.3 + pulse * 0.4} />
            </g>
          )}

          {/* ================================================= */}
          {/* 3. REALISTIC HUMAN HAND & FINGER TOUCHING PALMREST */}
          {/* ================================================= */}
          {touchHand && (
            <g transform={`translate(${430 + vibX}, ${75 + vibY})`} filter="url(#handShadow)">
              {/* 50 Hz Vibration Electric Ripples around the contact point */}
              <ellipse cx="65" cy="85" rx="32" ry="20" stroke="#F59E0B" strokeWidth="3" opacity={pulse} strokeDasharray="6 4" fill="none" />
              <ellipse cx="65" cy="85" rx="48" ry="30" stroke="#EF4444" strokeWidth="2.5" opacity={1 - pulse} strokeDasharray="8 5" fill="none" />
              <ellipse cx="65" cy="85" rx="64" ry="40" stroke="#38BDF8" strokeWidth="1.5" opacity={pulse * 0.7} strokeDasharray="4 6" fill="none" />

              {/* Hand Sleeve / Cuff entering from bottom right */}
              <path
                d="M170 120 L210 135 L190 190 L150 175 Z"
                fill="#334155"
                stroke="#1E293B"
                strokeWidth="2"
              />
              <ellipse cx="160" cy="148" rx="22" ry="32" fill="#1E293B" transform="rotate(-30 160 148)" />

              {/* Hand Palm & Back */}
              <path
                d="M150 130 C130 110, 110 80, 100 80 C90 80, 85 90, 80 100 C75 110, 85 130, 110 150 C125 160, 145 160, 150 145 Z"
                fill="#FED7AA"
                stroke="#F97316"
                strokeWidth="2"
              />

              {/* Curled Knuckles / Other fingers (middle, ring, pinky) */}
              <path
                d="M95 105 C85 95, 75 100, 78 112 C82 120, 92 122, 100 115"
                fill="#FDBA74"
                stroke="#EA580C"
                strokeWidth="1.5"
              />
              <path
                d="M105 118 C95 110, 88 115, 90 125 C92 132, 102 132, 110 125"
                fill="#FDBA74"
                stroke="#EA580C"
                strokeWidth="1.5"
              />

              {/* Extended Index Finger Gliding along Palmrest */}
              <path
                d="M102 82 C90 75, 75 72, 60 76 C52 78, 48 84, 52 90 C56 94, 66 94, 76 92 C88 90, 96 98, 106 95 Z"
                fill="#FED7AA"
                stroke="#EA580C"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Index Fingernail */}
              <ellipse cx="54" cy="84" rx="4.5" ry="3" fill="#FFFFFF" opacity="0.75" transform="rotate(25 54 84)" />

              {/* Thumb resting softly alongside */}
              <path
                d="M125 125 C115 135, 100 145, 90 142 C82 140, 80 134, 88 128 C96 122, 110 118, 120 122 Z"
                fill="#FED7AA"
                stroke="#EA580C"
                strokeWidth="1.8"
              />

              {/* High-tech HUD Callout Pill */}
              <g transform="translate(10, 120)">
                <rect x="0" y="0" width="175" height="50" rx="14" fill="#0F172A" stroke="#EF4444" strokeWidth="2" />
                <circle cx="22" cy="25" r="8" fill="#EF4444" />
                <text x="22" y="29" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">⚡</text>
                <text x="40" y="23" fill="#F87171" fontFamily="'JetBrains Mono', monospace" fontSize="12" fontWeight="800">
                  GETARAN 50 Hz
                </text>
                <text x="40" y="39" fill="#94A3B8" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="600">
                  Sensasi Kesemutan
                </text>
              </g>
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};

// Aliases for scene matching
export const LaptopChargingTouchSvg = UltraRealisticLaptopSvg;

// ==========================================
// SCENE 1: Bukan Kipas Berputar vs Aliran Arus Listrik
// ==========================================
export const FanVsElectricFieldSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="4" />

      {/* LEFT: Internal Cooling Fan (STOPPED) */}
      <g transform="translate(45, 55)">
        <rect x="0" y="0" width="310" height="460" rx="24" fill="#FFFFFF" stroke="#EF4444" strokeWidth="3" />
        
        {/* Header */}
        <rect x="0" y="0" width="310" height="58" rx="24" fill="#EF4444" />
        <text x="155" y="38" textAnchor="middle" fill="#FFFFFF" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="900">
          ❌ BUKAN KIPAS FISIK
        </text>

        {/* Realistic Turbine Fan Housing */}
        <circle cx="155" cy="190" r="105" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="4" />
        <circle cx="155" cy="190" r="35" fill="#1E293B" stroke="#475569" strokeWidth="3" />
        <circle cx="155" cy="190" r="12" fill="#64748B" />

        {/* 8 Precision Impeller Blades */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <path
            key={angle}
            d="M155 190 Q175 125 155 95 Q145 125 155 190 Z"
            fill="#64748B"
            transform={`rotate(${angle} 155 190)`}
          />
        ))}

        {/* RPM Status Tag */}
        <rect x="45" y="325" width="220" height="46" rx="12" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2" />
        <text x="155" y="354" textAnchor="middle" fill="#B91C1C" fontFamily="'JetBrains Mono', monospace" fontSize="16" fontWeight="900">
          FAN: 0 RPM (DIAM)
        </text>

        <text x="155" y="405" textAnchor="middle" fill="#475569" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
          Saat laptop idle / hemat daya,
        </text>
        <text x="155" y="428" textAnchor="middle" fill="#475569" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
          kipas mati tapi bodi tetap getar!
        </text>
      </g>

      {/* RIGHT: Electric Current Leakage on Metal Chassis */}
      <g transform="translate(385, 55)">
        <rect x="0" y="0" width="310" height="460" rx="24" fill="#0B132B" stroke="#0284C7" strokeWidth="3" />

        {/* Header */}
        <rect x="0" y="0" width="310" height="58" rx="24" fill="#0284C7" />
        <text x="155" y="38" textAnchor="middle" fill="#FFFFFF" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="900">
          ⚡ ALIRAN ARUS MIKRO
        </text>

        {/* Aluminum Plate with Oscillating AC Waveform */}
        <rect x="25" y="85" width="260" height="215" rx="16" fill="#1C2541" stroke="#38BDF8" strokeWidth="2.5" />
        
        {/* Sinusoidal AC wave */}
        <path
          d="M40 190 Q75 125 110 190 T180 190 T250 190"
          stroke="#F59E0B"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
        <text x="155" y="125" textAnchor="middle" fill="#38BDF8" fontFamily="'JetBrains Mono', monospace" fontSize="14" fontWeight="800">
          MEDAN LISTRIK 50 Hz
        </text>

        {/* Voltage Tag */}
        <rect x="35" y="235" width="240" height="42" rx="10" fill="#0284C7" />
        <text x="155" y="261" textAnchor="middle" fill="#FFFFFF" fontFamily="'JetBrains Mono', monospace" fontSize="14" fontWeight="900">
          ~95V STRAY VOLTAGE
        </text>

        {/* Explanation text */}
        <text x="155" y="335" textAnchor="middle" fill="#FDE047" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
          Sensasi Listrik Bolak-balik
        </text>
        <text x="155" y="365" textAnchor="middle" fill="#94A3B8" fontFamily="'Inter', sans-serif" fontSize="13">
          Arus mikro menstimulasi saraf
        </text>
        <text x="155" y="388" textAnchor="middle" fill="#94A3B8" fontFamily="'Inter', sans-serif" fontSize="13">
          jari manusia seperti getaran mekanik.
        </text>
      </g>

      {/* Bottom Verdict Banner */}
      <g transform="translate(50, 540)">
        <rect x="0" y="0" width="640" height="65" rx="16" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2" />
        <text x="320" y="39" textAnchor="middle" fill="#1E40AF" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
          💡 Kesimpulan: Getaran berasal dari listrik AC 50 Hz, bukan mesin laptop!
        </text>
      </g>
    </svg>
  );
};

// ==========================================
// SCENE 2: Arus Terjebak Tanpa Jalur Pembuangan (Analogi)
// ==========================================
export const CurrentTrappedChassisSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="4" />

      {/* Power Source (PLN 220V) */}
      <g transform="translate(50, 60)">
        <rect x="0" y="0" width="190" height="130" rx="18" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
        <text x="95" y="45" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="17" fontWeight="900">
          PLN 220V
        </text>
        <rect x="25" y="70" width="140" height="36" rx="8" fill="#DC2626" />
        <text x="95" y="93" textAnchor="middle" fill="#FFFFFF" fontFamily="'JetBrains Mono', monospace" fontSize="13" fontWeight="800">
          FASA &amp; NETRAL
        </text>
      </g>

      {/* Highway Conduit Analogy */}
      <g transform="translate(260, 85)">
        <path d="M0 40 L170 40" stroke="#0284C7" strokeWidth="22" strokeLinecap="round" />
        <text x="85" y="25" textAnchor="middle" fill="#0284C7" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          ARUS LISTRIK MASUK
        </text>
      </g>

      {/* Laptop Metal Chassis Tank */}
      <g transform="translate(450, 50)">
        <rect x="0" y="0" width="240" height="250" rx="22" fill="#E2E8F0" stroke="#64748B" strokeWidth="4" />
        <text x="120" y="42" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="900">
          BODI ALUMINIUM
        </text>
        <text x="120" y="68" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="12">
          (Pelat Konduktor Logam)
        </text>

        {/* Trapped electricity sparks inside */}
        <circle cx="65" cy="115" r="16" fill="#F59E0B" />
        <text x="65" y="121" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">e⁻</text>
        <circle cx="165" cy="125" r="16" fill="#F59E0B" />
        <text x="165" y="131" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">e⁻</text>
        <circle cx="115" cy="175" r="16" fill="#F59E0B" />
        <text x="115" y="181" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">e⁻</text>

        <rect x="25" y="202" width="190" height="32" rx="8" fill="#EF4444" />
        <text x="120" y="223" textAnchor="middle" fill="#FFFFFF" fontFamily="'JetBrains Mono', monospace" fontSize="12" fontWeight="800">
          MUATAN TERTAMPUNG
        </text>
      </g>

      {/* BLOCKED Ground Path */}
      <g transform="translate(570, 320)">
        <line x1="0" y1="0" x2="0" y2="70" stroke="#94A3B8" strokeWidth="8" strokeDasharray="10 8" />
        <circle cx="0" cy="85" r="28" fill="#EF4444" />
        <path d="M-12 73 L12 97 M12 73 L-12 97" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        <text x="0" y="140" textAnchor="middle" fill="#EF4444" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="900">
          TANPA JALUR ARDE!
        </text>
        <text x="0" y="165" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="13">
          (Jalan ke tanah ditutup)
        </text>
      </g>

      {/* Human Escape Route */}
      <g transform="translate(60, 345)">
        <rect x="0" y="0" width="410" height="190" rx="22" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" />
        <text x="205" y="42" textAnchor="middle" fill="#B45309" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="900">
          🚨 Jalur Pelarian Satu-satunya:
        </text>
        <text x="205" y="80" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="19" fontWeight="800">
          Ujung Jari &amp; Tubuh Manusia!
        </text>
        <text x="205" y="122" textAnchor="middle" fill="#475569" fontFamily="'Inter', sans-serif" fontSize="14">
          Saat kamu menyentuh bodi laptop tanpa alas kaki,
        </text>
        <text x="205" y="148" textAnchor="middle" fill="#475569" fontFamily="'Inter', sans-serif" fontSize="14">
          tubuhmu menjadi jembatan pembumian ke lantai ubin!
        </text>
      </g>
    </svg>
  );
};

// ==========================================
// SCENE 3: Anatomi Charger EMI Filter & Colokan Tanpa Arde (DARK)
// ==========================================
export const ChargerEmiFilterMechanismSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#0B132B" stroke="#1E293B" strokeWidth="4" />

      {/* Title */}
      <g transform="translate(45, 45)">
        <rect x="0" y="0" width="410" height="46" rx="14" fill="#1C2541" stroke="#0284C7" strokeWidth="2" />
        <text x="20" y="29" fill="#38BDF8" fontFamily="'JetBrains Mono', monospace" fontSize="14" fontWeight="800">
          🔬 SKEMA EMI FILTER LAPTOP CHARGER
        </text>
      </g>

      {/* Floating Voltage Meter Badge */}
      <g transform="translate(475, 45)">
        <rect x="0" y="0" width="220" height="46" rx="14" fill="#7F1D1D" stroke="#EF4444" strokeWidth="2" />
        <text x="110" y="29" textAnchor="middle" fill="#FCA5A5" fontFamily="'JetBrains Mono', monospace" fontSize="14" fontWeight="900">
          V-CHASSIS: ~95V AC
        </text>
      </g>

      {/* Charger Block Cross Section */}
      <g transform="translate(45, 115)">
        <rect x="0" y="0" width="650" height="350" rx="22" fill="#0F172A" stroke="#334155" strokeWidth="3" />

        {/* AC 220V Input Terminal */}
        <g transform="translate(40, 50)">
          <rect x="0" y="0" width="130" height="100" rx="12" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
          <text x="65" y="35" textAnchor="middle" fill="#F8FAFC" fontFamily="'JetBrains Mono', monospace" fontSize="13" fontWeight="800">LINE (FASA)</text>
          <line x1="20" y1="50" x2="110" y2="50" stroke="#EF4444" strokeWidth="4" />
          <text x="65" y="80" textAnchor="middle" fill="#94A3B8" fontFamily="'JetBrains Mono', monospace" fontSize="12">220V AC</text>
        </g>

        {/* Y-Capacitor 1 */}
        <g transform="translate(225, 40)">
          <rect x="0" y="0" width="125" height="52" rx="10" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="2" />
          <text x="62" y="32" textAnchor="middle" fill="#93C5FD" fontFamily="'JetBrains Mono', monospace" fontSize="13" fontWeight="900">Kapasitor Y1</text>
          <line x1="-55" y1="26" x2="0" y2="26" stroke="#EF4444" strokeWidth="3" />
        </g>

        {/* Floating Center Node */}
        <circle cx="420" cy="115" r="18" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="3.5" />
        <text x="420" y="121" textAnchor="middle" fill="#0F172A" fontFamily="'JetBrains Mono', monospace" fontSize="12" fontWeight="900">~95V</text>

        {/* Y-Capacitor 2 */}
        <g transform="translate(225, 140)">
          <rect x="0" y="0" width="125" height="52" rx="10" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="2" />
          <text x="62" y="32" textAnchor="middle" fill="#93C5FD" fontFamily="'JetBrains Mono', monospace" fontSize="13" fontWeight="900">Kapasitor Y2</text>
          <line x1="-55" y1="26" x2="0" y2="26" stroke="#38BDF8" strokeWidth="3" />
        </g>

        {/* Connecting Lines to Center */}
        <line x1="350" y1="66" x2="420" y2="115" stroke="#F59E0B" strokeWidth="3" />
        <line x1="350" y1="166" x2="420" y2="115" stroke="#F59E0B" strokeWidth="3" />

        {/* Output wire to laptop aluminum body */}
        <line x1="438" y1="115" x2="580" y2="115" stroke="#F59E0B" strokeWidth="5" />
        <g transform="translate(485, 140)">
          <rect x="0" y="0" width="140" height="64" rx="12" fill="#334155" />
          <text x="70" y="28" textAnchor="middle" fill="#FDE047" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="800">Ke Bodi Laptop</text>
          <text x="70" y="50" textAnchor="middle" fill="#94A3B8" fontFamily="'JetBrains Mono', monospace" fontSize="11">(DC Ground)</text>
        </g>

        {/* 2-Pin Wall Plug Visual (Missing Earth Pin) */}
        <g transform="translate(40, 225)">
          <rect x="0" y="0" width="350" height="95" rx="14" fill="#1E293B" stroke="#EF4444" strokeWidth="2" />
          <text x="20" y="36" fill="#EF4444" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
            ⚠️ Colokan 2 Pin (Europlug / Type C):
          </text>
          <text x="20" y="68" fill="#CBD5E1" fontFamily="'Inter', sans-serif" fontSize="13">
            Hanya ada pin Fasa &amp; Netral. Pin Arde = KOSONG (0)!
          </text>
        </g>
      </g>

      {/* Bottom Summary Bar */}
      <g transform="translate(45, 490)">
        <rect x="0" y="0" width="650" height="85" rx="16" fill="#1C2541" stroke="#0284C7" strokeWidth="2" />
        <text x="325" y="35" textAnchor="middle" fill="#38BDF8" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
          Kapasitor Y membagi tegangan 220V menjadi separuhnya (~110V AC).
        </text>
        <text x="325" y="62" textAnchor="middle" fill="#F8FAFC" fontFamily="'Inter', sans-serif" fontSize="14">
          Tanpa arde, tegangan ini mengambang di seluruh permukaan logam laptop!
        </text>
      </g>
    </svg>
  );
};

// ==========================================
// SCENE 4: Frekuensi 50 Hz & Elektro-Adhesi Kulit
// ==========================================
export const Frequency50HzSkinFrictionSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="4" />

      {/* Title */}
      <g transform="translate(45, 45)">
        <rect x="0" y="0" width="350" height="44" rx="14" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
        <text x="175" y="28" textAnchor="middle" fill="#B45309" fontFamily="'JetBrains Mono', monospace" fontSize="15" fontWeight="900">
          ⚡ SIKLUS LISTRIK 50 HERTZ
        </text>
      </g>

      {/* 50 Hz Sine Wave Diagram */}
      <g transform="translate(45, 110)">
        <rect x="0" y="0" width="650" height="165" rx="18" fill="#0B132B" />
        <line x1="40" y1="82" x2="610" y2="82" stroke="#334155" strokeWidth="2" strokeDasharray="6 6" />
        
        <path
          d="M60 82 Q95 20 130 82 T200 82 T270 82 T340 82 T410 82 T480 82 T550 82 T620 82"
          stroke="#F59E0B"
          strokeWidth="4"
          fill="none"
        />

        <circle cx="95" cy="25" r="7" fill="#EF4444" />
        <circle cx="235" cy="25" r="7" fill="#EF4444" />
        <circle cx="375" cy="25" r="7" fill="#EF4444" />
        <text x="325" y="148" textAnchor="middle" fill="#38BDF8" fontFamily="'JetBrains Mono', monospace" fontSize="13" fontWeight="800">
          Bolak-balik 50 Kali Tiap Detik (50 Siklus / Detik)
        </text>
      </g>

      {/* Microscopic Finger Surface Friction */}
      <g transform="translate(45, 295)">
        <rect x="0" y="0" width="650" height="290" rx="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />

        <rect x="40" y="190" width="570" height="65" rx="12" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="2" />
        <text x="325" y="230" textAnchor="middle" fill="#334155" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
          PELAT LOGAM ALUMINIUM (BERTEGANGAN 50 Hz)
        </text>

        {/* Human Finger Ridge (Microscopic View) */}
        <path
          d="M80 75 Q160 175 325 175 Q490 175 570 75 Z"
          fill="#FED7AA"
          stroke="#F97316"
          strokeWidth="3.5"
        />
        <text x="325" y="130" textAnchor="middle" fill="#EA580C" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="900">
          KULIT UJUNG JARI (EPIDERMIS)
        </text>

        {/* Electro-adhesion attraction arrows */}
        <g transform="translate(185, 145)">
          <path d="M0 0 L0 30 M-6 24 L0 30 L6 24" stroke="#EF4444" strokeWidth="3.5" />
          <path d="M70 0 L70 30 M64 24 L70 30 L76 24" stroke="#EF4444" strokeWidth="3.5" />
          <path d="M140 0 L140 30 M134 24 L140 30 L146 24" stroke="#EF4444" strokeWidth="3.5" />
          <path d="M210 0 L210 30 M204 24 L210 30 L216 24" stroke="#EF4444" strokeWidth="3.5" />
          <path d="M280 0 L280 30 M274 24 L280 30 L286 24" stroke="#EF4444" strokeWidth="3.5" />
        </g>

        <rect x="175" y="12" width="300" height="38" rx="10" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.5" />
        <text x="325" y="36" textAnchor="middle" fill="#1D4ED8" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          Efek Elektro-Adhesi (Gaya Tarik Kulit)
        </text>
      </g>
    </svg>
  );
};

// ==========================================
// SCENE 5: Solusi Charger 3 Pin Arde & Sandal Karet
// ==========================================
export const GroundingAndSandalsSolutionSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="4" />

      {/* SOLUTION 1: Steker 3 Pin Arde */}
      <g transform="translate(45, 55)">
        <rect x="0" y="0" width="310" height="440" rx="22" fill="#FFFFFF" stroke="#22C55E" strokeWidth="3" />
        <rect x="0" y="0" width="310" height="58" rx="22" fill="#22C55E" />
        <text x="155" y="38" textAnchor="middle" fill="#FFFFFF" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="900">
          1. STEKER 3 PIN (ARDE)
        </text>

        {/* 3 Pin Plug Illustration (UK / Schuko Type) */}
        <g transform="translate(65, 90)">
          <rect x="0" y="0" width="180" height="150" rx="20" fill="#1E293B" />
          <rect x="75" y="-18" width="30" height="30" rx="4" fill="#E2E8F0" stroke="#F59E0B" strokeWidth="2" />
          <rect x="30" y="60" width="22" height="40" rx="3" fill="#E2E8F0" />
          <rect x="128" y="60" width="22" height="40" rx="3" fill="#E2E8F0" />
          <circle cx="90" cy="120" r="12" fill="#22C55E" />
          <text x="90" y="125" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">⏚</text>
        </g>

        <rect x="45" y="275" width="220" height="48" rx="12" fill="#DCFCE7" stroke="#22C55E" strokeWidth="2" />
        <text x="155" y="305" textAnchor="middle" fill="#15803D" fontFamily="'JetBrains Mono', monospace" fontSize="16" fontWeight="900">
          ✓ TEGANGAN 0 VOLT
        </text>

        <text x="155" y="360" textAnchor="middle" fill="#475569" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
          Arus bocor otomatis
        </text>
        <text x="155" y="385" textAnchor="middle" fill="#475569" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
          dibuang tuntas ke tanah!
        </text>
      </g>

      {/* SOLUTION 2: Sandal Karet / Alas Laptop */}
      <g transform="translate(385, 55)">
        <rect x="0" y="0" width="310" height="440" rx="22" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
        <rect x="0" y="0" width="310" height="58" rx="22" fill="#0284C7" />
        <text x="155" y="38" textAnchor="middle" fill="#FFFFFF" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="900">
          2. PAKAI ALAS KAKI
        </text>

        {/* Sandals & Feet Illustration */}
        <g transform="translate(75, 100)">
          <ellipse cx="50" cy="70" rx="30" ry="60" fill="#38BDF8" stroke="#0284C7" strokeWidth="3" />
          <path d="M25 60 C50 30, 50 30, 75 60" stroke="#0369A1" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="120" cy="70" rx="30" ry="60" fill="#38BDF8" stroke="#0284C7" strokeWidth="3" />
          <path d="M95 60 C120 30, 120 30, 145 60" stroke="#0369A1" strokeWidth="6" strokeLinecap="round" />
        </g>

        <rect x="45" y="275" width="220" height="48" rx="12" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
        <text x="155" y="305" textAnchor="middle" fill="#0369A1" fontFamily="'JetBrains Mono', monospace" fontSize="16" fontWeight="900">
          ✓ SIRKUIT PUTUS
        </text>

        <text x="155" y="360" textAnchor="middle" fill="#475569" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
          Karet sandal adalah isolator.
        </text>
        <text x="155" y="385" textAnchor="middle" fill="#475569" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
          Listrik tak bisa mengalir ke ubin!
        </text>
      </g>

      {/* Safety Note */}
      <g transform="translate(45, 520)">
        <rect x="0" y="0" width="650" height="68" rx="16" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
        <text x="325" y="42" textAnchor="middle" fill="#92400E" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
          🛡️ Arus ini sangat kecil (&lt; 0.25 mA), aman untuk tubuh dan komponen laptop!
        </text>
      </g>
    </svg>
  );
};

// ==========================================
// SCENE 6: Outro Laptop Mulus & Terverifikasi
// ==========================================
export const VerifiedSafeLaptopSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="4" />

      {/* Verified Shield Badge */}
      <g transform="translate(295, 50)">
        <polygon points="75,0 150,35 150,115 75,155 0,115 0,35" fill="#0284C7" stroke="#38BDF8" strokeWidth="4" />
        <path d="M45 75 L65 95 L105 55" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      <text x="370" y="250" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="24" fontWeight="900">
        SEBENTAR, PAHAM.
      </text>
      <text x="370" y="280" textAnchor="middle" fill="#0284C7" fontFamily="'JetBrains Mono', monospace" fontSize="16" fontWeight="800">
        FAKTA IT TERVERIFIKASI
      </text>

      {/* Summary Bullet Points */}
      <g transform="translate(130, 315)">
        <rect x="0" y="0" width="480" height="240" rx="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />

        <circle cx="45" cy="50" r="14" fill="#22C55E" />
        <text x="45" y="56" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">✓</text>
        <text x="75" y="56" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="700">
          Getaran berasal dari frekuensi listrik 50 Hz
        </text>

        <circle cx="45" cy="120" r="14" fill="#22C55E" />
        <text x="45" y="126" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">✓</text>
        <text x="75" y="126" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="700">
          Dipicu colokan 2 pin tanpa jalur arde
        </text>

        <circle cx="45" cy="190" r="14" fill="#22C55E" />
        <text x="45" y="196" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">✓</text>
        <text x="75" y="196" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="700">
          Aman bagi tubuh &amp; selesai pakai steker 3 pin
        </text>
      </g>
    </svg>
  );
};


// ==========================================
// EPISODE 67: SAKELAR LAMPU & MONITOR KEDIP HITAM
// ==========================================

export const GamingMonitorFlickerSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  const frame = useCurrentFrame();
  const cycle = frame % 60;
  const isBlackedOut = cycle > 18 && cycle < 34;
  const switchToggled = cycle > 15;

  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="monGlass" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="rgbGlow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
        <filter id="monDrop" x="-10%" y="-10%" width="120%" height="130%" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="16" stdDeviation="18" floodColor="#0F172A" floodOpacity="0.16" />
        </filter>
        <filter id="sparkGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="300" height="40" rx="20" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#3B82F6" />
        <text x="38" y="25" fill="#1E3A8A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          🖥️ MONITOR GAMING 144Hz
        </text>
      </g>

      <g transform="translate(45, 110)" filter="url(#monDrop)">
        <rect x="15" y="15" width="450" height="280" rx="20" fill="url(#rgbGlow)" opacity={isBlackedOut ? 0.15 : 0.4} filter="url(#sparkGlow)" />
        <rect x="20" y="20" width="440" height="270" rx="14" fill="#0B132B" stroke="#334155" strokeWidth="4" />

        {isBlackedOut ? (
          <g>
            <rect x="26" y="26" width="428" height="258" rx="8" fill="#020617" />
            <g transform="translate(150, 130)">
              <rect x="0" y="0" width="180" height="45" rx="10" fill="#0F172A" stroke="#DC2626" strokeWidth="1.5" />
              <circle cx="20" cy="22" r="5" fill="#EF4444" />
              <text x="34" y="27" fill="#FCA5A5" fontFamily="'JetBrains Mono', monospace" fontSize="11" fontWeight="700">
                HDMI: NO SIGNAL
              </text>
            </g>
            <text x="240" y="200" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="600">
              ⚡ Sinyal Clock Terputus Sesaat...
            </text>
          </g>
        ) : (
          <g>
            <rect x="26" y="26" width="428" height="258" rx="8" fill="url(#monGlass)" />
            <path d="M26 210 Q 140 120, 260 170 T 454 130 L 454 284 L 26 284 Z" fill="#2563EB" opacity="0.3" />
            <path d="M26 240 Q 160 160, 300 200 T 454 170 L 454 284 L 26 284 Z" fill="#3B82F6" opacity="0.4" />
            <circle cx="240" cy="110" r="38" fill="#60A5FA" opacity="0.25" />

            <g transform="translate(45, 45)">
              <rect x="0" y="0" width="130" height="26" rx="13" fill="#1E293B" opacity="0.8" />
              <circle cx="14" cy="13" r="4" fill="#22C55E" />
              <text x="26" y="17" fill="#4ADE80" fontFamily="'JetBrains Mono', monospace" fontSize="10" fontWeight="700">
                144 FPS / 144Hz
              </text>
            </g>
          </g>
        )}

        <path d="M225 290 L215 370 L265 370 L255 290 Z" fill="#475569" stroke="#334155" strokeWidth="1" />
        <polygon points="150,370 330,370 350,390 130,390" fill="#334155" stroke="#1E293B" strokeWidth="1.5" />
        <circle cx="240" cy="292" r="3" fill={isBlackedOut ? "#F59E0B" : "#22C55E"} />

        <g transform="translate(500, 40)">
          <rect x="0" y="0" width="150" height="240" rx="20" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
          <circle cx="75" cy="16" r="4" fill="#94A3B8" />
          <circle cx="75" cy="224" r="4" fill="#94A3B8" />

          <rect x="25" y="45" width="100" height="150" rx="14" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          <path
            d={switchToggled ? "M 30 115 L 120 115 L 120 185 L 30 185 Z" : "M 30 55 L 120 55 L 120 125 L 30 125 Z"}
            fill={switchToggled ? "#2563EB" : "#E2E8F0"}
            rx="8"
          />
          <text x="75" y={switchToggled ? 155 : 95} textAnchor="middle" fill={switchToggled ? "#FFFFFF" : "#64748B"} fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="800">
            {switchToggled ? "ON" : "OFF"}
          </text>

          {isBlackedOut && (
            <g transform="translate(75, 115)">
              <circle cx="0" cy="0" r="28" fill="#F59E0B" opacity="0.3" filter="url(#sparkGlow)" />
              <path d="M-12 -12 L12 12 M-12 12 L12 -12 M0 -18 L0 18 M-18 0 L18 0" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
              <circle cx="0" cy="0" r="7" fill="#FBBF24" />
            </g>
          )}

          <text x="75" y="275" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            Sakelar Lampu / Kipas
          </text>
        </g>
      </g>

      <g transform="translate(45, 530)">
        <rect
          x="0"
          y="0"
          width="650"
          height="75"
          rx="20"
          fill={isBlackedOut ? "#FEF2F2" : "#F0FDF4"}
          stroke={isBlackedOut ? "#EF4444" : "#22C55E"}
          strokeWidth="2"
        />
        <text
          x="325"
          y="35"
          textAnchor="middle"
          fill={isBlackedOut ? "#991B1B" : "#166534"}
          fontFamily="'Inter', sans-serif"
          fontSize="16"
          fontWeight="800"
        >
          {isBlackedOut ? "⚡ SAKELAR DI-KLIK: LAYAR KEDIP HITAM 1 DETIK!" : "🖥️ SAKELAR NORMAL: TAMPILAN 144Hz JERNIH"}
        </text>
        <text
          x="325"
          y="58"
          textAnchor="middle"
          fill={isBlackedOut ? "#B91C1C" : "#15803D"}
          fontFamily="'Inter', sans-serif"
          fontSize="12"
          fontWeight="600"
        >
          {isBlackedOut ? "Bukan monitor rusak, melainkan sinyal handshake kabel terganggu" : "Kabel mengirim miliaran bit warna tanpa gangguan"}
        </text>
      </g>
    </svg>
  );
};

export const PcPowerVsDisplaySignalSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Left Column: PC Gaming Power */}
      <g transform="translate(45, 50)">
        <rect x="0" y="0" width="310" height="450" rx="24" fill="#F8FAFC" stroke="#22C55E" strokeWidth="2.5" />
        <rect x="20" y="20" width="270" height="40" rx="12" fill="#DCFCE7" />
        <text x="155" y="45" textAnchor="middle" fill="#15803D" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
          DAYA PC: 100% STABIL ✅
        </text>

        {/* PC Tower Illustration */}
        <g transform="translate(65, 80)">
          <rect x="0" y="0" width="180" height="280" rx="14" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          <rect x="15" y="20" width="150" height="200" rx="8" fill="#1E293B" />
          {/* Glowing RGB Fans */}
          <circle cx="90" cy="70" r="32" fill="#065F46" stroke="#10B981" strokeWidth="3" />
          <circle cx="90" cy="160" r="32" fill="#065F46" stroke="#10B981" strokeWidth="3" />
          <circle cx="90" cy="70" r="10" fill="#34D399" />
          <circle cx="90" cy="160" r="10" fill="#34D399" />
          {/* Power Button Glowing */}
          <circle cx="90" cy="245" r="8" fill="#22C55E" />
        </g>
        <text x="155" y="405" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
          Kelistrikan PC Normal
        </text>
        <text x="155" y="425" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="11">
          Tidak ada korslet / voltase drop
        </text>
      </g>

      {/* Right Column: Monitor Video Signal */}
      <g transform="translate(385, 50)">
        <rect x="0" y="0" width="310" height="450" rx="24" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2.5" />
        <rect x="20" y="20" width="270" height="40" rx="12" fill="#FEE2E2" />
        <text x="155" y="45" textAnchor="middle" fill="#B91C1C" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
          SINYAL KABEL: HILANG ❌
        </text>

        {/* Monitor Illustration Blank */}
        <g transform="translate(35, 100)">
          <rect x="0" y="0" width="240" height="150" rx="10" fill="#020617" stroke="#991B1B" strokeWidth="2" />
          <text x="120" y="80" textAnchor="middle" fill="#EF4444" fontFamily="'JetBrains Mono', monospace" fontSize="12" fontWeight="700">
            [ BLANK HITAM 1s ]
          </text>
          <path d="M120 150 L115 190 L125 190 Z" fill="#475569" />
          <rect x="80" y="190" width="80" height="10" rx="4" fill="#334155" />
        </g>

        <g transform="translate(25, 320)">
          <rect x="0" y="0" width="260" height="60" rx="12" fill="#FFFFFF" stroke="#FCA5A5" strokeWidth="1" />
          <text x="130" y="25" textAnchor="middle" fill="#991B1B" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            Lampu Monitor Tetap Hidup
          </text>
          <text x="130" y="45" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="11">
            Hanya data piksel yang terputus
          </text>
        </g>
      </g>

      {/* Bottom Summary Pill */}
      <g transform="translate(45, 530)">
        <rect x="0" y="0" width="650" height="70" rx="18" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
        <text x="325" y="42" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
          💡 Kesimpulan: Masalah ada pada KABEL DISPLAY, bukan kelistrikan PC!
        </text>
      </g>
    </svg>
  );
};

export const SwitchSparkArcingSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  const frame = useCurrentFrame();
  const sparkAnim = (Math.sin(frame * 0.8) + 1) / 2;

  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="sparkBurst" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor="#FBBF24" />
          <stop offset="70%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Header Badge */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="340" height="40" rx="20" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#F59E0B" />
        <text x="38" y="25" fill="#92400E" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          ⚡ ANATOMI SAKELAR: PERCIKAN MIKRO (ARCING)
        </text>
      </g>

      {/* Internal Switch Mechanism */}
      <g transform="translate(120, 110)">
        <rect x="0" y="0" width="500" height="380" rx="24" fill="#0F172A" stroke="#334155" strokeWidth="3" />

        {/* Copper Terminals */}
        <g transform="translate(80, 120)">
          {/* Terminal Left */}
          <rect x="0" y="40" width="130" height="24" rx="4" fill="#D97706" stroke="#F59E0B" strokeWidth="1.5" />
          <circle cx="125" cy="52" r="16" fill="#B45309" stroke="#FDE68A" strokeWidth="2" />

          {/* Terminal Right (Contact Point) */}
          <rect x="210" y="40" width="130" height="24" rx="4" fill="#D97706" stroke="#F59E0B" strokeWidth="1.5" />
          <circle cx="215" cy="52" r="16" fill="#B45309" stroke="#FDE68A" strokeWidth="2" />

          {/* Spark Arcing between contacts */}
          <g transform="translate(170, 52)">
            <circle cx="0" cy="0" r={32 + sparkAnim * 12} fill="url(#sparkBurst)" opacity="0.85" />
            <path d="M-22 -8 L -6 6 L 8 -10 L 22 2" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
            {/* Radiating electromagnetic waves */}
            <circle cx="0" cy="0" r="60" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 6" opacity="0.7" />
            <circle cx="0" cy="0" r="95" stroke="#EF4444" strokeWidth="2" strokeDasharray="6 8" opacity="0.5" />
            <circle cx="0" cy="0" r="130" stroke="#3B82F6" strokeWidth="2" strokeDasharray="8 10" opacity="0.3" />
          </g>

          <text x="170" y="130" textAnchor="middle" fill="#FBBF24" fontFamily="'JetBrains Mono', monospace" fontSize="14" fontWeight="800">
            ARCING: PERCIKAN LISTRIK TEGANGAN TINGGI
          </text>
          <text x="170" y="155" textAnchor="middle" fill="#94A3B8" fontFamily="'Inter', sans-serif" fontSize="12">
            Memancarkan Gelombang Radio Liar (EMI) ke Udara
          </text>
        </g>

        {/* Load Specs */}
        <g transform="translate(40, 290)">
          <rect x="0" y="0" width="420" height="60" rx="14" fill="#1E293B" stroke="#475569" strokeWidth="1" />
          <text x="210" y="26" textAnchor="middle" fill="#38BDF8" fontFamily="'JetBrains Mono', monospace" fontSize="13" fontWeight="700">
            Beban Induktif: Motor Kipas / Trafo Lampu
          </text>
          <text x="210" y="46" textAnchor="middle" fill="#94A3B8" fontFamily="'Inter', sans-serif" fontSize="11">
            Gaya Gerak Listrik Balik (Back-EMF) memicu lonjakan voltase mendadak
          </text>
        </g>
      </g>

      {/* Bottom Footer Note */}
      <g transform="translate(45, 525)">
        <rect x="0" y="0" width="650" height="75" rx="18" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2" />
        <text x="325" y="35" textAnchor="middle" fill="#B45309" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
          📡 Sakelar Berfungsi Sebagai Pemancar Radio Liar Sesaat!
        </text>
        <text x="325" y="58" textAnchor="middle" fill="#78350F" fontFamily="'Inter', sans-serif" fontSize="12">
          Gelombang elektromagnetik ini menembak kabel di sekitarnya dalam radius beberapa meter.
        </text>
      </g>
    </svg>
  );
};

export const EmiBurstVsHdmiCableSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  const frame = useCurrentFrame();
  const waveOffset = (frame * 3) % 40;

  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Dark Mechanism Canvas */}
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#0A0F1D" stroke="#1E293B" strokeWidth="3" />

      {/* Header Badge */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="370" height="40" rx="20" fill="#1E293B" stroke="#EF4444" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#EF4444" />
        <text x="38" y="25" fill="#FCA5A5" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          ⚠️ KABEL HDMI MURAHAN TANPA SHIELDING
        </text>
      </g>

      {/* Cable Cross-Section Stage */}
      <g transform="translate(45, 110)">
        {/* Outer Cable Cross-section */}
        <rect x="50" y="80" width="550" height="180" rx="30" fill="#1E293B" stroke="#475569" strokeWidth="3" />

        {/* Incoming EMI Attack Waves */}
        <g stroke="#EF4444" strokeWidth="3" strokeDasharray="6 8" opacity="0.8">
          <path d={`M 150 ${20 + waveOffset} L 180 ${80 + waveOffset}`} />
          <path d={`M 250 ${20 + waveOffset} L 280 ${80 + waveOffset}`} />
          <path d={`M 350 ${20 + waveOffset} L 380 ${80 + waveOffset}`} />
          <path d={`M 450 ${20 + waveOffset} L 480 ${80 + waveOffset}`} />
        </g>
        <text x="325" y="50" textAnchor="middle" fill="#EF4444" fontFamily="'JetBrains Mono', monospace" fontSize="14" fontWeight="800">
          ↓↓ GELOMBANG EMI SAKELAR MENYERANG ↓↓
        </text>

        {/* Internal Twisted Pairs (TMDS) */}
        <g transform="translate(90, 115)">
          {/* Pair 1 */}
          <rect x="0" y="0" width="470" height="30" rx="8" fill="#0F172A" stroke="#EF4444" strokeWidth="1.5" />
          <text x="20" y="20" fill="#F87171" fontFamily="'JetBrains Mono', monospace" fontSize="11" fontWeight="700">
            Lane 0 (Clock): 1 0 1 0 [GLITCH / NOISE] 1 0 1
          </text>

          {/* Pair 2 */}
          <rect x="0" y="42" width="470" height="30" rx="8" fill="#0F172A" stroke="#EF4444" strokeWidth="1.5" />
          <text x="20" y="62" fill="#F87171" fontFamily="'JetBrains Mono', monospace" fontSize="11" fontWeight="700">
            Lane 1 (Data R): 1 1 0 [BIT ERROR] 0 1 0 0 1
          </text>

          {/* Pair 3 */}
          <rect x="0" y="84" width="470" height="30" rx="8" fill="#0F172A" stroke="#EF4444" strokeWidth="1.5" />
          <text x="20" y="104" fill="#F87171" fontFamily="'JetBrains Mono', monospace" fontSize="11" fontWeight="700">
            Lane 2 (Data G/B): 0 1 1 0 1 [CORRUPTED PACKET]
          </text>
        </g>

        {/* Warning Badge on Cable */}
        <g transform="translate(180, 280)">
          <rect x="0" y="0" width="290" height="40" rx="20" fill="#7F1D1D" stroke="#EF4444" strokeWidth="1.5" />
          <text x="145" y="25" textAnchor="middle" fill="#FECACA" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="800">
            ❌ Tidak Ada Lapisan Aluminium Foil!
          </text>
        </g>
      </g>

      {/* Explanatory Box at Bottom */}
      <g transform="translate(45, 470)">
        <rect x="0" y="0" width="650" height="130" rx="20" fill="#111827" stroke="#374151" strokeWidth="2" />
        <text x="40" y="40" fill="#F9FAFB" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="700">
          Mengapa Kabel Murah Sangat Rentan?
        </text>
        <text x="40" y="70" fill="#9CA3AF" fontFamily="'Inter', sans-serif" fontSize="13">
          1. Produsen kabel murah memangkas biaya dengan membuang perisai logam (*foil shield*).
        </text>
        <text x="40" y="95" fill="#9CA3AF" fontFamily="'Inter', sans-serif" fontSize="13">
          2. Akibatnya, kawat tembaga di dalam kabel bertindak sebagai antena penerima sinyal liar!
        </text>
      </g>
    </svg>
  );
};

export const TmdsClockDesyncSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Header */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="350" height="40" rx="20" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#3B82F6" />
        <text x="38" y="25" fill="#1E40AF" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          🔄 MONITOR SCALER: RE-SYNC HANDSHAKE
        </text>
      </g>

      {/* Waveform Comparison Box */}
      <g transform="translate(45, 100)">
        {/* Clean Clock Pulse */}
        <g transform="translate(0, 0)">
          <rect x="0" y="0" width="650" height="120" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="24" y="32" fill="#15803D" fontFamily="'JetBrains Mono', monospace" fontSize="13" fontWeight="800">
            Sinyal Clock Normal (Sinkron 144Hz):
          </text>
          {/* Square wave */}
          <path
            d="M 24 90 L 60 90 L 60 50 L 100 50 L 100 90 L 140 90 L 140 50 L 180 50 L 180 90 L 220 90 L 220 50 L 260 50 L 260 90 L 300 90 L 300 50 L 340 50 L 340 90 L 380 90 L 380 50 L 420 50 L 420 90 L 460 90 L 460 50 L 500 50 L 500 90 L 540 90 L 540 50 L 580 50 L 580 90 L 620 90"
            stroke="#22C55E"
            strokeWidth="3"
            fill="none"
          />
        </g>

        {/* Glitched Clock Pulse from EMI */}
        <g transform="translate(0, 140)">
          <rect x="0" y="0" width="650" height="120" rx="16" fill="#FEF2F2" stroke="#F87171" strokeWidth="1.5" />
          <text x="24" y="32" fill="#B91C1C" fontFamily="'JetBrains Mono', monospace" fontSize="13" fontWeight="800">
            Sinyal Saat Sakelar Ditekan (Noise Spike):
          </text>
          {/* Distorted wave with spike */}
          <path
            d="M 24 90 L 60 90 L 60 50 L 100 50 L 100 90 L 140 90 L 150 20 L 160 115 L 170 30 L 180 90 L 220 90 L 260 90 L 300 90 L 340 90 L 380 90 L 420 90 L 460 90 L 500 90 L 540 90 L 580 90 L 620 90"
            stroke="#EF4444"
            strokeWidth="3.5"
            fill="none"
          />
          <text x="200" y="85" fill="#DC2626" fontFamily="'JetBrains Mono', monospace" fontSize="12" fontWeight="700">
            ⚠️ CLOCK DESYNC DETECTED!
          </text>
        </g>
      </g>

      {/* Controller Response State */}
      <g transform="translate(45, 390)">
        <rect x="0" y="0" width="650" height="190" rx="20" fill="#0F172A" stroke="#334155" strokeWidth="2" />
        <text x="35" y="45" fill="#38BDF8" fontFamily="'JetBrains Mono', monospace" fontSize="16" fontWeight="800">
          CHIP KONTROLER MONITOR MERESPONS:
        </text>

        <g transform="translate(35, 70)">
          <rect x="0" y="0" width="580" height="40" rx="8" fill="#1E293B" />
          <circle cx="20" cy="20" r="5" fill="#EF4444" />
          <text x="35" y="25" fill="#F8FAFC" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="600">
            1. Kehilangan detak clock digital → Piksel tidak bisa diterjemahkan
          </text>
        </g>

        <g transform="translate(35, 120)">
          <rect x="0" y="0" width="580" height="40" rx="8" fill="#1E293B" />
          <circle cx="20" cy="20" r="5" fill="#F59E0B" />
          <text x="35" y="25" fill="#FDE047" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
            2. Monitor mute ke layar hitam selama 1 detik untuk inisialisasi ulang
          </text>
        </g>
      </g>
    </svg>
  );
};

export const TripleShieldingAndFerriteChokeSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Header */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="350" height="40" rx="20" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#10B981" />
        <text x="38" y="25" fill="#065F46" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          🛡️ SOLUSI: KABEL BERPELINDUNG TRIPLE
        </text>
      </g>

      {/* Cable Anatomy Breakdown */}
      <g transform="translate(45, 105)">
        <rect x="0" y="0" width="650" height="380" rx="24" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />

        {/* Layer 1: Outer PVC Jacket */}
        <g transform="translate(40, 40)">
          <rect x="0" y="0" width="120" height="120" rx="14" fill="#334155" />
          <text x="60" y="145" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            1. Jaket PVC Luar
          </text>
          <text x="60" y="165" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="10">
            Isolator fisik
          </text>
        </g>

        {/* Arrow */}
        <text x="180" y="105" fill="#94A3B8" fontSize="22" fontWeight="800">→</text>

        {/* Layer 2: Braided Copper Mesh */}
        <g transform="translate(205, 40)">
          <rect x="0" y="0" width="120" height="120" rx="14" fill="#94A3B8" stroke="#64748B" strokeDasharray="3 3" />
          <text x="60" y="145" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            2. Anyaman Tembaga
          </text>
          <text x="60" y="165" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="10">
            Menolak noise RFI
          </text>
        </g>

        {/* Arrow */}
        <text x="345" y="105" fill="#94A3B8" fontSize="22" fontWeight="800">→</text>

        {/* Layer 3: Aluminum Mylar Foil */}
        <g transform="translate(370, 40)">
          <rect x="0" y="0" width="120" height="120" rx="14" fill="#E2E8F0" stroke="#0284C7" strokeWidth="2" />
          <text x="60" y="145" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            3. Aluminium Foil
          </text>
          <text x="60" y="165" textAnchor="middle" fill="#0284C7" fontFamily="'Inter', sans-serif" fontSize="10" fontWeight="700">
            Memantulkan 100% EMI
          </text>
        </g>

        {/* Arrow */}
        <text x="510" y="105" fill="#94A3B8" fontSize="22" fontWeight="800">→</text>

        {/* Layer 4: Ferrite Core Choke */}
        <g transform="translate(535, 40)">
          <rect x="0" y="0" width="75" height="120" rx="20" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <line x1="37" y1="20" x2="37" y2="100" stroke="#475569" strokeWidth="4" />
          <text x="37" y="145" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            4. Ferrite Choke
          </text>
          <text x="37" y="165" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="10">
            Filter magnetik
          </text>
        </g>

        {/* Actionable Tips Banner inside */}
        <g transform="translate(30, 210)">
          <rect x="0" y="0" width="590" height="140" rx="16" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="1.5" />
          <text x="30" y="38" fill="#166534" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
            3 Langkah Mengatasi Layar Monitor Kedip:
          </text>
          <text x="30" y="68" fill="#15803D" fontFamily="'Inter', sans-serif" fontSize="13">
            ✓ 1. Ganti ke kabel HDMI / DP bersertifikasi (Triple Shielded).
          </text>
          <text x="30" y="94" fill="#15803D" fontFamily="'Inter', sans-serif" fontSize="13">
            ✓ 2. Pasang klip Ferrite Choke di dekat ujung kabel monitor.
          </text>
          <text x="30" y="120" fill="#15803D" fontFamily="'Inter', sans-serif" fontSize="13">
            ✓ 3. Pisahkan colokan monitor ke jalur stopkontak yang berbeda dari kipas.
          </text>
        </g>
      </g>

      {/* Bottom Summary */}
      <g transform="translate(45, 515)">
        <rect x="0" y="0" width="650" height="85" rx="20" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2" />
        <text x="325" y="38" textAnchor="middle" fill="#1E40AF" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
          💡 Kabel Bersertifikasi Menjamin Aliran Data Bebas Gangguan
        </text>
        <text x="325" y="62" textAnchor="middle" fill="#1D4ED8" fontFamily="'Inter', sans-serif" fontSize="12">
          Perisai logam membuang radiasi sakelar langsung ke ground tanpa mengusik piksel layarmu.
        </text>
      </g>
    </svg>
  );
};

export const Stable144HzMonitorSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Verified Shield Badge */}
      <g transform="translate(370, 140)">
        <circle cx="0" cy="0" r="70" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="4" />
        <circle cx="0" cy="0" r="54" fill="#DBEAFE" />
        <path d="M-22 2 L -8 18 L 24 -14" stroke="#2563EB" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      <text x="370" y="245" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="24" fontWeight="900">
        SEBENTAR, PAHAM.
      </text>
      <text x="370" y="280" textAnchor="middle" fill="#2563EB" fontFamily="'JetBrains Mono', monospace" fontSize="16" fontWeight="800">
        FAKTA IT TERVERIFIKASI
      </text>

      {/* Summary Bullet Points */}
      <g transform="translate(130, 315)">
        <rect x="0" y="0" width="480" height="240" rx="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />

        <circle cx="45" cy="50" r="14" fill="#22C55E" />
        <text x="45" y="56" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">✓</text>
        <text x="75" y="56" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="700">
          Bukan monitor atau kelistrikan PC rusak
        </text>

        <circle cx="45" cy="120" r="14" fill="#22C55E" />
        <text x="45" y="126" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">✓</text>
        <text x="75" y="126" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="700">
          Dipicu gelombang EMI liar dari arcing sakelar
        </text>

        <circle cx="45" cy="190" r="14" fill="#22C55E" />
        <text x="45" y="196" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">✓</text>
        <text x="75" y="196" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="700">
          Selesai dengan kabel HDMI berpelindung tebal
        </text>
      </g>
    </svg>
  );
};
