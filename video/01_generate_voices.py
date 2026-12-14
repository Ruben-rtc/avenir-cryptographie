import asyncio
import json
import subprocess
import wave
from pathlib import Path
import numpy as np
import edge_tts
import imageio_ffmpeg

BASE = Path(r"c:\Users\pv34nju\Documents\Ruben\avenir-cryptographie\video")
AUDIO_DIR = BASE / "audio_clips"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

# Native French Neural voices (NOT multilingual fallback) at pure 1.0x speed (ZERO time-stretch artifacts!)
VOICE_F = "fr-FR-YvetteNeural"
VOICE_M = "fr-FR-YvesNeural"

SCENES = [
    {
        "id": 1,
        "speaker": "F",
        "voice": VOICE_F,
        "kicker": "AUJOURD'HUI · CERTIFICATS X.509",
        "title": "RSA & ECC protègent tout Internet",
        "subtitle": "Aujourd’hui, chaque cadenas HTTPS et chaque certificat numérique repose sur des maths comme RSA et ECC.",
        "spoken": "Aujourd'hui, chaque cadenas HTTPS et chaque certificat numérique repose sur des maths comme RSA et ECC.",
    },
    {
        "id": 2,
        "speaker": "M",
        "voice": VOICE_M,
        "kicker": "MENACE QUANTIQUE · SHOR & GROVER",
        "title": "Shor casse RSA/ECC · Grover → AES-256",
        "subtitle": "L’algorithme de Shor cassera nos certificats classiques, tandis que Grover impose de passer à AES-256.",
        "spoken": "Mais l'ordinateur quantique arrive. L'algorithme de Shor cassera nos certificats classiques, tandis que Grovère impose de passer à AES 256.",
    },
    {
        "id": 3,
        "speaker": "F",
        "voice": VOICE_F,
        "kicker": "RISQUE IMMÉDIAT · HNDL",
        "title": "COLLECTER MAINTENANT · DÉCHIFFRER DEMAIN",
        "subtitle": "Le danger existe déjà : des attaquants collectent nos données chiffrées aujourd’hui pour les déchiffrer au Jour Q.",
        "spoken": "Et le danger existe déjà : des attaquants collectent nos données chiffrées aujourd'hui, pour les déchiffrer demain, au Jour Q.",
    },
    {
        "id": 4,
        "speaker": "M",
        "voice": VOICE_M,
        "kicker": "LA SOLUTION · PQC",
        "title": "Cryptographie Post-Quantique",
        "subtitle": "La PQC : de nouveaux algorithmes mathématiques qui tournent sur nos ordinateurs classiques actuels.",
        "spoken": "La solution ? La cryptographie post-quantique ! Des algorithmes mathématiques qui tournent sur nos ordinateurs classiques actuels.",
    },
    {
        "id": 5,
        "speaker": "F",
        "voice": VOICE_F,
        "kicker": "STANDARDS OFFICIELS · NIST 2024–2026",
        "title": "ML-KEM · ML-DSA · SLH-DSA · HQC",
        "subtitle": "Le NIST a validé ML-KEM pour les clés, ML-DSA et SLH-DSA pour les certificats, plus HQC en secours.",
        "spoken": "Le NIST a déjà validé les standards officiels : M-L-Kem pour les clés, M-L-DSA et S-L-H-DSA pour signer les certificats, plus H-Q-C en secours.",
    },
    {
        "id": 6,
        "speaker": "M",
        "voice": VOICE_M,
        "kicker": "TRANSITION · ANSSI & BSI",
        "title": "Les certificats deviennent hybrides",
        "subtitle": "L’ANSSI et le BSI recommandent le mode hybride : algorithme classique et post-quantique réunis.",
        "spoken": "Pour migrer sans rien casser, l'ANSSI et le BSI recommandent les certificats hybrides : du classique et du post-quantique réunis.",
    },
    {
        "id": 7,
        "speaker": "F",
        "voice": VOICE_F,
        "kicker": "FEUILLE DE ROUTE · NIST IR 8547",
        "title": "Crypto-Agilité · 2030 → 2035",
        "subtitle": "La clé : crypto-agilité et automatisation ACME. Dépréciation en 2030, interdiction en 2035.",
        "spoken": "La clé, c'est la crypto-agilité et l'automatisation Acmé. Objectif officiel : dépréciation en 2030, interdiction en 2035.",
    },
    {
        "id": 8,
        "speaker": "M",
        "voice": VOICE_M,
        "kicker": "CPNV · MODULE A-32 · TP02",
        "title": "L’avenir se prépare maintenant",
        "subtitle": "L’avenir de la cryptographie se prépare dès maintenant. Une présentation d’Arthur et Ruben.",
        "spoken": "L'avenir de la cryptographie se prépare dès maintenant. Une présentation d'Arthur et Ruben.",
    },
]


def normalize_wav_pure(in_mp3: Path, out_wav: Path) -> float:
    """Decode MP3 -> 48kHz stereo WAV with ZERO compressor/time-stretch artifacts, pure linear RMS leveling."""
    tmp_wav = out_wav.with_suffix(".tmp.wav")
    subprocess.check_call(
        [
            FFMPEG, "-y", "-v", "error",
            "-i", str(in_mp3),
            "-af", "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-50dB,areverse",
            "-ar", "48000", "-ac", "2",
            str(tmp_wav),
        ]
    )
    with wave.open(str(tmp_wav), "rb") as wf:
        raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    # Pure linear RMS normalization (zero harmonic distortion, 100% natural voice timbre!)
    rms = float(np.sqrt(np.mean(raw ** 2)) + 1e-8)
    gain = min(0.22 / rms, 0.90 / (float(np.max(np.abs(raw))) + 1e-8))
    leveled = np.clip(raw * gain, -0.95, 0.95)
    pcm = (leveled * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(48000)
        wf.writeframes(pcm.tobytes())
    tmp_wav.unlink(missing_ok=True)
    return len(raw) / (2 * 48000)


async def synth_with_retry(text: str, voice: str, out_mp3: Path, retries: int = 4):
    last_err = None
    for attempt in range(1, retries + 1):
        try:
            # Pure natural 1.0x speed (rate omitted -> zero WSOLA vocoder buzz!)
            comm = edge_tts.Communicate(text, voice=voice)
            await asyncio.wait_for(comm.save(str(out_mp3)), timeout=20)
            if out_mp3.exists() and out_mp3.stat().st_size > 1000:
                return
        except Exception as e:
            last_err = e
            await asyncio.sleep(1.0)
    raise RuntimeError(f"Failed TTS for {voice}: {last_err}")


async def main():
    timeline = []
    cursor = 0.60

    for sc in SCENES:
        mp3_path = AUDIO_DIR / f"scene_{sc['id']:02d}_pure.mp3"
        wav_path = AUDIO_DIR / f"scene_{sc['id']:02d}.wav"

        await synth_with_retry(sc["spoken"], sc["voice"], mp3_path)
        dur = normalize_wav_pure(mp3_path, wav_path)

        pause = 0.42 if sc["id"] < len(SCENES) else 1.75
        entry = {
            **sc,
            "wav": str(wav_path),
            "start": round(cursor, 3),
            "speech_end": round(cursor + dur, 3),
            "end": round(cursor + dur + pause, 3),
            "duration": round(dur + pause, 3),
        }
        timeline.append(entry)
        cursor += dur + pause
        print(f"Scene {sc['id']:02d} ({sc['voice']}): {dur:.2f}s  [{entry['start']:.2f} -> {entry['end']:.2f}]", flush=True)

    total = round(cursor, 3)
    print(f"TOTAL VIDEO DURATION: {total:.2f}s", flush=True)
    (BASE / "timeline.json").write_text(
        json.dumps({"total_duration": total, "scenes": timeline}, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )


if __name__ == "__main__":
    asyncio.run(main())
