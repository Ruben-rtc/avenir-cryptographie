import json
import math
import subprocess
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright
import imageio_ffmpeg

BASE = Path(r"c:\Users\pv34nju\Documents\Ruben\avenir-cryptographie\video")
PUBLIC_ASSETS = Path(r"c:\Users\pv34nju\Documents\Ruben\avenir-cryptographie\public\assets")
ENGINE_HTML = BASE / "cinema_engine.html"
TIMELINE_PATH = BASE / "timeline.json"
ENVELOPE_PATH = BASE / "voice_envelope.json"
MASTER_WAV = BASE / "master_audio.wav"
CHUNKS_DIR = BASE / "cinema_chunks"
OUT_MP4 = BASE / "resume-cryptographie-1min.mp4"
PUBLIC_MP4 = PUBLIC_ASSETS / "resume-cryptographie-1min.mp4"

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FPS = 30
WORKERS = 4


def render_chunk(args):
    chunk_idx, f_start, f_end, timeline_dict, env_list = args
    chunk_mp4 = CHUNKS_DIR / f"chunk_{chunk_idx:02d}.mp4"
    done_flag = CHUNKS_DIR / f"chunk_{chunk_idx:02d}.done"
    if done_flag.exists() and chunk_mp4.exists() and chunk_mp4.stat().st_size > 100_000:
        print(f"[Worker {chunk_idx}] Reusing already-rendered {chunk_mp4.name}", flush=True)
        return str(chunk_mp4)

    cmd = [
        FFMPEG, "-y", "-v", "error",
        "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(FPS),
        "-i", "pipe:0",
        "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p",
        str(chunk_mp4),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(
                channel="chrome",
                args=["--enable-gpu", "--disable-dev-shm-usage", "--font-render-hinting=none"],
            )
        except Exception:
            browser = p.chromium.launch(channel="msedge")

        page = browser.new_page(viewport={"width": 1920, "height": 1080})
        page.goto(ENGINE_HTML.as_uri(), wait_until="networkidle")
        page.evaluate("tl => window.setTimeline(tl)", timeline_dict)

        for f in range(f_start, f_end):
            t = f / FPS
            env_idx = min(len(env_list) - 1, f) if env_list else 0
            vl = env_list[env_idx] if env_list else 0.0
            page.evaluate("([t, v]) => window.seekTo(t, v)", [t, vl])
            jpg = page.screenshot(type="jpeg", quality=94, timeout=90000, animations="disabled")
            proc.stdin.write(jpg)
            if (f - f_start) % 120 == 0:
                print(f"[Worker {chunk_idx}] Frame {f}/{f_end}", flush=True)

        browser.close()

    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"Chunk {chunk_idx} ffmpeg failed ({ret})")
    done_flag.write_text("ok", encoding="utf-8")
    return str(chunk_mp4)


def main():
    t0 = time.time()
    CHUNKS_DIR.mkdir(parents=True, exist_ok=True)
    timeline_dict = json.loads(TIMELINE_PATH.read_text(encoding="utf-8"))
    env_list = json.loads(ENVELOPE_PATH.read_text(encoding="utf-8"))
    total = float(timeline_dict["total_duration"])
    total_frames = int(math.ceil(total * FPS))

    # Split frames cleanly across 4 parallel Chromium GPU workers
    per = math.ceil(total_frames / WORKERS)
    jobs = []
    for i in range(WORKERS):
        s = i * per
        e = min(total_frames, (i + 1) * per)
        if s < e:
            jobs.append((i, s, e, timeline_dict, env_list))

    print(f"Starting 1080p 30fps Chromium Cinema Render ({total_frames} frames, {len(jobs)} workers)...", flush=True)
    with ProcessPoolExecutor(max_workers=len(jobs)) as pool:
        chunk_paths = list(pool.map(render_chunk, jobs))

    # Concatenate video chunks + mux cinema master audio cleanly
    concat_file = CHUNKS_DIR / "concat.txt"
    concat_file.write_text(
        "\n".join(f"file '{Path(p).as_posix()}'" for p in chunk_paths),
        encoding="utf-8",
    )

    subprocess.check_call(
        [
            FFMPEG, "-y", "-v", "warning",
            "-f", "concat", "-safe", "0", "-i", str(concat_file),
            "-i", str(MASTER_WAV),
            "-c:v", "copy",
            "-c:a", "aac", "-b:a", "224k",
            "-movflags", "+faststart",
            "-shortest",
            str(OUT_MP4),
        ]
    )

    PUBLIC_MP4.write_bytes(OUT_MP4.read_bytes())
    elapsed = time.time() - t0
    print(f"CINEMA VIDEO READY in {elapsed:.1f}s: {OUT_MP4} ({OUT_MP4.stat().st_size / (1024*1024):.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
