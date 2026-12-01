# Append Episode 69 SVGs to ObjectLibrary.tsx
from pathlib import Path

target = Path(r"c:\Generate Video\iem-logam-nyengat-telinga\remotion\src\components\Illustrations\ObjectLibrary.tsx")
content = target.read_text(encoding="utf-8")

ep69_svgs = '''

// ==========================================
// EPISODE 69: EARPHONE IEM LOGAM MENYENGAT TELINGA
// ==========================================

export const MetallicIemEarShockSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  const frame = useCurrentFrame();
  const shockPulse = (Math.sin(frame * 0.9) + 1) / 2;

  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="iemSpark" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
        </radialGradient>
        <filter id="iemDrop" x="-10%" y="-10%" width="120%" height="130%" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="16" stdDeviation="18" floodColor="#0F172A" floodOpacity="0.16" />
        </filter>
      </defs>

      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Header */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="350" height="40" rx="20" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#E11D48" />
        <text x="38" y="25" fill="#9F1239" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          🎧 IEM HOUSING ALUMINIUM &amp; KULIT TELINGA
        </text>
      </g>

      {/* Main Ear & IEM Illustration */}
      <g transform="translate(100, 100)" filter="url(#iemDrop)">
        <rect x="0" y="0" width="540" height="400" rx="24" fill="#0F172A" stroke="#334155" strokeWidth="2.5" />

        {/* Human Ear Anatomy Contour */}
        <g transform="translate(80, 50)">
          {/* Outer Ear Cartilage Silhouette */}
          <path
            d="M 120 40 C 190 20, 240 60, 250 140 C 260 220, 220 280, 160 300 C 130 310, 100 290, 110 260 C 120 230, 150 220, 160 170 C 170 120, 130 90, 90 100"
            stroke="#FED7AA"
            strokeWidth="24"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 120 40 C 190 20, 240 60, 250 140 C 260 220, 220 280, 160 300 C 130 310, 100 290, 110 260 C 120 230, 150 220, 160 170 C 170 120, 130 90, 90 100"
            stroke="#EA580C"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
            opacity="0.4"
          />

          {/* Metallic IEM Shell Inside Concha */}
          <g transform="translate(110, 120)">
            {/* IEM CNC Aluminum Body */}
            <path
              d="M 0 30 C 10 5, 50 0, 80 20 C 100 35, 110 70, 90 95 C 70 115, 20 110, 5 80 Z"
              fill="#E2E8F0"
              stroke="#94A3B8"
              strokeWidth="3"
            />
            {/* Mirror Bevel Polish */}
            <path
              d="M 20 30 C 35 15, 65 15, 80 35 C 70 50, 40 45, 20 30 Z"
              fill="#FFFFFF"
              opacity="0.7"
            />
            {/* Rubber Eartip going into ear canal */}
            <ellipse cx="-15" cy="55" rx="18" ry="24" fill="#334155" />

            {/* Braided IEM Cable */}
            <path
              d="M 80 25 C 100 10, 140 20, 150 60 L 160 180"
              stroke="#CBD5E1"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M 80 25 C 100 10, 140 20, 150 60 L 160 180"
              stroke="#D97706"
              strokeWidth="2"
              fill="none"
              strokeDasharray="4 4"
            />

            {/* Spark & Shock at Ear Contact Point */}
            <g transform="translate(75, 95)">
              <circle cx="0" cy="0" r={24 + shockPulse * 16} fill="url(#iemSpark)" opacity="0.8" />
              <path d="M -12 -12 L 12 12 M -12 12 L 12 -12 M 0 -16 L 0 16 M -16 0 L 16 0" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="0" cy="0" r="5" fill="#FFE4E6" />
            </g>
          </g>
        </g>

        {/* Warning Callout on Shock */}
        <g transform="translate(260, 270)">
          <rect x="0" y="0" width="250" height="60" rx="14" fill="#881337" stroke="#F43F5E" strokeWidth="1.5" />
          <text x="125" y="26" textAnchor="middle" fill="#FFE4E6" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            ⚡ SENGATAN KULIT TELINGA!
          </text>
          <text x="125" y="46" textAnchor="middle" fill="#FECDD3" fontFamily="'JetBrains Mono', monospace" fontSize="11">
            Arus Bocor Casan ~80V AC
          </text>
        </g>
      </g>

      {/* Bottom Summary Banner */}
      <g transform="translate(45, 525)">
        <rect x="0" y="0" width="650" height="75" rx="18" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2" />
        <text x="325" y="35" textAnchor="middle" fill="#9F1239" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
          💥 Bodi Logam Earphone Mengalirkan Muatan Liar ke Telingamu!
        </text>
        <text x="325" y="58" textAnchor="middle" fill="#BE123C" fontFamily="'Inter', sans-serif" fontSize="12">
          Terjadi saat HP/Laptop dicas pakai colokan tanpa arde &amp; kakimu menapak lantai.
        </text>
      </g>
    </svg>
  );
};

export const ChargerPluggedVsUnpluggedSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Left Card: Charger Dicolok */}
      <g transform="translate(45, 50)">
        <rect x="0" y="0" width="310" height="450" rx="24" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2.5" />
        <rect x="20" y="20" width="270" height="40" rx="12" fill="#FEE2E2" />
        <text x="155" y="45" textAnchor="middle" fill="#991B1B" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
          CHARGER DICOLOK ⚡
        </text>

        {/* Shocking State */}
        <g transform="translate(55, 90)">
          <rect x="0" y="0" width="200" height="150" rx="16" fill="#0F172A" />
          <circle cx="100" cy="75" r="40" fill="#7F1D1D" stroke="#EF4444" strokeWidth="2" />
          <text x="100" y="72" textAnchor="middle" fill="#FFFFFF" fontFamily="'Inter', sans-serif" fontSize="24">
            ⚡
          </text>
          <text x="100" y="95" textAnchor="middle" fill="#FCA5A5" fontFamily="'JetBrains Mono', monospace" fontSize="10" fontWeight="700">
            80V-90V AC
          </text>
        </g>

        <g transform="translate(25, 270)">
          <rect x="0" y="0" width="260" height="130" rx="14" fill="#FFFFFF" stroke="#FCA5A5" />
          <text x="130" y="35" textAnchor="middle" fill="#991B1B" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            Kondisi Telinga:
          </text>
          <text x="130" y="65" textAnchor="middle" fill="#EF4444" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            Pedih, Menyengat, Kesemutan
          </text>
          <text x="130" y="95" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="11">
            Muatan liar mencari jalan ke tanah
          </text>
        </g>
      </g>

      {/* Right Card: Charger Dicabut */}
      <g transform="translate(385, 50)">
        <rect x="0" y="0" width="310" height="450" rx="24" fill="#F0FDF4" stroke="#22C55E" strokeWidth="2.5" />
        <rect x="20" y="20" width="270" height="40" rx="12" fill="#DCFCE7" />
        <text x="155" y="45" textAnchor="middle" fill="#15803D" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
          CHARGER DICABUT 🎵
        </text>

        {/* Peaceful State */}
        <g transform="translate(55, 90)">
          <rect x="0" y="0" width="200" height="150" rx="16" fill="#0F172A" />
          <circle cx="100" cy="75" r="40" fill="#14532D" stroke="#22C55E" strokeWidth="2" />
          <text x="100" y="75" textAnchor="middle" fill="#FFFFFF" fontFamily="'Inter', sans-serif" fontSize="24">
            🎵
          </text>
          <text x="100" y="95" textAnchor="middle" fill="#86EFAC" fontFamily="'JetBrains Mono', monospace" fontSize="10" fontWeight="700">
            0V (MURNI BATERAI)
          </text>
        </g>

        <g transform="translate(25, 270)">
          <rect x="0" y="0" width="260" height="130" rx="14" fill="#FFFFFF" stroke="#86EFAC" />
          <text x="130" y="35" textAnchor="middle" fill="#166534" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            Kondisi Telinga:
          </text>
          <text x="130" y="65" textAnchor="middle" fill="#15803D" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            Nyaman, Mulus, Zero Shock
          </text>
          <text x="130" y="95" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="11">
            Baterai HP adalah arus DC murni
          </text>
        </g>
      </g>

      {/* Bottom Summary Pill */}
      <g transform="translate(45, 530)">
        <rect x="0" y="0" width="650" height="70" rx="18" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
        <text x="325" y="42" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
          💡 Bukti Mutlak: Earphonemu tidak rusak, sengatan berasal dari colokan casan!
        </text>
      </g>
    </svg>
  );
};

export const ConductionChainChainSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Header */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="370" height="40" rx="20" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#E11D48" />
        <text x="38" y="25" fill="#9F1239" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          ⛓️ RANTAI PENGHANTAR LISTRIK LIAR KE TELINGA
        </text>
      </g>

      {/* Stage: Step 1 to Step 4 */}
      <g transform="translate(45, 105)">
        <rect x="0" y="0" width="650" height="380" rx="24" fill="#0F172A" stroke="#334155" strokeWidth="2" />

        {/* Step 1: Wall Socket */}
        <g transform="translate(30, 40)">
          <rect x="0" y="0" width="120" height="150" rx="14" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
          <circle cx="60" cy="50" r="14" fill="#EF4444" />
          <text x="60" y="90" textAnchor="middle" fill="#F8FAFC" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            Stopkontak
          </text>
          <text x="60" y="110" textAnchor="middle" fill="#F87171" fontFamily="'JetBrains Mono', monospace" fontSize="10">
            2 Pin (No Arde)
          </text>
        </g>

        {/* Arrow 1 */}
        <text x="165" y="125" fill="#F59E0B" fontSize="26" fontWeight="900">→</text>

        {/* Step 2: Charger & Phone */}
        <g transform="translate(200, 40)">
          <rect x="0" y="0" width="120" height="150" rx="14" fill="#1E293B" stroke="#F59E0B" strokeWidth="1.5" />
          <rect x="25" y="30" width="70" height="50" rx="8" fill="#F59E0B" />
          <text x="60" y="105" textAnchor="middle" fill="#F8FAFC" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            Charger HP
          </text>
          <text x="60" y="125" textAnchor="middle" fill="#FBBF24" fontFamily="'JetBrains Mono', monospace" fontSize="10">
            Tegangan Liar
          </text>
        </g>

        {/* Arrow 2 */}
        <text x="335" y="125" fill="#F59E0B" fontSize="26" fontWeight="900">→</text>

        {/* Step 3: Audio Jack Ground */}
        <g transform="translate(370, 40)">
          <rect x="0" y="0" width="120" height="150" rx="14" fill="#1E293B" stroke="#E11D48" strokeWidth="1.5" />
          <rect x="35" y="35" width="50" height="35" rx="6" fill="#E11D48" />
          <text x="60" y="105" textAnchor="middle" fill="#F8FAFC" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            Bodi IEM Logam
          </text>
          <text x="60" y="125" textAnchor="middle" fill="#FDA4AF" fontFamily="'JetBrains Mono', monospace" fontSize="10">
            Ground Nyatu Sasis
          </text>
        </g>

        {/* Arrow 3 */}
        <text x="505" y="125" fill="#F59E0B" fontSize="26" fontWeight="900">→</text>

        {/* Step 4: Ear Cartilage */}
        <g transform="translate(540, 40)">
          <rect x="0" y="0" width="85" height="150" rx="14" fill="#881337" stroke="#F43F5E" strokeWidth="2" />
          <text x="42" y="55" textAnchor="middle" fill="#FFFFFF" fontSize="22">⚡</text>
          <text x="42" y="105" textAnchor="middle" fill="#FFE4E6" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="800">
            Telinga
          </text>
          <text x="42" y="125" textAnchor="middle" fill="#FECDD3" fontFamily="'JetBrains Mono', monospace" fontSize="9">
            Nyetrum!
          </text>
        </g>

        {/* Explanation Banner */}
        <g transform="translate(30, 220)">
          <rect x="0" y="0" width="590" height="130" rx="16" fill="#1E1B4B" stroke="#4338CA" strokeWidth="1.5" />
          <text x="30" y="40" fill="#E0E7FF" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
            Semua Pelat Logam Terhubung Secara Listrik:
          </text>
          <text x="30" y="70" fill="#C7D2FE" fontFamily="'Inter', sans-serif" fontSize="12">
            1. Bodi luar konektor Type-C atau jack 3.5mm menyatu dengan ground audio earphone.
          </text>
          <text x="30" y="95" fill="#C7D2FE" fontFamily="'Inter', sans-serif" fontSize="12">
            2. Cangkang IEM terbuat dari aluminium CNC tanpa cat isolator tebal.
          </text>
          <text x="30" y="118" fill="#F43F5E" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            3. Saat cangkang logam menyenggol lekukan daun telingamu, sirkuit tertutup ke tubuh!
          </text>
        </g>
      </g>

      {/* Bottom Summary */}
      <g transform="translate(45, 515)">
        <rect x="0" y="0" width="650" height="80" rx="18" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2" />
        <text x="325" y="35" textAnchor="middle" fill="#9F1239" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
          💡 Headphone plastik aman karena plastik adalah isolator sempurna!
        </text>
        <text x="325" y="58" textAnchor="middle" fill="#BE123C" fontFamily="'Inter', sans-serif" fontSize="12">
          Masalah ini spesifik terjadi pada IEM berbadan logam (aluminium / zinc alloy).
        </text>
      </g>
    </svg>
  );
};

export const YCapacitorLeakageIemSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Dark Mechanism Theme */}
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#0A0F1D" stroke="#1E293B" strokeWidth="3" />

      {/* Header */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="370" height="40" rx="20" fill="#1E293B" stroke="#F43F5E" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#F43F5E" />
        <text x="38" y="25" fill="#FECDD3" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          🔬 MEKANISME: KAPASITOR FILTER CHARGER (Y-CAP)
        </text>
      </g>

      {/* Circuit Diagram Inside SMPS Charger */}
      <g transform="translate(45, 110)">
        <rect x="0" y="0" width="650" height="360" rx="20" fill="#111827" stroke="#374151" strokeWidth="2" />

        {/* 220V AC Input */}
        <g transform="translate(40, 60)">
          <rect x="0" y="0" width="130" height="120" rx="12" fill="#1E293B" stroke="#EF4444" strokeWidth="2" />
          <text x="65" y="45" textAnchor="middle" fill="#FCA5A5" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            PLN 220V AC
          </text>
          <text x="65" y="75" textAnchor="middle" fill="#F87171" fontFamily="'JetBrains Mono', monospace" fontSize="15" fontWeight="900">
            50 Hz
          </text>
          <text x="65" y="100" textAnchor="middle" fill="#94A3B8" fontFamily="'Inter', sans-serif" fontSize="10">
            Sisi Primer
          </text>
        </g>

        {/* Bridging Y-Capacitor */}
        <g transform="translate(230, 80)">
          <line x1="0" y1="40" x2="50" y2="40" stroke="#F59E0B" strokeWidth="3" />
          <line x1="50" y1="15" x2="50" y2="65" stroke="#38BDF8" strokeWidth="5" />
          <line x1="65" y1="15" x2="65" y2="65" stroke="#38BDF8" strokeWidth="5" />
          <line x1="65" y1="40" x2="115" y2="40" stroke="#F59E0B" strokeWidth="3" />
          <text x="58" y="90" textAnchor="middle" fill="#38BDF8" fontFamily="'JetBrains Mono', monospace" fontSize="11" fontWeight="700">
            Kapasitor Y1/Y2
          </text>
          <text x="58" y="110" textAnchor="middle" fill="#94A3B8" fontFamily="'Inter', sans-serif" fontSize="10">
            Filter Noise EMI
          </text>
        </g>

        {/* Secondary DC Output & IEM Ground */}
        <g transform="translate(410, 60)">
          <rect x="0" y="0" width="190" height="120" rx="12" fill="#1E293B" stroke="#F59E0B" strokeWidth="2" />
          <text x="95" y="40" textAnchor="middle" fill="#FDE68A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            Ground USB &amp; IEM
          </text>
          <text x="95" y="70" textAnchor="middle" fill="#F43F5E" fontFamily="'JetBrains Mono', monospace" fontSize="15" fontWeight="900">
            Mengambang ~90V AC
          </text>
          <text x="95" y="95" textAnchor="middle" fill="#94A3B8" fontFamily="'Inter', sans-serif" fontSize="10">
            Tanpa Arde Fisik
          </text>
        </g>

        {/* Warning Banner at Bottom of Diagram */}
        <g transform="translate(40, 230)">
          <rect x="0" y="0" width="560" height="95" rx="14" fill="#1E1B4B" stroke="#8B5CF6" strokeWidth="1.5" />
          <text x="30" y="32" fill="#E0E7FF" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            Arus Frekuensi Tinggi Lolos Menembus Kapasitor:
          </text>
          <text x="30" y="58" fill="#C7D2FE" fontFamily="'Inter', sans-serif" fontSize="12">
            Kapasitor dirancang memblokir arus DC tapi MELOLOSKAN sedikit arus bolak-balik (AC).
          </text>
          <text x="30" y="80" fill="#F43F5E" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            Karena tidak ada pin arde untuk membuangnya ke bumi, arus ini parkir di telingamu!
          </text>
        </g>
      </g>

      {/* Bottom Summary */}
      <g transform="translate(45, 500)">
        <rect x="0" y="0" width="650" height="95" rx="18" fill="#18181B" stroke="#3F3F46" strokeWidth="2" />
        <text x="325" y="38" textAnchor="middle" fill="#FAFAFA" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
          Standar Keamanan Internasional (IEC 60950):
        </text>
        <text x="325" y="65" textAnchor="middle" fill="#A1A1AA" fontFamily="'Inter', sans-serif" fontSize="12">
          Arus bocor dibatasi di bawah 0.25 mA sehingga aman tidak merusak jantung manusia,
        </text>
        <text x="325" y="85" textAnchor="middle" fill="#F43F5E" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
          namun cukup kuat untuk menyengat daun telinga yang sensitif!
        </text>
      </g>
    </svg>
  );
};

export const ThinEarSkinNervesSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Header */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="370" height="40" rx="20" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#E11D48" />
        <text x="38" y="25" fill="#9F1239" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          👂 MENGAPA DAUN TELINGA SANGAT SENSITIF?
        </text>
      </g>

      {/* Cross-section comparison: Fingertip vs Ear Cartilage */}
      <g transform="translate(45, 105)">
        {/* Left: Kulit Jari Tangan */}
        <g transform="translate(0, 0)">
          <rect x="0" y="0" width="310" height="380" rx="20" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="20" y="20" width="270" height="35" rx="10" fill="#E2E8F0" />
          <text x="155" y="44" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            KULIT UJUNG JARI
          </text>

          <g transform="translate(30, 80)">
            <rect x="0" y="0" width="250" height="60" rx="10" fill="#FED7AA" />
            <text x="125" y="35" textAnchor="middle" fill="#9A3412" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
              Lapisan Korneum Tebal (Kering)
            </text>
          </g>

          <g transform="translate(30, 160)">
            <rect x="0" y="0" width="250" height="80" rx="12" fill="#FFFFFF" stroke="#CBD5E1" />
            <text x="125" y="32" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
              Resistansi Listrik:
            </text>
            <text x="125" y="58" textAnchor="middle" fill="#2563EB" fontFamily="'JetBrains Mono', monospace" fontSize="16" fontWeight="900">
              ~100.000 Ω (Tinggi)
            </text>
          </g>

          <text x="155" y="280" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="12">
            Hanya terasa getaran halus
          </text>
        </g>

        {/* Right: Kulit Daun Telinga */}
        <g transform="translate(340, 0)">
          <rect x="0" y="0" width="310" height="380" rx="20" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2" />
          <rect x="20" y="20" width="270" height="35" rx="10" fill="#FFE4E6" />
          <text x="155" y="44" textAnchor="middle" fill="#9F1239" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
            KULIT DAUN TELINGA
          </text>

          <g transform="translate(30, 80)">
            <rect x="0" y="0" width="250" height="60" rx="10" fill="#FECDD3" />
            <text x="125" y="35" textAnchor="middle" fill="#9F1239" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="800">
              Lapisan Kulit Super Tipis &amp; Lembap
            </text>
          </g>

          <g transform="translate(30, 160)">
            <rect x="0" y="0" width="250" height="80" rx="12" fill="#FFFFFF" stroke="#FDA4AF" />
            <text x="125" y="32" textAnchor="middle" fill="#9F1239" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
              Resistansi Listrik:
            </text>
            <text x="125" y="58" textAnchor="middle" fill="#E11D48" fontFamily="'JetBrains Mono', monospace" fontSize="16" fontWeight="900">
              ~1.000 Ω (Rendah Sekali!)
            </text>
          </g>

          <text x="155" y="280" textAnchor="middle" fill="#BE123C" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="700">
            ⚡ Menusuk tajam langsung ke saraf nyeri!
          </text>
        </g>
      </g>

      {/* Bottom Summary */}
      <g transform="translate(45, 515)">
        <rect x="0" y="0" width="650" height="80" rx="18" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <text x="325" y="35" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="800">
          💡 Telinga memiliki resistansi 100x lebih rendah dibanding jari tangan!
        </text>
        <text x="325" y="58" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="12">
          Itulah sebabnya sengatan yang tidak terasa di tangan bisa membuat telinga melonjak kaget.
        </text>
      </g>
    </svg>
  );
};

export const FoamTipsAndChargerSolutionsSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Header */}
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="370" height="40" rx="20" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.5" />
        <circle cx="22" cy="20" r="7" fill="#10B981" />
        <text x="38" y="25" fill="#065F46" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="800">
          🛡️ SOLUSI MUDAH &amp; PRAKTIS BEBAS SENGATAN
        </text>
      </g>

      {/* 3 Solution Columns */}
      <g transform="translate(45, 105)">
        {/* Solution 1: Memory Foam Tips */}
        <g transform="translate(0, 0)">
          <rect x="0" y="0" width="200" height="380" rx="18" fill="#F8FAFC" stroke="#10B981" strokeWidth="2" />
          <rect x="15" y="15" width="170" height="30" rx="8" fill="#DCFCE7" />
          <text x="100" y="35" textAnchor="middle" fill="#15803D" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="800">
            1. FOAM EARTIPS
          </text>
          {/* Drawing Foam Tip */}
          <g transform="translate(50, 70)">
            <ellipse cx="50" cy="50" rx="40" ry="35" fill="#334155" stroke="#64748B" strokeWidth="2" />
            <ellipse cx="50" cy="50" rx="15" ry="12" fill="#0F172A" />
          </g>
          <text x="100" y="190" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
            Ganti Foam Eartips
          </text>
          <text x="100" y="225" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="11">
            Busa tebal mencegah cangkang logam menyentuh kulit telinga secara fisik.
          </text>
        </g>

        {/* Solution 2: Original Certified Charger */}
        <g transform="translate(225, 0)">
          <rect x="0" y="0" width="200" height="380" rx="18" fill="#F8FAFC" stroke="#10B981" strokeWidth="2" />
          <rect x="15" y="15" width="170" height="30" rx="8" fill="#DCFCE7" />
          <text x="100" y="35" textAnchor="middle" fill="#15803D" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="800">
            2. CASAN BERKUALITAS
          </text>
          {/* Charger Drawing */}
          <g transform="translate(50, 70)">
            <rect x="10" y="20" width="80" height="60" rx="12" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="50" cy="50" r="14" fill="#22C55E" />
            <text x="50" y="55" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900">✓</text>
          </g>
          <text x="100" y="190" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
            Charger GaN / Asli
          </text>
          <text x="100" y="225" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="11">
            Arus bocor isolasi sangat minim (&lt;10 mikroampere), jauh di bawah batas rasa.
          </text>
        </g>

        {/* Solution 3: Unplug while listening */}
        <g transform="translate(450, 0)">
          <rect x="0" y="0" width="200" height="380" rx="18" fill="#F8FAFC" stroke="#10B981" strokeWidth="2" />
          <rect x="15" y="15" width="170" height="30" rx="8" fill="#DCFCE7" />
          <text x="100" y="35" textAnchor="middle" fill="#15803D" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="800">
            3. CABUT SAAT MENDENGAR
          </text>
          {/* Battery Only Drawing */}
          <g transform="translate(50, 70)">
            <rect x="15" y="25" width="70" height="45" rx="8" fill="#1E293B" stroke="#22C55E" strokeWidth="2" />
            <rect x="85" y="38" width="8" height="20" rx="2" fill="#22C55E" />
            <rect x="25" y="33" width="45" height="30" rx="4" fill="#22C55E" />
          </g>
          <text x="100" y="190" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="700">
            Dengar Saat Cabut
          </text>
          <text x="100" y="225" textAnchor="middle" fill="#64748B" fontFamily="'Inter', sans-serif" fontSize="11">
            Gunakan daya baterai murni bebas noise saat sesi mendengar serius.
          </text>
        </g>
      </g>

      {/* Bottom Summary */}
      <g transform="translate(45, 515)">
        <rect x="0" y="0" width="650" height="80" rx="18" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="2" />
        <text x="325" y="35" textAnchor="middle" fill="#166534" fontFamily="'Inter', sans-serif" fontSize="15" fontWeight="800">
          ✅ Eartips Busa adalah Trik Paling Murah &amp; Nyaman (~Rp 15.000)
        </text>
        <text x="325" y="58" textAnchor="middle" fill="#15803D" fontFamily="'Inter', sans-serif" fontSize="12">
          Busa menyekat kontak logam sekaligus meningkatkan kualitas bass audio IEM!
        </text>
      </g>
    </svg>
  );
};

export const SafeComfortableIemSvg: React.FC<SvgProps> = ({ theme, width = 740 }) => {
  return (
    <svg width={width} height={width * 0.88} viewBox="0 0 740 650" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="710" height="620" rx="36" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />

      {/* Verified Shield Badge */}
      <g transform="translate(370, 140)">
        <circle cx="0" cy="0" r="70" fill="#FFF1F2" stroke="#E11D48" strokeWidth="4" />
        <circle cx="0" cy="0" r="54" fill="#FFE4E6" />
        <path d="M-22 2 L -8 18 L 24 -14" stroke="#E11D48" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      <text x="370" y="245" textAnchor="middle" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="24" fontWeight="900">
        SEBENTAR, PAHAM.
      </text>
      <text x="370" y="280" textAnchor="middle" fill="#E11D48" fontFamily="'JetBrains Mono', monospace" fontSize="16" fontWeight="800">
        FAKTA IT TERVERIFIKASI
      </text>

      {/* Summary Bullet Points */}
      <g transform="translate(130, 315)">
        <rect x="0" y="0" width="480" height="240" rx="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />

        <circle cx="45" cy="50" r="14" fill="#22C55E" />
        <text x="45" y="56" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">✓</text>
        <text x="75" y="56" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="700">
          Earphone IEM tidak rusak atau korslet
        </text>

        <circle cx="45" cy="120" r="14" fill="#22C55E" />
        <text x="45" y="126" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">✓</text>
        <text x="75" y="126" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="700">
          Dipicu muatan liar casan tanpa jalur arde
        </text>

        <circle cx="45" cy="190" r="14" fill="#22C55E" />
        <text x="45" y="196" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">✓</text>
        <text x="75" y="196" fill="#0F172A" fontFamily="'Inter', sans-serif" fontSize="16" fontWeight="700">
          Selesai dengan foam tips atau casan asli
        </text>
      </g>
    </svg>
  );
};
'''

target.write_text(content + ep69_svgs, encoding="utf-8")
print("Successfully appended Episode 69 SVGs to ObjectLibrary.tsx")
