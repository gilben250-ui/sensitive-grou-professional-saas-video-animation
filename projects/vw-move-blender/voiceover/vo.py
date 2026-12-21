# Voice-over for the VW Move advert: Kokoro TTS (local), one clip per line, placed on the shot timeline.
import sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M = sys.argv[1]; VOICE = sys.argv[2] if len(sys.argv) > 2 else 'am_michael'; SPEED = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
LINES = [  # (start seconds, text)
    (2.9,  "Volkswagen Move."),
    (5.6,  "Long day at work?"),
    (7.4,  "Need a ride?"),
    (9.95, "Open Move. Pick your destination, tap confirm..."),
    (13.6, "and you're booked in seconds."),
    (15.9, "Your Volkswagen is here."),
    (18.9, "Leave the driving to us."),
    (21.0, "Professional drivers. Comfortable Volkswagens."),
    (25.2, "Move, by Volkswagen."),
    (27.2, "Download the app, or call ten ten."),
]
k = Kokoro(M + '/kokoro-v1.0.onnx', M + '/voices-v1.0.bin')
SR = 24000; out = np.zeros(SR * 30, np.float32); end = 0
for t0, txt in LINES:
    a, sr = k.create(txt, voice=VOICE, speed=SPEED, lang='en-us'); assert sr == SR
    i = int(t0 * SR); print(f'{t0:5.1f}-{t0 + len(a) / SR:5.2f}  {txt}', '  OVERLAP' if i < end else '')
    out[i:i + len(a)] += a[:len(out) - i]; end = i + len(a)
sf.write('voiceover.wav', out / max(1e-6, np.abs(out).max()) * .89, SR)
