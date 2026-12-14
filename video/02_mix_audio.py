import json
import wave
from pathlib import Path
import numpy as np

BASE = Path(r"c:\Users\pv34nju\Documents\Ruben\avenir-cryptographie\video")
TIMELINE_PATH = BASE / "timeline.json"
OUT_WAV = BASE / "master_audio.wav"
ENVELOPE_PATH = BASE / "voice_envelope.json"

SR = 48000


def read_wav_stereo(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as wf:
        frames = wf.readframes(wf.getnframes())
        ch = wf.getnchannels()
        arr = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
        if ch == 1:
            arr = np.stack([arr, arr], axis=1)
        else:
            arr = arr.reshape(-1, ch)[:, :2]
        return arr


def write_wav_stereo(path: Path, audio: np.ndarray):
    clipped = np.clip(audio, -0.98, 0.98)
    pcm = (clipped * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def synth_cinematic_score(total_sec: float) -> np.ndarray:
    """Modern Apple-Keynote x Cyberpunk-Editorial ambient score with lush pads, glass plucks & kinetic pulse."""
    n = int(total_sec * SR)
    t = np.arange(n, dtype=np.float32) / SR

    # Rich emotive sci-fi progression: Dm9 -> Bbmaj7 -> Fmaj9 -> Csus4/C
    chords = [
        [146.83, 220.00, 261.63, 329.63, 440.00],  # Dm9
        [116.54, 233.08, 293.66, 349.23, 440.00],  # Bbmaj7
        [174.61, 220.00, 261.63, 329.63, 392.00],  # Fmaj9
        [130.81, 196.00, 261.63, 293.66, 392.00],  # Cadd9
    ]
    chord_len = 4.0
    pad_l = np.zeros(n, dtype=np.float32)
    pad_r = np.zeros(n, dtype=np.float32)

    for ci in range(int(np.ceil(total_sec / chord_len)) + 1):
        c_start = ci * chord_len
        i0 = int(c_start * SR)
        i1 = min(n, int((c_start + chord_len + 0.7) * SR))
        if i0 >= n:
            break
        lt = np.arange(i1 - i0, dtype=np.float32) / SR
        env = np.minimum(lt / 0.65, 1.0) * np.minimum(np.maximum((chord_len + 0.7 - lt) / 0.75, 0.0), 1.0)
        notes = chords[ci % len(chords)]
        sl = np.zeros_like(lt)
        sr = np.zeros_like(lt)
        for idx, f in enumerate(notes):
            lfo = 0.0022 * np.sin(2 * np.pi * (0.3 + idx * 0.13) * lt)
            # Warm stereo chorus pad + soft 2nd harmonic sheen
            sl += 0.14 * np.sin(2 * np.pi * f * (1.0 - 0.0025 + lfo) * lt) + 0.035 * np.sin(2 * np.pi * f * 2.0 * lt)
            sr += 0.14 * np.sin(2 * np.pi * f * (1.0 + 0.0025 - lfo) * lt) + 0.035 * np.sin(2 * np.pi * f * 2.0 * lt)
        pad_l[i0:i1] += sl * env
        pad_r[i0:i1] += sr * env

    # Crisp 116 BPM crystalline glass arpeggio (16th-feel groove)
    step_sec = 60.0 / 116.0 / 2.0
    arp_l = np.zeros(n, dtype=np.float32)
    arp_r = np.zeros(n, dtype=np.float32)
    pat = [1, 2, 4, 3, 2, 4, 1, 3]
    for s in range(int(total_sec / step_sec)):
        st = s * step_sec
        if st < 0.8 or st > total_sec - 2.0:
            continue
        i0 = int(st * SR)
        i1 = min(n, i0 + int(0.5 * SR))
        lt = np.arange(i1 - i0, dtype=np.float32) / SR
        chord = chords[int(st // chord_len) % len(chords)]
        freq = chord[pat[s % len(pat)]] * (2.0 if s % 4 != 3 else 4.0)
        env = np.exp(-lt * 7.2) * np.minimum(lt / 0.006, 1.0)
        pluck = (np.sin(2 * np.pi * freq * lt) + 0.28 * np.sin(2 * np.pi * freq * 2.0 * lt)) * env * 0.085
        pan = 0.28 if s % 2 == 0 else 0.72
        arp_l[i0:i1] += pluck * (1.0 - pan)
        arp_r[i0:i1] += pluck * pan

    # Deep pulsing cinema bass + soft hi-tech kick + micro-percussion tick
    beat_sec = 60.0 / 116.0
    perc_l = np.zeros(n, dtype=np.float32)
    perc_r = np.zeros(n, dtype=np.float32)
    rng = np.random.default_rng(77)
    for b in range(int(total_sec / beat_sec)):
        bt = b * beat_sec
        if bt < 2.2 or bt > total_sec - 2.4:
            continue
        i0 = int(bt * SR)
        i1 = min(n, i0 + int(0.45 * SR))
        lt = np.arange(i1 - i0, dtype=np.float32) / SR
        root = chords[int(bt // chord_len) % len(chords)][0] * 0.5
        if root > 90:
            root *= 0.5
        # Punchy warm sub-kick on beats 1 & 3
        k_freq = 46.0 + 78.0 * np.exp(-lt * 34.0)
        kick = np.sin(2 * np.pi * np.cumsum(k_freq) / SR) * np.exp(-lt * 12.0) * (0.19 if b % 2 == 0 else 0.07)
        sub = np.sin(2 * np.pi * root * lt) * np.exp(-lt * 3.8) * np.minimum(lt / 0.012, 1.0) * 0.18
        perc_l[i0:i1] += kick + sub
        perc_r[i0:i1] += kick + sub

        # Subtle crisp glass hi-hat click on off-beats
        h0 = int((bt + beat_sec * 0.5) * SR)
        h1 = min(n, h0 + int(0.045 * SR))
        if h1 > h0:
            hl = np.arange(h1 - h0, dtype=np.float32) / SR
            noise = rng.normal(0.0, 1.0, size=len(hl)).astype(np.float32)
            # High-pass feel via first-order diff
            hp = np.diff(noise, prepend=0.0)
            hat = hp * np.exp(-hl * 75.0) * 0.028
            perc_l[h0:h1] += hat * 0.7
            perc_r[h0:h1] += hat * 1.1

    music = np.stack([pad_l + arp_l + perc_l, pad_r + arp_r + perc_r], axis=1)
    fade_in = np.minimum(t / 0.8, 1.0)
    fade_out = np.minimum(np.maximum((total_sec - t) / 2.2, 0.0), 1.0)
    music *= (fade_in * fade_out)[:, None]
    return music


def add_cinematic_hit(buf: np.ndarray, time_sec: float, impact_type: str = "chime", pitch: float = 1.0):
    """Adds glossy glass chimes, cinematic sub-boom hits, or riser whooshes synced to visual edits."""
    n = len(buf)
    i0 = max(0, int((time_sec - 0.35) * SR))
    dur = 1.35
    i1 = min(n, i0 + int(dur * SR))
    if i1 <= i0:
        return
    lt = np.arange(i1 - i0, dtype=np.float32) / SR
    hit_offset = time_sec - (i0 / SR)
    post = np.maximum(lt - hit_offset, 0.0)
    post_mask = (lt >= hit_offset).astype(np.float32)

    # Airy pre-hit riser whoosh peaking right at hit_offset
    rng = np.random.default_rng(int(time_sec * 1000) + 13)
    noise = rng.normal(0.0, 1.0, size=len(lt)).astype(np.float32)
    soft_n = np.convolve(noise, np.ones(22, dtype=np.float32) / 22.0, mode="same")
    whoosh_env = np.exp(-((lt - hit_offset) / 0.13) ** 2) * 0.17
    whoosh = soft_n * whoosh_env

    # Crystalline shimmer chord
    chime_env = np.exp(-post * 5.2) * np.minimum(post / 0.01, 1.0) * post_mask
    chime = (
        0.11 * np.sin(2 * np.pi * 587.33 * pitch * post)
        + 0.07 * np.sin(2 * np.pi * 880.00 * pitch * post)
        + 0.04 * np.sin(2 * np.pi * 1318.5 * pitch * post)
    ) * chime_env

    # Optional deep cinema sub-drop impact on major visual moments (Shor Shatter, HNDL Slash, Hybrid Lock!)
    boom = np.zeros_like(lt)
    if impact_type == "boom":
        b_freq = 36.0 + 70.0 * np.exp(-post * 12.0)
        boom = np.sin(2 * np.pi * np.cumsum(b_freq * post_mask) / SR) * np.exp(-post * 3.8) * post_mask * 0.28

    buf[i0:i1, 0] += chime * 0.92 + whoosh * 0.85 + boom
    buf[i0:i1, 1] += chime * 1.08 + whoosh * 1.15 + boom


def main():
    meta = json.loads(TIMELINE_PATH.read_text(encoding="utf-8"))
    total = float(meta["total_duration"])
    scenes = meta["scenes"]
    n = int(total * SR)

    voice_track = np.zeros((n, 2), dtype=np.float32)
    sfx_track = np.zeros((n, 2), dtype=np.float32)

    add_cinematic_hit(sfx_track, 0.25, impact_type="chime", pitch=0.88)

    for idx, sc in enumerate(scenes):
        clip = read_wav_stereo(Path(sc["wav"]))
        i0 = int(sc["start"] * SR)
        i1 = min(n, i0 + len(clip))
        voice_track[i0:i1] += clip[: i1 - i0] * 1.10
        if idx > 0:
            # Big cinema sub-boom hits on Scene 2 (Quantum Shatter), Scene 3 (HNDL Slash), Scene 6 (Hybrid Lock), Scene 8 (Finale)
            hit_kind = "boom" if sc["id"] in (2, 3, 6, 8) else "chime"
            add_cinematic_hit(sfx_track, sc["start"] - 0.08, impact_type=hit_kind, pitch=0.95 + (idx % 4) * 0.11)

    voice_mono = np.abs(voice_track).mean(axis=1)
    step = 480  # 10ms
    hop_env = np.array([voice_mono[i : i + step].mean() for i in range(0, n, step)], dtype=np.float32)
    hop_smooth = np.convolve(hop_env, np.ones(26, dtype=np.float32) / 26.0, mode="same")

    # Save 30fps reactive voice amplitude envelope for the video visualizer
    fps = 30
    frame_count = int(np.ceil(total * fps))
    spf = SR // fps
    frame_env = []
    for f in range(frame_count):
        s0 = f * spf
        s1 = min(n, s0 + spf)
        val = float(voice_mono[s0:s1].mean()) if s1 > s0 else 0.0
        frame_env.append(round(min(1.0, val * 7.8), 4))
    ENVELOPE_PATH.write_text(json.dumps(frame_env), encoding="utf-8")

    # Smart ducking so Vivienne & Remy are crystal-clear while music swells dynamically between sentences
    speech_presence = np.clip(hop_smooth * 18.0, 0.0, 1.0)
    duck_hop = 0.44 - 0.26 * speech_presence
    duck = np.interp(np.arange(n, dtype=np.float32), np.arange(len(duck_hop)) * step, duck_hop).astype(np.float32)

    music = synth_cinematic_score(total)
    master = voice_track + music * duck[:, None] + sfx_track

    peak = np.max(np.abs(master))
    if peak > 0.92:
        master = np.tanh(master * (0.92 / peak) * 1.1) * 0.94

    write_wav_stereo(OUT_WAV, master)
    print(f"Cinema master audio ready: {OUT_WAV} ({total:.2f}s, peak={np.max(np.abs(master)):.3f})")


if __name__ == "__main__":
    main()
