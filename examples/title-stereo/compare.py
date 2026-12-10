"""Compare two unedited exports of the six-second title and stereo fixture."""

import argparse
import array
import json
import math
import subprocess
import sys
from pathlib import Path

WIDTH, HEIGHT = 1280, 720
FRAMES = 144
RATE = 48000


def output(*args):
    return subprocess.check_output(args)


def decode(movie, *args):
    return output("ffmpeg", "-v", "error", "-nostdin", "-i", str(movie), *args, "pipe:1")


def active_range(pcm):
    first = next((i for i, n in enumerate(pcm) if n != 0), None)
    last_from_end = next((i for i, n in enumerate(reversed(pcm)) if n != 0), None)
    last = len(pcm) - 1 - last_from_end if last_from_end is not None else None
    return [first, last]


def inspect(movie):
    streams = json.loads(output("ffprobe", "-v", "error", "-show_streams", "-of", "json", str(movie)))["streams"]
    video, = (s for s in streams if s["codec_type"] == "video")
    audio, = (s for s in streams if s["codec_type"] == "audio")
    if (video["width"], video["height"], video["avg_frame_rate"]) != (WIDTH, HEIGHT, "24/1"):
        raise ValueError(f"{movie}: export at 1280x720, 24 fps")
    if audio["codec_name"] not in ("pcm_s24le", "pcm_s24be") or (int(audio["sample_rate"]), audio["channels"]) != (RATE, 2):
        raise ValueError(f"{movie}: select 48 kHz, 24-bit stereo linear PCM")
    frames = decode(movie, "-map", "0:v:0", "-vf", "scale=160:90", "-fps_mode", "passthrough", "-pix_fmt", "gray", "-f", "rawvideo")
    thumb = 160 * 90
    if len(frames) != FRAMES * thumb:
        raise ValueError(f"{movie}: expected {FRAMES} decoded video frames, got {len(frames) / thumb:g}")
    visible = [i for i in range(FRAMES) if max(frames[i*thumb:(i+1)*thumb]) > 100]
    frame = decode(movie, "-map", "0:v:0", "-vf", "select=eq(n\\,48)", "-frames:v", "1", "-pix_fmt", "gray", "-f", "rawvideo")
    if len(frame) != WIDTH * HEIGHT:
        raise ValueError(f"{movie}: failed to decode frame 48")
    xs, ys = [], []
    for index, level in enumerate(frame):
        if level >= 128:
            ys.append(index // WIDTH)
            xs.append(index % WIDTH)
    bounds = None
    if xs:
        bounds = (min(xs), min(ys), max(xs) + 1 - min(xs), max(ys) + 1 - min(ys))
    pcm = array.array("i")
    pcm.frombytes(decode(movie, "-map", "0:a:0", "-c:a", "pcm_s32le", "-f", "s32le"))
    if sys.byteorder != "little":
        pcm.byteswap()
    if len(pcm) != 6 * RATE * 2:
        raise ValueError(f"{movie}: expected {6 * RATE} PCM samples per channel, got {len(pcm) // 2}")
    return {
        "frame_count": len(frames) // thumb,
        "samples_per_channel": len(pcm) // 2,
        "left_first_and_last_nonzero_sample": active_range(pcm[0::2]),
        "right_first_and_last_nonzero_sample": active_range(pcm[1::2]),
        "first_title_frame": visible[0] if visible else None,
        "last_title_frame_inclusive": visible[-1] if visible else None,
        "visible_frames_match_24_through_95": visible == list(range(24, 96)),
        "frame_48_white_bounds_xywh": bounds,
    }, pcm


def compare_audio(reference, converted):
    changed = 0
    first = None
    squares = 0
    for i, (a, b) in enumerate(zip(reference, converted)):
        delta = (a - b) >> 8
        if delta:
            if first is None:
                first = i
            changed += 1
            squares += delta * delta
    rms = math.sqrt(squares / len(reference))
    return {"different_samples": changed, "first_different_sample": first, "residual_rms_dbfs": round(20 * math.log10(rms / 8388608), 3) if rms else None}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference", type=Path)
    parser.add_argument("converted", type=Path)
    args = parser.parse_args()
    ref, a = inspect(args.reference.resolve())
    test, b = inspect(args.converted.resolve())
    results = {"reference": ref, "converted": test}
    for channel, label in enumerate(("left", "right")):
        results[label] = compare_audio(a[channel::2], b[channel::2])
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
