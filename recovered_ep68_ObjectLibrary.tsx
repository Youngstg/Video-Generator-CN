# Append Episode 68 SVGs to ObjectLibrary.tsx
from pathlib import Path

target = Path(r"c:\Generate Video\mic-dengung-pegang-pc\remotion\src\components\Illustrations\ObjectLibrary.tsx")
content = target.read_text(encoding="utf-8")

ep68_svgs = '''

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
'''

target.write_text(content + ep68_svgs, encoding="utf-8")
print("Successfully appended Episode 68 SVGs to ObjectLibrary.tsx")
