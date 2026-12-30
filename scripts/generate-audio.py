#!/usr/bin/env python3
"""
Deterministic, 100% original, copyright-free audio generator for SkellyBot showcase video.
Pure Python stdlib (zero external packages). Generates 30.0s 44.1kHz stereo WAV:
  - Calm, low-volume ambient chord pad + soft electric-piano plucks (BGM)
  - Clean, subtle UI SFX synchronized to 60fps composition frames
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


# ---------- Calm copyright-free ambient pad BGM ----------
# Chord progression: Cmaj9 -> Am9 -> Fmaj7 -> G6 (each 3.75s, repeats twice over 30s)
CHORDS = [
    [130.81, 164.81, 196.00, 246.94, 293.66],  # Cmaj9
    [110.00, 130.81, 164.81, 196.00, 246.94],  # Am9
    [87.31,  130.81, 164.81, 220.00, 261.63],  # Fmaj7
    [98.00,  146.83, 196.00, 246.94, 329.63],  # G6
]

CHORD_LEN = 3.75
TOTAL_CHORDS = int(DUR / CHORD_LEN)

for c_idx in range(TOTAL_CHORDS):
    notes = CHORDS[c_idx % len(CHORDS)]
    t0 = c_idx * CHORD_LEN
    i0 = int(t0 * SR)
    i1 = min(N, int((t0 + CHORD_LEN + 0.9) * SR))
    length = i1 - i0
    for k in range(length):
        t = k / SR
        # Soft attack / long release envelope
        if t < 0.85:
            env = 0.5 - 0.5 * math.cos(math.pi * (t / 0.85))
        elif t < CHORD_LEN - 0.4:
            env = 1.0
        else:
            env = max(0.0, 0.5 + 0.5 * math.cos(math.pi * ((t - (CHORD_LEN - 0.4)) / 1.3)))
        # Subtle breathing shimmer
        l_val = 0.0
        r_val = 0.0
        for n_idx, freq in enumerate(notes):
            detune = 0.0022 if n_idx % 2 == 0 else -0.0022
            s1 = math.sin(2.0 * math.pi * freq * (1.0 - detune) * t)
            s2 = math.sin(2.0 * math.pi * freq * (1.0 + detune) * t)
            # Gentle warm 2nd harmonic
            h = 0.14 * math.sin(2.0 * math.pi * freq * 2.0 * t)
            pan = 0.35 + 0.3 * (n_idx / max(1, len(notes) - 1))
            sample = (s1 + s2 + h) * 0.5
            l_val += sample * (1.0 - pan)
            r_val += sample * pan
        # Keep BGM calm and LOW
        amp = env * 0.028
        add_sample(i0 + k, l_val * amp, r_val * amp)

    # Gentle electric-piano arpeggio plucks on top (quiet)
    for p_idx, p_offset in enumerate([0.15, 1.05, 1.95, 2.85]):
        freq = notes[(p_idx + 1) % len(notes)] * 2.0
        pt0 = t0 + p_offset
        pi0 = int(pt0 * SR)
        plen = int(1.6 * SR)
        pan = 0.25 + 0.5 * (p_idx / 3.0)
        for k in range(plen):
            t = k / SR
            env = (1.0 - math.exp(-t * 140.0)) * math.exp(-t * 2.8)
            val = (math.sin(2.0 * math.pi * freq * t) + 0.18 * math.sin(4.0 * math.pi * freq * t)) * env * 0.026
            add_sample(pi0 + k, val * (1.0 - pan), val * pan)


# ---------- Clean UI Sound Effects ----------
def sfx_tap(frame: float, gain: float = 0.26, pitch: float = 1.0) -> None:
    """Crisp soft mobile tap/click."""
    i0 = int(frame_to_sec(frame) * SR)
    dur = 0.065
    length = int(dur * SR)
    for k in range(length):
        t = k / SR
        freq = (920.0 * pitch) * math.exp(-t * 28.0) + (210.0 * pitch)
        env = math.exp(-t * 58.0)
        val = math.sin(2.0 * math.pi * freq * t) * env * gain
        add_sample(i0 + k, val, val)


def sfx_pop(frame: float, f_start: float = 420.0, f_end: float = 680.0, gain: float = 0.16) -> None:
    """Smooth ascending bubble/toggle pop."""
    i0 = int(frame_to_sec(frame) * SR)
    dur = 0.11
    length = int(dur * SR)
    phase = 0.0
    for k in range(length):
        t = k / SR
        p = t / dur
        freq = f_start + (f_end - f_start) * (1.0 - (1.0 - p) ** 2)
        phase += 2.0 * math.pi * freq / SR
        env = math.sin(math.pi * p) ** 0.7 * math.exp(-t * 10.0)
        val = math.sin(phase) * env * gain
        add_sample(i0 + k, val * 0.95, val)


def sfx_chime(frame: float, freq: float = 523.25, gain: float = 0.12, dur: float = 0.55) -> None:
    """Clean gentle sine chime."""
    i0 = int(frame_to_sec(frame) * SR)
    length = int(dur * SR)
    for k in range(length):
        t = k / SR
        env = (1.0 - math.exp(-t * 220.0)) * math.exp(-t * 6.0)
        val = (math.sin(2.0 * math.pi * freq * t) + 0.12 * math.sin(4.0 * math.pi * freq * t)) * env * gain
        add_sample(i0 + k, val * 0.9, val)


def sfx_whoosh(frame: float, dur: float = 0.36, gain: float = 0.11, pan_dir: float = 1.0) -> None:
    """Soft filtered noise whoosh using deterministic pseudo-random generator."""
    i0 = int(frame_to_sec(frame) * SR)
    length = int(dur * SR)
    seed = 1234567
    y = 0.0
    for k in range(length):
        t = k / SR
        p = t / dur
        # LCG deterministic noise
        seed = (1103515245 * seed + 12345) & 0x7FFFFFFF
        noise = (seed / 0x7FFFFFFF) * 2.0 - 1.0
        # Sweeping simple one-pole low-pass cutoff
        alpha = 0.03 + 0.16 * math.sin(math.pi * p)
        y = y + alpha * (noise - y)
        env = math.sin(math.pi * p) ** 1.6
        pan = 0.5 + 0.35 * pan_dir * (p * 2.0 - 1.0)
        val = y * env * gain
        add_sample(i0 + k, val * (1.0 - pan) * 1.4, val * pan * 1.4)


def sfx_tick(frame: float, gain: float = 0.09) -> None:
    """Soft keyboard tick."""
    i0 = int(frame_to_sec(frame) * SR)
    length = int(0.025 * SR)
    for k in range(length):
        t = k / SR
        env = math.exp(-t * 140.0)
        val = math.sin(2.0 * math.pi * 1550.0 * t) * env * gain
        add_sample(i0 + k, val, val)


# Sync SFX to exact 60fps animation events
# Beat 1: Hook word entrances
for idx, f in enumerate([18, 26, 34, 42, 50]):
    sfx_pop(f, 360.0 + idx * 35.0, 520.0 + idx * 42.0, gain=0.065)

# Phone enters softly
sfx_whoosh(170, dur=0.42, gain=0.12, pan_dir=0.4)

# Start All tap + 3 bots come online
sfx_tap(335, gain=0.28, pitch=0.95)
sfx_chime(348, freq=523.25, gain=0.09, dur=0.38)  # C5
sfx_chime(360, freq=659.25, gain=0.09, dur=0.38)  # E5
sfx_chime(372, freq=783.99, gain=0.10, dur=0.45)  # G5

# Switch to Console tab
sfx_tap(629, gain=0.24, pitch=1.08)
sfx_whoosh(636, dur=0.32, gain=0.10, pan_dir=1.0)

# Typing "-bal"
for f in [796, 805, 814, 823]:
    sfx_tick(f, gain=0.10)

# Send button tap + balance reply chime
sfx_tap(833, gain=0.27, pitch=1.0)
sfx_chime(861, freq=659.25, gain=0.095, dur=0.35)
sfx_chime(868, freq=880.00, gain=0.095, dur=0.48)

# Switch to Config tab
sfx_tap(1049, gain=0.24, pitch=1.08)
sfx_whoosh(1056, dur=0.32, gain=0.10, pan_dir=1.0)

# 3 macro toggles flipped ON
for f, base in [(1152, 460.0), (1198, 520.0), (1244, 590.0)]:
    sfx_tap(f, gain=0.22, pitch=1.12)
    sfx_pop(f + 2, base, base * 1.48, gain=0.14)

# Tap Save & Apply Config + soft confirmation chord
sfx_tap(1312, gain=0.30, pitch=0.92)
sfx_chime(1320, freq=523.25, gain=0.11, dur=0.50)
sfx_chime(1326, freq=659.25, gain=0.11, dur=0.55)
sfx_chime(1332, freq=783.99, gain=0.12, dur=0.65)

# Smooth outro transition & resolution
sfx_whoosh(1435, dur=0.48, gain=0.12, pan_dir=-0.4)
sfx_chime(1492, freq=523.25, gain=0.11, dur=0.95)
sfx_chime(1504, freq=783.99, gain=0.10, dur=1.10)

# Master fade-in / fade-out + gentle limiter
fade_in_samples = int(1.2 * SR)
fade_out_samples = int(2.4 * SR)

os.makedirs("public/audio", exist_ok=True)
out_path = "public/audio/soundtrack.wav"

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
        # Soft tanh limiter for clean headroom
        l = math.tanh(buf_l[i] * fade * 1.15) * 0.92
        r = math.tanh(buf_r[i] * fade * 1.15) * 0.92
        struct.pack_into("<hh", frames, i * 4, int(l * 32767), int(r * 32767))
    wf.writeframes(frames)

print(f"Generated {out_path} ({DUR}s, {SR}Hz stereo, {os.path.getsize(out_path)} bytes)")
