import asyncio
import json
import subprocess
from pathlib import Path
import edge_tts
import imageio_ffmpeg

BASE = Path(r"c:\Users\pv34nju\Documents\Ruben\avenir-cryptographie\video")
AUDIO_DIR = BASE / "audio_clips"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

# Microsoft HD Multilingual Neural French voices — remarkably human, warm, expressive!
VOICE_F = "fr-FR-VivienneMultilingualNeural"
VOICE_M = "fr-FR-RemyMultilingualNeural"

SCENES = [
    {
        "id": 1,
        "speaker": "F",
        "voice": VOICE_F,
        "rate": "+2%",
        "kicker": "AUJOURD'HUI · CERTIFICATS X.509",
        "title": "RSA & ECC protègent tout Internet",
        "subtitle": "Aujourd’hui, chaque cadenas HTTPS et chaque certificat numérique repose sur des maths comme RSA et ECC.",
        "spoken": "Aujourd'hui, chaque cadenas HTTPS et chaque certificat numérique repose sur des maths comme RSA et ECC.",
    },
    {
        "id": 2,
        "speaker": "M",
        "voice": VOICE_M,
        "rate": "+3%",
        "kicker": "MENACE QUANTIQUE · SHOR & GROVER",
        "title": "Shor casse RSA/ECC · Grover → AES-256",
        "subtitle": "L’algorithme de Shor cassera nos certificats classiques, tandis que Grover impose de passer à AES-256.",
        "spoken": "Mais l'ordinateur quantique arrive. L'algorithme de Shor cassera nos certificats classiques, tandis que Grover impose de passer à AES-256.",
    },
    {
        "id": 3,
        "speaker": "F",
        "voice": VOICE_F,
        "rate": "+2%",
        "kicker": "RISQUE IMMÉDIAT · HNDL",
        "title": "COLLECTER MAINTENANT · DÉCHIFFRER DEMAIN",
        "subtitle": "Le danger existe déjà : des attaquants collectent nos données chiffrées aujourd’hui pour les déchiffrer au Jour Q.",
        "spoken": "Et le danger existe déjà : des attaquants collectent nos données chiffrées aujourd'hui, pour les déchiffrer demain, au Jour Q.",
    },
    {
        "id": 4,
        "speaker": "M",
        "voice": VOICE_M,
        "rate": "+3%",
        "kicker": "LA SOLUTION · PQC",
        "title": "Cryptographie Post-Quantique",
        "subtitle": "La PQC : de nouveaux algorithmes mathématiques qui tournent sur nos ordinateurs classiques actuels.",
        "spoken": "La solution ? La cryptographie post-quantique ! Des algorithmes mathématiques qui tournent sur nos ordinateurs classiques actuels.",
    },
    {
        "id": 5,
        "speaker": "F",
        "voice": VOICE_F,
        "rate": "+2%",
        "kicker": "STANDARDS OFFICIELS · NIST 2024–2026",
        "title": "ML-KEM · ML-DSA · SLH-DSA · HQC",
        "subtitle": "Le NIST a validé ML-KEM pour les clés, ML-DSA et SLH-DSA pour les certificats, plus HQC en secours.",
        "spoken": "Le NIST a déjà validé les standards officiels : ML-KEM pour les clés, ML-DSA et SLH-DSA pour signer les certificats, plus HQC en secours.",
    },
    {
        "id": 6,
        "speaker": "M",
        "voice": VOICE_M,
        "rate": "+3%",
        "kicker": "TRANSITION · ANSSI & BSI",
        "title": "Les certificats deviennent hybrides",
        "subtitle": "L’ANSSI et le BSI recommandent le mode hybride : algorithme classique et post-quantique réunis.",
        "spoken": "Pour migrer sans rien casser, l'ANSSI et le BSI recommandent les certificats hybrides : du classique et du post-quantique réunis.",
    },
    {
        "id": 7,
        "speaker": "F",
        "voice": VOICE_F,
        "rate": "+2%",
        "kicker": "FEUILLE DE ROUTE · NIST IR 8547",
        "title": "Crypto-Agilité · 2030 → 2035",
        "subtitle": "La clé : crypto-agilité et automatisation ACME. Dépréciation en 2030, interdiction en 2035.",
        "spoken": "La clé, c'est la crypto-agilité et l'automatisation ACME. Objectif officiel : dépréciation en 2030, interdiction en 2035.",
    },
    {
        "id": 8,
        "speaker": "M",
        "voice": VOICE_M,
        "rate": "+0%",
        "kicker": "CPNV · MODULE A-32 · TP02",
        "title": "L’avenir se prépare maintenant",
        "subtitle": "L’avenir de la cryptographie se prépare dès maintenant. Une présentation d’Arthur et Ruben.",
        "spoken": "L'avenir de la cryptographie se prépare dès maintenant. Une présentation d'Arthur et Ruben.",
    },
]


def get_audio_duration(path: Path) -> float:
    cmd = [FFMPEG, "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", "48000", "pipe:1"]
    out = subprocess.check_output(cmd)
    return len(out) / (4 * 48000)


async def synth_with_retry(text: str, voice: str, rate: str, out_mp3: Path, retries: int = 4):
    last_err = None
    for attempt in range(1, retries + 1):
        try:
            comm = edge_tts.Communicate(text, voice=voice, rate=rate)
            await asyncio.wait_for(comm.save(str(out_mp3)), timeout=20)
            if out_mp3.exists() and out_mp3.stat().st_size > 1000:
                return
        except Exception as e:
            last_err = e
            print(f"  Retry {attempt}/{retries} for {voice}: {type(e).__name__}", flush=True)
            await asyncio.sleep(1.0)
    raise RuntimeError(f"Failed TTS for {voice}: {last_err}")


async def main():
    timeline = []
    cursor = 0.65

    for sc in SCENES:
        mp3_path = AUDIO_DIR / f"scene_{sc['id']:02d}_neural.mp3"
        wav_path = AUDIO_DIR / f"scene_{sc['id']:02d}.wav"

        await synth_with_retry(sc["spoken"], sc["voice"], sc["rate"], mp3_path)

        # Gentle broadcast polish (keep the natural warmth of Vivienne & Remy!)
        subprocess.check_call(
            [
                FFMPEG, "-y", "-v", "error",
                "-i", str(mp3_path),
                "-af", (
                    "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-48dB,"
                    "areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-48dB,areverse,"
                    "highpass=f=75,acompressor=threshold=-18dB:ratio=2.0:attack=12:release=120,"
                    "loudnorm=I=-16:TP=-1.5:LRA=8"
                ),
                "-ar", "48000", "-ac", "2",
                str(wav_path),
            ]
        )

        dur = get_audio_duration(wav_path)
        pause = 0.45 if sc["id"] < len(SCENES) else 1.80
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
