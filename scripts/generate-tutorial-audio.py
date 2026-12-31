#!/usr/bin/env python3
"""
Deterministic, 100% original, copyright-free audio generator for SkellyBot Tutorial video (54s).
Pure Python stdlib (zero external packages). Generates 54.0s 44.1kHz stereo WAV.
"""
import math
import os
import struct
import wave

SR = 44100
DUR = 54.0
N = int(SR * DUR)
FPS = 60.0

buf_l = [0.0] * N
buf_r = [0.0] * N


def add_sample(i: int, l: float, r: float) -> None:
    if 0 <= i < N:
        buf_l[i] += l
        buf_r[i] += r


def f2s(f: float) -> float:
    return f / FPS


CHORDS = [
    [130.81, 164.81, 196.00, 246.94, 293.66],  # Cmaj9
    [110.00, 130.81, 164.81, 196.00, 246.94],  # Am9
    [87.31,  130.81, 164.81, 220.00, 261.63],  # Fmaj7
    [98.00,  146.83, 196.00, 246.94, 329.63],  # G6
]

CHORD_LEN = 4.5
for c_idx in range(int(DUR / CHORD_LEN)):
    notes = CHORDS[c_idx % len(CHORDS)]
    t0 = c_idx * CHORD_LEN
    i0 = int(t0 * SR)
    i1 = min(N, int((t0 + CHORD_LEN + 1.0) * SR))
    for k in range(i1 - i0):
        t = k / SR
        if t < 0.9:
            env = 0.5 - 0.5 * math.cos(math.pi * (t / 0.9))
        elif t < CHORD_LEN - 0.45:
            env = 1.0
        else:
            env = max(0.0, 0.5 + 0.5 * math.cos(math.pi * ((t - (CHORD_LEN - 0.45)) / 1.45)))
        l_val = 0.0
        r_val = 0.0
        for n_idx, freq in enumerate(notes):
            detune = 0.002 if n_idx % 2 == 0 else -0.002
            s = (
                math.sin(2.0 * math.pi * freq * (1.0 - detune) * t)
                + math.sin(2.0 * math.pi * freq * (1.0 + detune) * t)
                + 0.12 * math.sin(2.0 * math.pi * freq * 2.0 * t)
            ) * 0.5
            pan = 0.35 + 0.3 * (n_idx / max(1, len(notes) - 1))
            l_val += s * (1.0 - pan)
            r_val += s * pan
        amp = env * 0.024
        add_sample(i0 + k, l_val * amp, r_val * amp)

    for p_idx, p_off in enumerate([0.2, 1.35, 2.5, 3.6]):
        freq = notes[(p_idx + 1) % len(notes)] * 2.0
        pi0 = int((t0 + p_off) * SR)
        pan = 0.25 + 0.5 * (p_idx / 3.0)
        for k in range(int(1.6 * SR)):
            t = k / SR
            env = (1.0 - math.exp(-t * 140.0)) * math.exp(-t * 2.8)
            val = (math.sin(2.0 * math.pi * freq * t) + 0.16 * math.sin(4.0 * math.pi * freq * t)) * env * 0.022
            add_sample(pi0 + k, val * (1.0 - pan), val * pan)


def sfx_tap(frame: float, gain: float = 0.27, pitch: float = 1.0) -> None:
    i0 = int(f2s(frame) * SR)
    for k in range(int(0.065 * SR)):
        t = k / SR
        freq = (920.0 * pitch) * math.exp(-t * 28.0) + (210.0 * pitch)
        val = math.sin(2.0 * math.pi * freq * t) * math.exp(-t * 58.0) * gain
        add_sample(i0 + k, val, val)


def sfx_pop(frame: float, f0: float = 420.0, f1: float = 680.0, gain: float = 0.15) -> None:
    i0 = int(f2s(frame) * SR)
    dur = 0.11
    phase = 0.0
    for k in range(int(dur * SR)):
        t = k / SR
        p = t / dur
        freq = f0 + (f1 - f0) * (1.0 - (1.0 - p) ** 2)
        phase += 2.0 * math.pi * freq / SR
        val = math.sin(phase) * (math.sin(math.pi * p) ** 0.7) * math.exp(-t * 10.0) * gain
        add_sample(i0 + k, val * 0.95, val)


def sfx_chime(frame: float, freq: float = 523.25, gain: float = 0.11, dur: float = 0.55) -> None:
    i0 = int(f2s(frame) * SR)
    for k in range(int(dur * SR)):
        t = k / SR
        env = (1.0 - math.exp(-t * 220.0)) * math.exp(-t * 5.8)
        val = (math.sin(2.0 * math.pi * freq * t) + 0.12 * math.sin(4.0 * math.pi * freq * t)) * env * gain
        add_sample(i0 + k, val * 0.9, val)


def sfx_whoosh(frame: float, dur: float = 0.36, gain: float = 0.10, pan_dir: float = 1.0) -> None:
    i0 = int(f2s(frame) * SR)
    seed = 9876543
    y = 0.0
    for k in range(int(dur * SR)):
        t = k / SR
        p = t / dur
        seed = (1103515245 * seed + 12345) & 0x7FFFFFFF
        noise = (seed / 0x7FFFFFFF) * 2.0 - 1.0
        alpha = 0.03 + 0.16 * math.sin(math.pi * p)
        y += alpha * (noise - y)
        env = math.sin(math.pi * p) ** 1.6
        pan = 0.5 + 0.35 * pan_dir * (p * 2.0 - 1.0)
        val = y * env * gain
        add_sample(i0 + k, val * (1.0 - pan) * 1.4, val * pan * 1.4)


# Intro
for idx, f in enumerate([16, 26, 36]):
    sfx_pop(f, 380.0 + idx * 45.0, 560.0 + idx * 55.0, gain=0.07)

# Step 1: Home -> Chrome -> Download APK
sfx_whoosh(215, dur=0.4, gain=0.11, pan_dir=0.4)
sfx_tap(300, gain=0.26, pitch=1.06)       # Chrome icon on home screen
sfx_whoosh(330, dur=0.34, gain=0.10, pan_dir=1.0)
sfx_tap(470, gain=0.28, pitch=0.98)       # Download APK
sfx_chime(700, freq=659.25, gain=0.09, dur=0.42)  # Download complete

# Step 2: Downloads -> tap APK
sfx_whoosh(760, dur=0.35, gain=0.10, pan_dir=1.0)
sfx_tap(950, gain=0.26, pitch=1.06)       # APK row in Downloads

# Step 3: Security dialog -> Settings -> Allow toggle
sfx_whoosh(1150, dur=0.35, gain=0.10, pan_dir=1.0)
sfx_tap(1330, gain=0.25, pitch=1.02)      # SETTINGS button on dialog
sfx_tap(1410, gain=0.25, pitch=1.10)      # Allow from this source toggle
sfx_pop(1415, 460.0, 720.0, gain=0.15)

# Step 4: Install -> App installed -> Open -> Drawer -> SkellyBot icon
sfx_whoosh(1680, dur=0.35, gain=0.10, pan_dir=1.0)
sfx_tap(1830, gain=0.28, pitch=0.95)      # INSTALL
sfx_chime(1980, freq=523.25, gain=0.09, dur=0.38)  # App installed
sfx_chime(1988, freq=659.25, gain=0.09, dur=0.45)
sfx_tap(2060, gain=0.27, pitch=1.04)      # OPEN
sfx_whoosh(2110, dur=0.34, gain=0.10, pan_dir=1.0)
sfx_tap(2200, gain=0.26, pitch=1.08)      # SkellyBot icon in app drawer

# Step 5: Bots -> License -> Free 7-Day Trial -> Terms agree -> Accept & Continue
sfx_whoosh(2240, dur=0.34, gain=0.10, pan_dir=1.0)
sfx_tap(2340, gain=0.25, pitch=1.08)      # License tab
sfx_tap(2515, gain=0.28, pitch=0.98)      # Free 7-Day Trial
sfx_tap(2645, gain=0.24, pitch=1.12)      # Agree checkbox/toggle
sfx_pop(2650, 480.0, 740.0, gain=0.14)
sfx_tap(2755, gain=0.30, pitch=0.92)      # Accept & Continue
sfx_chime(2765, freq=523.25, gain=0.11, dur=0.55)
sfx_chime(2773, freq=659.25, gain=0.11, dur=0.60)
sfx_chime(2781, freq=783.99, gain=0.12, dur=0.72)

# Outro
sfx_whoosh(2890, dur=0.48, gain=0.12, pan_dir=-0.4)
sfx_chime(2940, freq=523.25, gain=0.11, dur=1.0)
sfx_chime(2954, freq=783.99, gain=0.10, dur=1.15)

fade_in = int(1.2 * SR)
fade_out = int(2.6 * SR)

os.makedirs("public/audio", exist_ok=True)
out_path = "public/audio/tutorial-soundtrack.wav"

with wave.open(out_path, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    frames = bytearray(N * 4)
    for i in range(N):
        fade = 1.0
        if i < fade_in:
            fade = i / fade_in
        elif i >= N - fade_out:
            fade = (N - i) / fade_out
        l = math.tanh(buf_l[i] * fade * 1.15) * 0.92
        r = math.tanh(buf_r[i] * fade * 1.15) * 0.92
        struct.pack_into("<hh", frames, i * 4, int(l * 32767), int(r * 32767))
    wf.writeframes(frames)

print(f"Generated {out_path} ({DUR}s, {SR}Hz stereo, {os.path.getsize(out_path)} bytes)")
