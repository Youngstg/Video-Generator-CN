import React from 'react';
import { Composition } from 'remotion';
import { MainVideo } from './MainVideo';
import { RemotionVideoProps } from './types';

// Default mock props for Remotion Studio preview if no inputProps are passed
const defaultMockProps: RemotionVideoProps = {
  episodeKey: 'router',
  series: {
    router: {
      title: 'Cabut Router 10 Detik',
      branding: 'SEBENTAR, PAHAM.',
      theme: {
        bg: '#F5F0E5',
        ink: '#193C32',
        accent: '#28735E',
        soft: '#B6D6BE',
        dark: '#193C32',
      },
      scripts: [
        'Tiap kali internet rumah ngadat, resep sakti keluarga selalu sama: cabut adaptor router, tunggu sepuluh detik, lalu colok lagi. Kenapa ritual ini selalu ampuh?',
        'Banyak yang mengira router cuma kotak kabel pasif. Padahal di dalamnya ada prosesor dan RAM mungil yang bekerja tanpa henti sepanjang hari.',
        'Router mencatat ribuan jalur koneksi ke dalam tabel NAT, mirip buku tamu reservasi yang super padat.',
        'Aplikasi yang ditutup kerap meninggalkan sesi basi. RAM router yang sempit akhirnya penuh sesak hingga membeku.',
        'Kenapa harus sepuluh detik? Di dalam papan sirkuit ada kapasitor. Butuh sepuluh detik agar seluruh muatan listrik habis terkuras total.',
        'Saat dicolok kembali, RAM langsung bersih kosong. Router memuat ulang sistem tanpa beban.',
        'Sekarang kamu paham! Cabut sepuluh detik bukan mitos, tapi hukum fisika dan elektronika.'
      ],
      headers: [
        ['CABUT ROUTER', '10 DETIK.'],
        ['BUKAN HANYA', 'KOTAK PASIF.'],
        ['TABEL NAT', 'SUPER PADAT.'],
        ['MEMORI PENUH,', 'ROUTER HANG.'],
        ['KAPASITOR BUTUH', 'WAKTU KURAS.'],
        ['RAM BERSIH,', 'KONEKSI SEGAR.'],
        ['SEKARANG', 'KAMU PAHAM!']
      ],
      visuals: [
        { kind: 'router', subject: 'Adaptor router dicabut dan dicolok', backdrop: 'spot' },
        { kind: 'chip', subject: 'Prosesor dan RAM internal router', backdrop: 'grid' },
        { kind: 'table', subject: 'Tabel translasi alamat NAT padat', backdrop: 'spot' },
        { kind: 'ram_full', subject: 'RAM mengalami kebocoran memori', backdrop: 'spot', mood: 'dark' },
        { kind: 'capacitor', subject: 'Kapasitor menguras sisa tegangan', backdrop: 'rings', mood: 'dark' },
        { kind: 'clean_state', subject: 'Sistem reboot bersih tanpa beban', backdrop: 'sparkle' },
        { kind: 'resolved', subject: 'Koneksi kembali stabil dan kencang', backdrop: 'spot' }
      ],
      minimums: [12, 10, 11, 11, 12, 11, 9],
    },
  },
  timeline: [
    { i: 0, start: 0, duration: 12, lead: 0.35, audio_duration: 11, text: 'Hook' },
    { i: 1, start: 12, duration: 10, lead: 0.4, audio_duration: 9.5, text: 'Background' },
    { i: 2, start: 22, duration: 11, lead: 0.4, audio_duration: 7.5, text: 'Analogy' },
    { i: 3, start: 33, duration: 11, lead: 0.4, audio_duration: 9.3, text: 'Mechanism' },
    { i: 4, start: 44, duration: 12, lead: 0.4, audio_duration: 9.2, text: 'Aha Moment' },
    { i: 5, start: 56, duration: 11, lead: 0.4, audio_duration: 8.5, text: 'Clean State' },
    { i: 6, start: 67, duration: 10, lead: 0.4, audio_duration: 8.0, text: 'Ending' },
  ],
  cues: [
    {
      text: 'Tiap kali internet rumah ngadat, resep sakti keluarga',
      start: 0.35,
      end: 4.5,
      scene: 0,
      words: [
        ['Tiap', 0.35, 0.7],
        ['kali', 0.7, 1.1],
        ['internet', 1.1, 1.5],
        ['rumah', 1.5, 1.9],
        ['ngadat,', 1.9, 2.4],
        ['resep', 2.4, 2.9],
        ['sakti', 2.9, 3.4],
        ['keluarga', 3.4, 4.2]
      ],
    },
    {
      text: 'selalu sama: cabut adaptor router, tunggu sepuluh detik.',
      start: 4.5,
      end: 9.5,
      scene: 0,
      words: [
        ['selalu', 4.5, 5.0],
        ['sama:', 5.0, 5.5],
        ['cabut', 5.5, 6.2],
        ['adaptor', 6.2, 7.0],
        ['router,', 7.0, 7.8],
        ['tunggu', 7.8, 8.4],
        ['sepuluh', 8.4, 9.0],
        ['detik.', 9.0, 9.5]
      ],
    }
  ],
};

export const Root: React.FC = () => {
  return (
    <Composition
      id="SebentarPaham"
      component={MainVideo}
      durationInFrames={30 * 77} // 77 seconds @ 30fps
      fps={30}
      width={1080}
      height={1920}
      defaultProps={defaultMockProps}
      calculateMetadata={async ({ props }) => {
        const totalDurationSec = props.timeline?.reduce(
          (acc, cur) => acc + (cur.duration || 0),
          0
        ) || 77;

        return {
          durationInFrames: Math.ceil(totalDurationSec * 30),
        };
      }}
    />
  );
};
