import audioop
import hashlib
import json
import re
import subprocess
import wave
from pathlib import Path


ROOT = Path(__file__).resolve().parent
DECODER = ROOT.parent / "pacing" / "decode"
RATE = 44100
WINDOW = RATE // 100


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def duration(path):
    info = subprocess.check_output(["afinfo", str(path)], text=True)
    assert "44100 Hz" in info and "1 ch" in info, path
    return float(re.search(r"estimated duration: ([\d.]+)", info)[1])


def measured_speech(take, path):
    take["sha256"] = digest(path)
    take["duration"] = duration(path)
    pcm = subprocess.check_output([str(DECODER), str(path)])
    assert abs(len(pcm) / (RATE * 2) - take["duration"]) < 0.15, path
    if "preview_end" in take:
        pcm = pcm[:round(RATE * take["preview_end"]) * 2]
    levels = [
        audioop.rms(pcm[i:i + WINDOW * 2], 2)
        for i in range(0, len(pcm), WINDOW * 2)
    ]
    active = [i for i, level in enumerate(levels) if level > max(45, max(levels) * .009)]
    assert active, path
    start = max(0, active[0] - 6)
    end = min(len(levels), active[-1] + 10)
    take["speech_span"] = (active[-1] - active[0] + 1) / 100
    if len(take["text"].split()) <= 2 and take["speech_span"] > 1.8:
        print("Review short delivery", path.name, take["text"], take["speech_span"])
    return pcm[start * WINDOW * 2:end * WINDOW * 2], active[0] - start, end - active[-1] - 1


def pause_length(previous, current):
    if previous["id"].split("-")[1] != current["id"].split("-")[1]:
        return 38
    if any(t["role"] == "narrator" and t["text"].startswith("tha-aen ") for t in (previous, current)):
        return 17
    return 25 if previous["role"] == current["role"] else 21


def mix_track(folder, stem, takes):
    mixed = bytearray()
    timestamps = {}
    previous = None
    for take in takes:
        path = folder / take.get("file", "clips/" + take["id"] + ".mp3")
        pcm, lead, tail = measured_speech(take, path)
        if previous:
            silence = max(0, pause_length(previous, take) - previous_tail - lead)
            mixed.extend(bytes(WINDOW * 2 * silence))
        timestamps[take["id"]] = round(len(mixed) / (RATE * 2), 4)
        mixed.extend(pcm)
        previous, previous_tail = take, tail
    wave_file = folder / (stem + ".wav")
    output = folder / (stem + ".m4a")
    with wave.open(str(wave_file), "wb") as stream:
        stream.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        stream.writeframes(mixed)
    subprocess.run(
        ["afconvert", "-f", "m4af", "-d", "aac", "-b", "128000", str(wave_file), str(output)],
        check=True,
    )
    seconds = duration(output)
    assert abs(seconds - len(mixed) / (RATE * 2)) < .03
    starts = list(timestamps.values())
    assert starts[0] == 0 and starts == sorted(set(starts)) and starts[-1] < seconds
    return {"file": output.name, "duration": seconds, "sha256": digest(output), "timestamps": timestamps}


def mix_chapter(chapter, revised_celan=False):
    folder = ROOT / f"chapter-{chapter:02}"
    manifest = folder / ("review-revised.json" if revised_celan else "review.json")
    data = json.loads(manifest.read_text())
    takes = data["takes"]
    generated = [t["generation_id"] for t in takes if "generation_id" in t]
    assert len(takes) == len({t["id"] for t in takes})
    assert len(generated) == len(set(generated))
    tracks = data.setdefault("tracks", {})
    languages = ("celan",) if revised_celan else ("celan", "english")
    for language in languages:
        selected = [take for take in takes if take["id"].startswith(language + "-")]
        stem = language + ("-revised" if revised_celan else "")
        tracks[language] = mix_track(folder, stem, selected)
        print(f"{folder.name} {language}: {len(selected)} cues in {tracks[language]['duration']:.2f}s")
    assert len(takes) == len({t["sha256"] for t in takes})
    data["active"] = False
    manifest.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("chapters", type=int, nargs="+")
    parser.add_argument("--revised-celan", action="store_true")
    args = parser.parse_args()
    for chapter_number in args.chapters:
        mix_chapter(chapter_number, args.revised_celan)
