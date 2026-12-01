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
// EPISODE 68: MIC DISCORD DENGUNG & SENTUH CASING JERNIH
// ==========================================

export const MicDiscordHumTouchSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  const frame = useCurrentFrame();
  const isTouching = (frame % 70) > 30;

  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="purpleGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Top Header Badge */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="320" height="40" rx="20" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#8B5CF6" />
        <text x="38" y="25" fill="#5B21B6" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          🎙️ DISCORD VOICE CALL: MIC TEST
        </text>
      </g>

      {/* Main Visual Stage */}
      <g transform="translate(45, 100)">
        {/* Left: Discord Voice Widget & Waveform */}
        <g transform="translate(0, 0)">
          <rect x="0" y="0" width="310" height="400" rx="24" fill="#1E1B4B" stroke="#4338CA" strokeWidth="2.5" />
          <rect x="20" y="20" width="270" height="40" rx="12" fill="#312E81" />
          <text x="155" y="45" textAnchor="middle" fill="#C7D2FE" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            DISCORD / ZOOM AUDIO
          </text>

          {/* Headset Mic Icon */}
          <g transform="translate(115, 80)">
            <circle cx="40" cy="40" r="32" fill="#4338CA" />
            <path d="M 25 40 A 15 15 0 0 1 55 40 L 55 55 L 45 65 L 35 65" stroke="#FFFFFF" strokeWidth="3" fill="none" />
            <circle cx="35" cy="65" r="5" fill={isTouching ? "#22C55E" : "#EF4444"} />
          </g>

          {/* Audio Waveform Display */}
          <g transform="translate(20, 180)">
            <rect x="0" y="0" width="270" height="120" rx="14" fill="#0F172A" />
            {isTouching ? (
              <g>
                <path d="M 15 60 Q 60 40, 100 60 T 180 60 T 255 60" stroke="#22C55E" strokeWidth="3" fill="none" />
                <text x="135" y="100" textAnchor="middle" fill="#4ADE80" fontFamily="'JetBrains Mono', monospace" fontSize="12" fontWeight="700">
                  SUARA SUCI JERNIH ✨
                </text>
              </g>
            ) : (
              <g>
                {/* 50Hz Sawtooth / Noisy Sine */}
                <path d="M 15 60 L 30 35 L 45 85 L 60 35 L 75 85 L 90 35 L 105 85 L 120 35 L 135 85 L 150 35 L 165 85 L 180 35 L 195 85 L 210 35 L 225 85 L 240 35 L 255 60" stroke="#EF4444" strokeWidth="2.5" fill="none" />
                <text x="135" y="105" textAnchor="middle" fill="#F87171" fontFamily="'JetBrains Mono', monospace" fontSize="11" fontWeight="700">
                  DENGUNG: "ZZZZZZ 50Hz" ⚠️
                </text>
              </g>
            )}
          </g>

          <text x="155" y="340" textAnchor="middle" fill="#A5B4FC" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="600">
            {isTouching ? "Tangan Memegang Sasis Logam" : "Tangan Bebas (Tidak Menyentuh)"}
          </text>
          <text x="155" y="365" textAnchor="middle" fill="#818CF8" fontFamily="'JetBrains Mono', monospace" fontSize="11">
            Status: {isTouching ? "Arus Bocor Terbuang" : "Ground Loop Aktif"}
          </text>
        </g>

        {/* Right: PC Case & Human Hand Touching */}
        <g transform="translate(340, 0)">
          <rect x="0" y="0" width="310" height="400" rx="24" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="20" y="20" width="270" height="40" rx="12" fill="#EDE9FE" />
          <text x="155" y="45" textAnchor="middle" fill="#6D28D9" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            CASING LOGAM PC
          </text>

          {/* PC Chassis Illustration */}
          <g transform="translate(35, 80)">
            <rect x="0" y="0" width="160" height="240" rx="16" fill="#1E293B" stroke="#475569" strokeWidth="2" />
            <circle cx="80" cy="50" r="28" fill="#334155" />
            <circle cx="80" cy="130" r="28" fill="#334155" />

            {/* Hand Illustration */}
            <g transform={isTouching ? "translate(110, 80)" : "translate(155, 60)"}>
              {/* Arm & Wrist */}
              <rect x="30" y="15" width="80" height="30" rx="8" fill="#475569" />
              {/* Palm */}
              <circle cx="30" cy="30" r="18" fill="#FED7AA" />
              {/* Extended Finger */}
              <path d="M 30 20 L 5 20 C 0 20, 0 35, 5 35 L 30 35 Z" fill="#FED7AA" />
              {isTouching && (
                <circle cx="5" cy="27" r="14" fill="#8B5CF6" opacity="0.35" filter="url(#purpleGlow)" />
              )}
            </g>
          </g>

          <g transform="translate(20, 335)">
            <rect x="0" y="0" width="270" height="45" rx="10" fill={isTouching ? "#ECFDF5" : "#FFFBEB"} stroke={isTouching ? "#10B981" : "#F59E0B"} strokeWidth="1.5" />
            <text x="135" y="28" textAnchor="middle" fill={isTouching ? "#047857" : "#B45309"} fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
              {isTouching ? "✅ Kulit Bertindak Sebagai Arde!" : "⚡ Sasis Mengambang ~85V AC"}
            </text>
          </g>
        </g>
      </g>

      {/* Bottom Summary Pill */}
      <g transform="translate(45, 525)">
        <rect x="0" y="0" width="650" height="75" rx="18" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="2" />
        <text x="325" y="35" textAnchor="middle" fill="#5B21B6" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
          🤔 Mengapa Menyentuh PC Membuat Suara Mic Jernih?
        </text>
        <text x="325" y="58" textAnchor="middle" fill="#6D28D9" fontFamily="'Inter', sans-serif" fontSize="12">
          Tubuh manusia menyedot arus bocor 50Hz dan membuangnya ke lantai, menetralkan sasis!
        </text>
      </g>
    </svg>
  );
};

export const HumanAsGroundSwitchSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Header */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="350" height="40" rx="20" fill="#EDE9FE" stroke="#8B5CF6" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#8B5CF6" />
        <text x="38" y="25" fill="#5B21B6" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          ⚡ MANUSIA SEBAGAI JALUR GROUND SEMENTARA
        </text>
      </g>

      {/* Circuit Diagram Stage */}
      <g transform="translate(45, 105)">
        <rect x="0" y="0" width="650" height="380" rx="24" fill="#0F172A" stroke="#334155" strokeWidth="2" />

        {/* Step 1: PC Case */}
        <g transform="translate(40, 50)">
          <rect x="0" y="0" width="160" height="200" rx="16" fill="#1E293B" stroke="#8B5CF6" strokeWidth="2" />
          <text x="80" y="40" textAnchor="middle" fill="#C7D2FE" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            Sasis Casing PC
          </text>
          <text x="80" y="65" textAnchor="middle" fill="#F43F5E" fontFamily="'JetBrains Mono', monospace" fontSize="15" fontWeight="900">
            ~85V AC
          </text>
          <text x="80" y="85" textAnchor="middle" fill="#94A3B8" fontFamily="'Inter', sans-serif" fontSize="11">
            Muatan Mengambang
          </text>
          {/* Audio Jack on PC */}
          <rect x="40" y="120" width="80" height="40" rx="8" fill="#334155" />
          <circle cx="80" cy="140" r="10" fill="#0F172A" stroke="#8B5CF6" strokeWidth="2" />
          <text x="80" y="185" textAnchor="middle" fill="#A5B4FC" fontFamily="'Inter', sans-serif" fontSize="10">
            Port Mic 3.5mm
          </text>
        </g>

        {/* Connecting Current Arrow */}
        <g transform="translate(220, 130)">
          <path d="M 0 20 L 120 20" stroke="#F59E0B" strokeWidth="4" strokeDasharray="6 6" />
          <polygon points="120,15 135,20 120,25" fill="#F59E0B" />
          <text x="65" y="0" textAnchor="middle" fill="#FBBF24" fontFamily="'JetBrains Mono', monospace" fontSize="12" fontWeight="700">
            Sentuhan Tangan
          </text>
          <text x="65" y="45" textAnchor="middle" fill="#94A3B8" fontFamily="'Inter', sans-serif" fontSize="10">
            Arus Mikro ~0.1mA
          </text>
        </g>

        {/* Step 2: Human Body */}
        <g transform="translate(380, 50)">
          <rect x="0" y="0" width="230" height="200" rx="16" fill="#1E293B" stroke="#22C55E" strokeWidth="2" />
          <text x="115" y="40" textAnchor="middle" fill="#86EFAC" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            Tubuh Manusia
          </text>
          <text x="115" y="65" textAnchor="middle" fill="#4ADE80" fontFamily="'JetBrains Mono', monospace" fontSize="14" fontWeight="800">
            Kapasitansi ~150 pF
          </text>
          <g transform="translate(20, 85)">
            <rect x="0" y="0" width="190" height="85" rx="10" fill="#0F172A" />
            <text x="95" y="25" textAnchor="middle" fill="#E2E8F0" fontFamily="'Inter', sans-serif" fontSize="11">
              • Permukaan kulit konduktif
            </text>
            <text x="95" y="50" textAnchor="middle" fill="#E2E8F0" fontFamily="'Inter', sans-serif" fontSize="11">
              • Kaki menapak lantai
            </text>
            <text x="95" y="72" textAnchor="middle" fill="#22C55E" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="700">
              • Menjadi Saluran Pembuangan
            </text>
          </g>
        </g>

        {/* Down to Ground Arrow */}
        <g transform="translate(495, 260)">
          <line x1="0" y1="0" x2="0" y2="40" stroke="#22C55E" strokeWidth="3" />
          <polygon points="-8,40 8,40 0,52" fill="#22C55E" />
          <text x="0" y="75" textAnchor="middle" fill="#4ADE80" fontFamily="'JetBrains Mono', monospace" fontSize="12" fontWeight="800">
            ⏚ LANTAI / BUMI (0V)
          </text>
        </g>
      </g>

      {/* Bottom Summary */}
      <g transform="translate(45, 515)">
        <rect x="0" y="0" width="650" height="80" rx="18" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
        <text x="325" y="35" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
          💡 Begitu disentuh, voltase sasis drop seketika dari 85V ke mendekati 0V!
        </text>
        <text x="325" y="58" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="12">
          Karena sasis menjadi 0V, tidak ada lagi tegangan liar yang mengotori sinyal audio mic.
        </text>
      </g>
    </svg>
  );
};

export const ChassisFloatingVoltageSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Header */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="370" height="40" rx="20" fill="#FEF2F2" stroke="#EF4444" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#EF4444" />
        <text x="38" y="25" fill="#991B1B" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          ⚠️ TEGANGAN MENGAMBANG (FLOATING VOLTAGE)
        </text>
      </g>

      {/* Main Diagram */}
      <g transform="translate(45, 105)">
        <rect x="0" y="0" width="650" height="380" rx="24" fill="#0A0F1D" stroke="#1E293B" strokeWidth="2" />

        {/* Multimeter Measuring Floating Chassis */}
        <g transform="translate(40, 40)">
          <rect x="0" y="0" width="220" height="300" rx="20" fill="#1E293B" stroke="#F59E0B" strokeWidth="3" />
          {/* LCD Screen */}
          <rect x="25" y="30" width="170" height="90" rx="10" fill="#042F2E" stroke="#0D9488" strokeWidth="2" />
          <text x="110" y="85" textAnchor="middle" fill="#2DD4BF" fontFamily="'JetBrains Mono', monospace" fontSize="36" fontWeight="900">
            86.4
          </text>
          <text x="165" y="105" fill="#2DD4BF" fontFamily="'JetBrains Mono', monospace" fontSize="14" fontWeight="700">
            V AC
          </text>

          {/* Dial Knob */}
          <circle cx="110" cy="180" r="35" fill="#0F172A" stroke="#475569" strokeWidth="2" />
          <line x1="110" y1="180" x2="110" y2="155" stroke="#F59E0B" strokeWidth="4" />
          <text x="110" y="245" textAnchor="middle" fill="#FDE68A" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="700">
            Tegangan Sasis PC vs Tanah
          </text>
        </g>

        {/* Explanation Card */}
        <g transform="translate(290, 40)">
          <rect x="0" y="0" width="320" height="300" rx="18" fill="#111827" stroke="#374151" strokeWidth="1.5" />
          <text x="30" y="45" fill="#F87171" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="800">
            Kenapa Sasis Bisa 86 Volt?
          </text>
          <text x="30" y="85" fill="#D1D5DB" fontFamily="'Inter', sans-serif" fontSize="13">
            1. Power Supply (PSU) komputer memakai filter kapasitor Y untuk meredam gelombang frekuensi tinggi.
          </text>
          <text x="30" y="150" fill="#D1D5DB" fontFamily="'Inter', sans-serif" fontSize="13">
            2. Kapasitor ini membagi tegangan 220V PLN menjadi separuhnya (~110V AC).
          </text>
          <text x="30" y="215" fill="#FBBF24" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
            3. Tanpa kabel arde, tegangan ini 'terkurung' dan mengambang di seluruh pelat besi PC!
          </text>
        </g>
      </g>

      {/* Bottom Summary */}
      <g transform="translate(45, 515)">
        <rect x="0" y="0" width="650" height="80" rx="18" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2" />
        <text x="325" y="35" textAnchor="middle" fill="#B45309" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
          ⚡ Arusnya sangat kecil (tidak mematikan), tapi sangat bising bagi audio!
        </text>
        <text x="325" y="58" textAnchor="middle" fill="#78350F" fontFamily="'Inter', sans-serif" fontSize="12">
          Sirkuit mikrofon sangat sensitif dan menguatkan sinyal liar ini menjadi dengungan keras.
        </text>
      </g>
    </svg>
  );
};

export const AudioJack35GroundLoopSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Dark Mechanism Theme */}
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#0F172A" stroke="#1E293B" strokeWidth="3" />

      {/* Header */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="370" height="40" rx="20" fill="#1E293B" stroke="#8B5CF6" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#8B5CF6" />
        <text x="38" y="25" fill="#DDD6FE" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          🔍 MEKANISME: GROUND AUDIO MENEMPEL SASIS
        </text>
      </g>

      {/* Cross-Section Anatomy Stage */}
      <g transform="translate(45, 110)">
        {/* 3.5mm TRRS Connector Pinout */}
        <g transform="translate(40, 40)">
          {/* Tip (Mic Signal) */}
          <polygon points="0,40 40,20 40,60" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
          <rect x="40" y="25" width="70" height="30" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
          {/* Insulator 1 */}
          <rect x="110" y="22" width="10" height="36" fill="#000000" />
          {/* Ring 1 */}
          <rect x="120" y="25" width="70" height="30" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
          {/* Insulator 2 */}
          <rect x="190" y="22" width="10" height="36" fill="#000000" />
          {/* Ring 2 */}
          <rect x="200" y="25" width="70" height="30" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
          {/* Insulator 3 */}
          <rect x="270" y="22" width="10" height="36" fill="#000000" />
          {/* Sleeve (Ground) - Problematic! */}
          <rect x="280" y="20" width="140" height="40" fill="#EF4444" stroke="#DC2626" strokeWidth="3" />
          {/* Rubber Collar */}
          <rect x="420" y="15" width="140" height="50" rx="8" fill="#334155" />

          {/* Labels for Pins */}
          <text x="60" y="90" textAnchor="middle" fill="#FDE68A" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="700">
            Tip: Audio L
          </text>
          <text x="155" y="90" textAnchor="middle" fill="#FDE68A" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="700">
            Ring 1: Audio R
          </text>
          <text x="235" y="90" textAnchor="middle" fill="#FDE68A" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="700">
            Ring 2: Mic
          </text>
          <text x="350" y="90" textAnchor="middle" fill="#F87171" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="900">
            Sleeve: GROUND
          </text>
        </g>

        {/* Direct Link to PC Chassis */}
        <g transform="translate(320, 160)">
          <path d="M 70 0 L 70 60" stroke="#EF4444" strokeWidth="4" strokeDasharray="6 6" />
          <polygon points="65,60 75,60 70,72" fill="#EF4444" />
          <rect x="0" y="75" width="280" height="85" rx="14" fill="#1E293B" stroke="#EF4444" strokeWidth="2" />
          <text x="140" y="105" textAnchor="middle" fill="#FCA5A5" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            Sleeve Langsung Menempel ke Sasis!
          </text>
          <text x="140" y="130" textAnchor="middle" fill="#CBD5E1" fontFamily="'Inter', sans-serif" fontSize="11">
            Tegangan liar sasis langsung meracuni jalur ground sinyal pre-amp mic!
          </text>
        </g>
      </g>

      {/* Explanatory Banner */}
      <g transform="translate(45, 490)">
        <rect x="0" y="0" width="650" height="110" rx="18" fill="#1E1B4B" stroke="#4338CA" strokeWidth="2" />
        <text x="35" y="38" fill="#E0E7FF" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
          Inilah Rahasianya:
        </text>
        <text x="35" y="65" fill="#C7D2FE" fontFamily="'Inter', sans-serif" fontSize="12">
          Di colokan analog 3.5mm, titik acuan 0 Volt mic disatukan dengan bodi logam PC.
        </text>
        <text x="35" y="90" fill="#C7D2FE" fontFamily="'Inter', sans-serif" fontSize="12">
          Ketika bodi PC bergetar 50Hz, mic menganggap getaran itu sebagai suara kita!
        </text>
      </g>
    </svg>
  );
};

export const BodyDrainsCurrentFloorSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Header */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="370" height="40" rx="20" fill="#F0FDF4" stroke="#22C55E" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#22C55E" />
        <text x="38" y="25" fill="#15803D" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          ✨ SAAT TANGAN MENYENTUH: NETRALISASI TOTAL
        </text>
      </g>

      {/* Before vs After Comparison */}
      <g transform="translate(45, 105)">
        {/* Left Card: Sebelum Disentuh */}
        <g transform="translate(0, 0)">
          <rect x="0" y="0" width="310" height="380" rx="20" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2" />
          <rect x="20" y="20" width="270" height="35" rx="10" fill="#FEE2E2" />
          <text x="155" y="44" textAnchor="middle" fill="#991B1B" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            SEBELUM DISENTUH
          </text>
          <text x="155" y="100" textAnchor="middle" fill="#EF4444" fontFamily="'JetBrains Mono', monospace" fontSize="28" fontWeight="900">
            V-Chassis = 85V
          </text>
          <text x="155" y="130" textAnchor="middle" fill="#7F1D1D" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            Ground Loop: 100% Aktif
          </text>
          <rect x="25" y="160" width="260" height="180" rx="14" fill="#FFFFFF" stroke="#FCA5A5" />
          <text x="155" y="200" textAnchor="middle" fill="#DC2626" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            Output Suara Mic:
          </text>
          <text x="155" y="240" textAnchor="middle" fill="#991B1B" fontFamily="'JetBrains Mono', monospace" fontSize="18" fontWeight="900">
            "ZZZZZZZZZZ"
          </text>
          <text x="155" y="280" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="11">
            Noise floor sangat tinggi (-24 dB)
          </text>
        </g>

        {/* Right Card: Saat Disentuh */}
        <g transform="translate(340, 0)">
          <rect x="0" y="0" width="310" height="380" rx="20" fill="#F0FDF4" stroke="#22C55E" strokeWidth="2" />
          <rect x="20" y="20" width="270" height="35" rx="10" fill="#DCFCE7" />
          <text x="155" y="44" textAnchor="middle" fill="#15803D" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            PAS TANGAN MENYENTUH
          </text>
          <text x="155" y="100" textAnchor="middle" fill="#16A34A" fontFamily="'JetBrains Mono', monospace" fontSize="28" fontWeight="900">
            V-Chassis = ~0V
          </text>
          <text x="155" y="130" textAnchor="middle" fill="#14532D" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            Ground Loop: Netral / Padam
          </text>
          <rect x="25" y="160" width="260" height="180" rx="14" fill="#FFFFFF" stroke="#86EFAC" />
          <text x="155" y="200" textAnchor="middle" fill="#16A34A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            Output Suara Mic:
          </text>
          <text x="155" y="240" textAnchor="middle" fill="#15803D" fontFamily="'JetBrains Mono', monospace" fontSize="18" fontWeight="900">
            "MURNI SUARAMU"
          </text>
          <text x="155" y="280" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="11">
            Noise floor hening total (-60 dB)
          </text>
        </g>
      </g>

      {/* Bottom Summary */}
      <g transform="translate(45, 515)">
        <rect x="0" y="0" width="650" height="80" rx="18" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <text x="325" y="35" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
          ✋ Tapi masa iya tangan harus nempel terus ke bodi komputer selamanya?
        </text>
        <text x="325" y="58" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="12">
          Tentu tidak! Ada solusi permanen yang mudah dan murah.
        </text>
      </g>
    </svg>
  );
};

export const ThreePermanentSolutionsSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Header */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="370" height="40" rx="20" fill="#EDE9FE" stroke="#8B5CF6" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#8B5CF6" />
        <text x="38" y="25" fill="#5B21B6" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          🛠️ 3 SOLUSI PERMANEN BEBAS DENGUNG
        </text>
      </g>

      {/* 3 Solution Cards */}
      <g transform="translate(45, 105)">
        {/* Solution 1: Grounding Plug */}
        <g transform="translate(0, 0)">
          <rect x="0" y="0" width="200" height="380" rx="18" fill="#F8FAFC" stroke="#8B5CF6" strokeWidth="2" />
          <rect x="15" y="15" width="170" height="30" rx="8" fill="#EDE9FE" />
          <text x="100" y="35" textAnchor="middle" fill="#6D28D9" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="800">
            1. STEKER 3 PIN
          </text>
          {/* Plug Drawing */}
          <g transform="translate(50, 70)">
            <circle cx="50" cy="50" r="40" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
            <circle cx="35" cy="50" r="8" fill="#FBBF24" />
            <circle cx="65" cy="50" r="8" fill="#FBBF24" />
            {/* Ground side clips */}
            <rect x="42" y="15" width="16" height="10" fill="#E2E8F0" />
            <rect x="42" y="75" width="16" height="10" fill="#E2E8F0" />
          </g>
          <text x="100" y="200" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
            Stopkontak Arde
          </text>
          <text x="100" y="235" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="11">
            Pastikan kabel arde rumah terhubung ke tanah (grounding fisik).
          </text>
        </g>

        {/* Solution 2: DIY Wire to Wall Nail */}
        <g transform="translate(225, 0)">
          <rect x="0" y="0" width="200" height="380" rx="18" fill="#F8FAFC" stroke="#8B5CF6" strokeWidth="2" />
          <rect x="15" y="15" width="170" height="30" rx="8" fill="#EDE9FE" />
          <text x="100" y="35" textAnchor="middle" fill="#6D28D9" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="800">
            2. KAWAT BAUT PC
          </text>
          {/* Wire to Nail Drawing */}
          <g transform="translate(40, 70)">
            <rect x="0" y="15" width="40" height="40" rx="6" fill="#475569" />
            <circle cx="20" cy="35" r="8" fill="#CBD5E1" />
            <path d="M 20 35 Q 60 70, 90 40" stroke="#F59E0B" strokeWidth="4" fill="none" />
            {/* Wall Nail */}
            <line x1="90" y1="20" x2="90" y2="70" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
          </g>
          <text x="100" y="200" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
            Kawat ke Paku Tembok
          </text>
          <text x="100" y="235" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="11">
            Solusi kilat: lilitkan kawat dari baut sasis ke paku tembok / lantai.
          </text>
        </g>

        {/* Solution 3: USB Audio Interface */}
        <g transform="translate(450, 0)">
          <rect x="0" y="0" width="200" height="380" rx="18" fill="#F8FAFC" stroke="#8B5CF6" strokeWidth="2" />
          <rect x="15" y="15" width="170" height="30" rx="8" fill="#EDE9FE" />
          <text x="100" y="35" textAnchor="middle" fill="#6D28D9" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="800">
            3. USB SOUNDCARD
          </text>
          {/* USB Dongle Drawing */}
          <g transform="translate(50, 70)">
            <rect x="20" y="30" width="60" height="40" rx="8" fill="#1E293B" stroke="#8B5CF6" strokeWidth="2" />
            <rect x="0" y="40" width="20" height="20" fill="#E2E8F0" />
            <circle cx="65" cy="50" r="6" fill="#22C55E" />
          </g>
          <text x="100" y="200" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
            USB Audio DAC
          </text>
          <text x="100" y="235" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="11">
            Mengisolasi konversi sinyal audio dari ground analog motherboard.
          </text>
        </g>
      </g>

      {/* Bottom Summary */}
      <g transform="translate(45, 515)">
        <rect x="0" y="0" width="650" height="80" rx="18" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="2" />
        <text x="325" y="35" textAnchor="middle" fill="#5B21B6" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
          ✅ Paling Murah: Dongle USB Soundcard (~Rp 25.000)
        </text>
        <text x="325" y="58" textAnchor="middle" fill="#6D28D9" fontFamily="'Inter', sans-serif" fontSize="12">
          Langsung bebas dengung tanpa perlu renovasi instalasi listrik rumah!
        </text>
      </g>
    </svg>
  );
};

export const VerifiedCrystalMicSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Verified Shield Badge */}
      <g transform="translate(370, 140)">
        <circle cx="0" cy="0" r="70" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="4" />
        <circle cx="0" cy="0" r="54" fill="#EDE9FE" />
        <path d="M-22 2 L -8 18 L 24 -14" stroke="#7C3AED" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      <text x="370" y="245" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="24" fontWeight="900">
        SEBENTAR, PAHAM.
      </text>
      <text x="370" y="280" textAnchor="middle" fill="#7C3AED" fontFamily="'JetBrains Mono', monospace" fontSize="16" fontWeight="800">
        FAKTA IT TERVERIFIKASI
      </text>

      {/* Summary Bullet Points */}
      <g transform="translate(130, 315)">
        <rect x="0" y="0" width="480" height="240" rx="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />

        <circle cx="45" cy="50" r="14" fill="#22C55E" />
        <text x="45" y="56" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">✓</text>
        <text x="75" y="56" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="700">
          Mic berdengung bukan rusak kabelnya
        </text>

        <circle cx="45" cy="120" r="14" fill="#22C55E" />
        <text x="45" y="126" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">✓</text>
        <text x="75" y="126" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="700">
          Akibat tegangan mengambang di bodi PC
        </text>

        <circle cx="45" cy="190" r="14" fill="#22C55E" />
        <text x="45" y="196" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">✓</text>
        <text x="75" y="196" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="700">
          Selesai dengan arde fisik atau USB DAC
        </text>
      </g>
    </svg>
  );
};
