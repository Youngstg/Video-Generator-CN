"""Baroque Chaconne in D Major (Steady, Looping & Gentle)
Specifically composed to address user feedback:
- No pitch climbing / escalation scene by scene.
- Consistent, steady, beautiful middle-register melodic ostinato.
- Harpsichord + Cello pizzicato walking bass + soft viola + warm bowed pad at payoff.
"""
import sys, os, json
ROOT = 'C:/Users/USER/lemo-opuscar'
sys.path.insert(0, ROOT)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, add, limit

HERE = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(HERE)
EVJ = json.load(open(os.path.join(PROJECT_DIR, 'events.json')))
DUR = float(EVJ['dur']) # 60.0s
N = int(round(DUR * SR))

STEMS = ['harpsichord', 'pizz', 'bowed']
bus = {k: np.zeros((N, 2), np.float32) for k in STEMS}
RNG = np.random.default_rng(42)

BEAT = 0.625
BAR = 2.5
E8 = BEAT / 2
E16 = BEAT / 4

PAN = {
    'harpsichord': -0.10,
    'violins_pizz': 0.25,
    'violin_pizz': -0.20,
    'violas_pizz': 0.15,
    'cellos_pizz': -0.10,
    'contrabass_pizz': -0.12,
    'violins': 0.25,
    'violas': 0.10,
    'cellos': -0.12
}

def pl(t, inst, p, d=0.25, v=0.5, g=1.0, pan=None):
    if t >= DUR - 0.05: return
    pan_val = PAN.get(inst, 0.0) if pan is None else pan
    stem = 'harpsichord' if inst == 'harpsichord' else ('pizz' if 'pizz' in inst else 'bowed')
    try:
        x = S.note(inst, p, d, vel=v)
        add(bus[stem], x, t, g, pan_val)
    except Exception as e:
        pass

def bow(t, inst, p, d, v=0.35, g=0.8, attack=0.4, pan=None):
    if t >= DUR - 0.05: return
    pan_val = PAN.get(inst, 0.0) if pan is None else pan
    try:
        x = S.note(inst, p, d, vel=v)
        na = min(len(x), int(attack * SR))
        if na > 0:
            x[:na] *= np.linspace(0, 1, na) ** 1.5
        add(bus['bowed'], x, t, g, pan_val)
    except Exception as e:
        pass

# 4-Bar Steady Chaconne Loop Pattern
# Chords: D - A/C# - Bm - G (then D/F# - Em - A7 - D)
CHORDS_8 = [
    # 8-bar master progression
    {'name': 'D',    'bass': 'D3', 'arpeg': ['D4', 'F#4', 'A4', 'D5', 'A4', 'F#4', 'D4', 'F#4'], 'viola': ['A3', 'F#3']},
    {'name': 'A/C#', 'bass': 'C#3','arpeg': ['C#4', 'E4', 'A4', 'E5', 'A4', 'E4', 'C#4', 'E4'], 'viola': ['A3', 'E3']},
    {'name': 'Bm',   'bass': 'B2', 'arpeg': ['B3', 'D4', 'F#4', 'B4', 'F#4', 'D4', 'B3', 'D4'], 'viola': ['B3', 'F#3']},
    {'name': 'G',    'bass': 'G2', 'arpeg': ['G3', 'B3', 'D4', 'G4', 'D4', 'B3', 'G3', 'B3'], 'viola': ['B3', 'G3']},
    {'name': 'D/F#', 'bass': 'F#2','arpeg': ['F#3', 'A3', 'D4', 'F#4', 'D4', 'A3', 'F#3', 'A3'], 'viola': ['A3', 'F#3']},
    {'name': 'Em',   'bass': 'E2', 'arpeg': ['E3', 'G3', 'B3', 'E4', 'B3', 'G3', 'E3', 'G3'], 'viola': ['B3', 'G3']},
    {'name': 'A7',   'bass': 'A2', 'arpeg': ['A3', 'C#4', 'E4', 'G4', 'E4', 'C#4', 'A3', 'C#4'], 'viola': ['G3', 'E3']},
    {'name': 'D',    'bass': 'D3', 'arpeg': ['D4', 'F#4', 'A4', 'D5', 'A4', 'F#4', 'D4', 'F#4'], 'viola': ['A3', 'F#3']}
]

# Total duration is 60s = 24 bars.
# 0.0 - 2.5: Burin foley in intro, music starts smoothly at bar 2 (2.5s)
TOTAL_BARS = int(DUR // BAR) # 24 bars

# Harpsichord pickup at 2.0s
pl(2.00, 'harpsichord', 'A4', 0.15, 0.50)
pl(2.25, 'harpsichord', 'C#5', 0.15, 0.52)

for b in range(1, TOTAL_BARS):
    t_bar = b * BAR
    chord = CHORDS_8[(b - 1) % len(CHORDS_8)]
    
    # 1. Cello pizzicato ground bass (steady & walking)
    pl(t_bar + 0 * BEAT, 'cellos_pizz', chord['bass'], 0.45, 0.52)
    pl(t_bar + 2 * BEAT, 'cellos_pizz', chord['bass'], 0.40, 0.46)
    
    # 2. Harpsichord steady broken-chord arpeggio (warm mid-range 8th notes)
    for i, note in enumerate(chord['arpeg']):
        # Gentle dynamic variation
        vel = 0.38 if i % 2 == 0 else 0.32
        pl(t_bar + i * E8, 'harpsichord', note, 0.22, vel)
        
    # 3. Viola pizzicato off-beat pulse (beats 2 & 4)
    pl(t_bar + 1 * BEAT, 'violas_pizz', chord['viola'][0], 0.25, 0.35)
    pl(t_bar + 3 * BEAT, 'violas_pizz', chord['viola'][1], 0.25, 0.32)
    
    # 4. In bars 18-21 (t = 43.5s - 52.5s, watercolor bloom payoff):
    # Add warm, comforting bowed strings pad in middle octave
    if 17 <= b <= 21:
        if chord['name'] == 'D':
            bow(t_bar, 'violins', 'F#4', BAR * 0.95, v=0.28)
            bow(t_bar, 'violas', 'D4', BAR * 0.95, v=0.26)
            bow(t_bar, 'cellos', 'A3', BAR * 0.95, v=0.28)
        elif chord['name'] in ['A/C#', 'A7']:
            bow(t_bar, 'violins', 'E4', BAR * 0.95, v=0.26)
            bow(t_bar, 'violas', 'C#4', BAR * 0.95, v=0.25)
            bow(t_bar, 'cellos', 'A3', BAR * 0.95, v=0.28)
        elif chord['name'] == 'Bm':
            bow(t_bar, 'violins', 'F#4', BAR * 0.95, v=0.26)
            bow(t_bar, 'violas', 'D4', BAR * 0.95, v=0.25)
            bow(t_bar, 'cellos', 'B3', BAR * 0.95, v=0.28)
        elif chord['name'] == 'G':
            bow(t_bar, 'violins', 'G4', BAR * 0.95, v=0.28)
            bow(t_bar, 'violas', 'D4', BAR * 0.95, v=0.26)
            bow(t_bar, 'cellos', 'B3', BAR * 0.95, v=0.28)

# Final peaceful resolution (Bar 23-24, t = 55.0s - 60.0s)
t_end = 23 * BAR
pl(t_end, 'cellos_pizz', 'D2', 0.8, 0.6)
pl(t_end, 'harpsichord', 'D3', 0.6, 0.5)
pl(t_end + 0.1, 'harpsichord', 'A3', 0.5, 0.45)
pl(t_end + 0.2, 'harpsichord', 'D4', 0.5, 0.45)
pl(t_end + 0.3, 'harpsichord', 'F#4', 0.8, 0.5)

# Export stems and full score
STEM_DIR = os.path.join(HERE, 'stems')
os.makedirs(STEM_DIR, exist_ok=True)

score_mix = np.zeros((N, 2), np.float32)
for stem in STEMS:
    stem_path = os.path.join(STEM_DIR, f"{stem}.wav")
    s_audio = bus[stem]
    sf.write(stem_path, s_audio, SR, subtype='PCM_16')
    score_mix += s_audio

# Gentle limiter on score mix
score_mix = limit(score_mix * 0.92, 0.95)
sf.write(os.path.join(HERE, 'score.wav'), score_mix, SR, subtype='PCM_16')
print(f"Baroque Chaconne score rendered: {DUR}s ({N} samples)")
