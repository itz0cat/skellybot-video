#!/usr/bin/env python3
"""
Deterministic, 100% original, copyright-free audio generator for SkellyBot Desktop showcase video.
Pure Python stdlib (zero external packages). Generates 30.0s 44.1kHz stereo WAV:
  - Calm, low-volume ambient chord pad + soft electric-piano plucks (BGM)
  - Clean, subtle UI SFX synchronized to 60fps desktop composition frames
"""
import math
import os
import struct
import wave

SR = 44100
DUR = 30.0
N = int(SR * DUR)
FPS = 60.0

buf_l = [0.0] * N
buf_r = [0.0] * N


def add_sample(i: int, l: float, r: float) -> None:
    if 0 <= i < N:
        buf_l[i] += l
        buf_r[i] += r


def frame_to_sec(f: float) -> float:
    return f / FPS


# Warm ambient progression (calm & low)
CHORDS = [
    [130.81, 164.81, 196.00, 246.94, 293.66],  # Cmaj9
    [110.00, 130.81, 164.81, 196.00, 246.94],  # Am9
    [87.31,  130.81, 164.81, 220.00, 261.63],  # Fmaj7
    [98.00,  146.83, 196.00, 246.94, 329.63],  # G6
]

CHORD_LEN = 3.75
for c_idx in range(int(DUR / CHORD_LEN)):
    notes = CHORDS[c_idx % len(CHORDS)]
    t0 = c_idx * CHORD_LEN
    i0 = int(t0 * SR)
    i1 = min(N, int((t0 + CHORD_LEN + 0.9) * SR))
    for k in range(i1 - i0):
        t = k / SR
        if t < 0.85:
            env = 0.5 - 0.5 * math.cos(math.pi * (t / 0.85))
        elif t < CHORD_LEN - 0.4:
            env = 1.0
        else:
            env = max(0.0, 0.5 + 0.5 * math.cos(math.pi * ((t - (CHORD_LEN - 0.4)) / 1.3)))
        l_val = 0.0
        r_val = 0.0
        for n_idx, freq in enumerate(notes):
            detune = 0.0022 if n_idx % 2 == 0 else -0.0022
            s1 = math.sin(2.0 * math.pi * freq * (1.0 - detune) * t)
            s2 = math.sin(2.0 * math.pi * freq * (1.0 + detune) * t)
            h = 0.14 * math.sin(2.0 * math.pi * freq * 2.0 * t)
            pan = 0.35 + 0.3 * (n_idx / max(1, len(notes) - 1))
            sample = (s1 + s2 + h) * 0.5
            l_val += sample * (1.0 - pan)
            r_val += sample * pan
        amp = env * 0.028
        add_sample(i0 + k, l_val * amp, r_val * amp)

    for p_idx, p_offset in enumerate([0.15, 1.05, 1.95, 2.85]):
        freq = notes[(p_idx + 1) % len(notes)] * 2.0
        pi0 = int((t0 + p_offset) * SR)
        pan = 0.25 + 0.5 * (p_idx / 3.0)
        for k in range(int(1.6 * SR)):
            t = k / SR
            env = (1.0 - math.exp(-t * 140.0)) * math.exp(-t * 2.8)
            val = (math.sin(2.0 * math.pi * freq * t) + 0.18 * math.sin(4.0 * math.pi * freq * t)) * env * 0.025
            add_sample(pi0 + k, val * (1.0 - pan), val * pan)


def sfx_click(frame: float, gain: float = 0.26, pitch: float = 1.0) -> None:
    i0 = int(frame_to_sec(frame) * SR)
    for k in range(int(0.06 * SR)):
        t = k / SR
        freq = (960.0 * pitch) * math.exp(-t * 30.0) + (220.0 * pitch)
        env = math.exp(-t * 62.0)
        val = math.sin(2.0 * math.pi * freq * t) * env * gain
        add_sample(i0 + k, val, val)


def sfx_pop(frame: float, f_start: float = 440.0, f_end: float = 690.0, gain: float = 0.15) -> None:
    i0 = int(frame_to_sec(frame) * SR)
    dur = 0.11
    phase = 0.0
    for k in range(int(dur * SR)):
        t = k / SR
        p = t / dur
        freq = f_start + (f_end - f_start) * (1.0 - (1.0 - p) ** 2)
        phase += 2.0 * math.pi * freq / SR
        env = math.sin(math.pi * p) ** 0.7 * math.exp(-t * 10.0)
        val = math.sin(phase) * env * gain
        add_sample(i0 + k, val * 0.95, val)


def sfx_chime(frame: float, freq: float = 523.25, gain: float = 0.11, dur: float = 0.55) -> None:
    i0 = int(frame_to_sec(frame) * SR)
    for k in range(int(dur * SR)):
        t = k / SR
        env = (1.0 - math.exp(-t * 220.0)) * math.exp(-t * 6.0)
        val = (math.sin(2.0 * math.pi * freq * t) + 0.12 * math.sin(4.0 * math.pi * freq * t)) * env * gain
        add_sample(i0 + k, val * 0.9, val)


def sfx_whoosh(frame: float, dur: float = 0.36, gain: float = 0.11, pan_dir: float = 1.0) -> None:
    i0 = int(frame_to_sec(frame) * SR)
    seed = 7654321
    y = 0.0
    for k in range(int(dur * SR)):
        t = k / SR
        p = t / dur
        seed = (1103515245 * seed + 12345) & 0x7FFFFFFF
        noise = (seed / 0x7FFFFFFF) * 2.0 - 1.0
        alpha = 0.03 + 0.16 * math.sin(math.pi * p)
        y = y + alpha * (noise - y)
        env = math.sin(math.pi * p) ** 1.6
        pan = 0.5 + 0.35 * pan_dir * (p * 2.0 - 1.0)
        val = y * env * gain
        add_sample(i0 + k, val * (1.0 - pan) * 1.4, val * pan * 1.4)


def sfx_tick(frame: float, gain: float = 0.09) -> None:
    i0 = int(frame_to_sec(frame) * SR)
    for k in range(int(0.024 * SR)):
        t = k / SR
        env = math.exp(-t * 140.0)
        val = math.sin(2.0 * math.pi * 1550.0 * t) * env * gain
        add_sample(i0 + k, val, val)


# Hook pops
for idx, f in enumerate([16, 24, 32, 40, 48]):
    sfx_pop(f, 360.0 + idx * 35.0, 520.0 + idx * 42.0, gain=0.065)

# Window slides in
sfx_whoosh(168, dur=0.44, gain=0.12, pan_dir=0.4)

# Start All click + 3 bots online
sfx_click(330, gain=0.28, pitch=0.96)
sfx_chime(344, freq=523.25, gain=0.09, dur=0.38)
sfx_chime(356, freq=659.25, gain=0.09, dur=0.38)
sfx_chime(368, freq=783.99, gain=0.10, dur=0.45)

# Switch to Console tab
sfx_click(628, gain=0.24, pitch=1.08)
sfx_whoosh(636, dur=0.32, gain=0.10, pan_dir=1.0)

# Typing "-bal"
for f in [794, 804, 814, 824]:
    sfx_tick(f, gain=0.10)

# Send click + reply chime
sfx_click(838, gain=0.27, pitch=1.0)
sfx_chime(866, freq=659.25, gain=0.095, dur=0.35)
sfx_chime(874, freq=880.00, gain=0.095, dur=0.48)

# Switch to Config tab
sfx_click(1048, gain=0.24, pitch=1.08)
sfx_whoosh(1056, dur=0.32, gain=0.10, pan_dir=1.0)

# 3 macro toggles ON
for f, base in [(1152, 460.0), (1198, 520.0), (1244, 590.0)]:
    sfx_click(f, gain=0.22, pitch=1.12)
    sfx_pop(f + 2, base, base * 1.48, gain=0.14)

# Save & Apply Config click + confirm chord
sfx_click(1312, gain=0.30, pitch=0.92)
sfx_chime(1320, freq=523.25, gain=0.11, dur=0.50)
sfx_chime(1326, freq=659.25, gain=0.11, dur=0.55)
sfx_chime(1332, freq=783.99, gain=0.12, dur=0.65)

# Outro
sfx_whoosh(1435, dur=0.48, gain=0.12, pan_dir=-0.4)
sfx_chime(1492, freq=523.25, gain=0.11, dur=0.95)
sfx_chime(1504, freq=783.99, gain=0.10, dur=1.10)

fade_in_samples = int(1.2 * SR)
fade_out_samples = int(2.4 * SR)

os.makedirs("public/audio", exist_ok=True)
out_path = "public/audio/desktop-soundtrack.wav"

with wave.open(out_path, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    frames = bytearray(N * 4)
    for i in range(N):
        fade = 1.0
        if i < fade_in_samples:
            fade = i / fade_in_samples
        elif i >= N - fade_out_samples:
            fade = (N - i) / fade_out_samples
        l = math.tanh(buf_l[i] * fade * 1.15) * 0.92
        r = math.tanh(buf_r[i] * fade * 1.15) * 0.92
        struct.pack_into("<hh", frames, i * 4, int(l * 32767), int(r * 32767))
    wf.writeframes(frames)

print(f"Generated {out_path} ({DUR}s, {SR}Hz stereo, {os.path.getsize(out_path)} bytes)")
