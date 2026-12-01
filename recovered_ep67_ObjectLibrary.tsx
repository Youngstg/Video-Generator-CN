# Append episode 67 components to ObjectLibrary.tsx
from pathlib import Path

target = Path(r"c:\Generate Video\sakelar-monitor-kedip\remotion\src\components\Illustrations\ObjectLibrary.tsx")
content = target.read_text(encoding="utf-8")

ep67_svgs = '''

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
'''

target.write_text(content + ep67_svgs, encoding="utf-8")
print("Successfully appended Episode 67 SVGs to ObjectLibrary.tsx")
