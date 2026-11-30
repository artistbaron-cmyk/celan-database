"""Build complete per-lesson word inventories from the approved scene transcripts.

Run from the project root: python3 learning_center/build_lesson_word_lists.py
"""

from __future__ import annotations

import csv
import re
import unicodedata
from collections import OrderedDict
from pathlib import Path
from urllib.parse import quote


ROOT = Path(__file__).resolve().parents[1]
LEARNING = ROOT / "learning_center"
OUTPUT = LEARNING / "LESSON_WORD_LISTS.md"

SCRIPTS = {
    1: LEARNING / "everyday_conversations_volume_01.md",
    2: LEARNING / "everyday_conversations_volume_02_celan_vernacular.md",
    3: LEARNING / "everyday_conversations_volume_03_celan_vernacular.md",
}

LESSONS: dict[str, list[tuple[int, int]]] = {
    "1A": [(1, 1)], "1B": [(1, 9)], "1C": [(1, 8)],
    "2A": [(1, 2)], "2B": [(1, 4)], "2C": [(1, 8), (1, 29)],
    "3A": [(1, 4)], "3B": [(2, 3), (1, 13)], "3C": [(2, 28)],
    "4A": [(2, 7)], "4B": [(1, 1)], "4C": [(1, 3), (1, 1)],
    "5A": [(2, 6), (3, 18)], "5B": [(2, 22)], "5C": [(3, 16)],
    "6A": [(2, 28)], "6B": [(2, 13)], "6C": [(2, 4)],
    "7A": [(1, 8), (1, 2)], "7B": [(3, 4)], "7C": [(3, 4)],
    "8A": [(3, 4)], "8B": [(3, 3)], "8C": [(3, 10), (3, 4)],
    "9A": [(3, 11)], "9B": [(3, 25), (3, 26)], "9C": [(3, 28), (3, 29)],
    "10A": [(1, 3), (1, 26)], "10B": [(1, 5), (2, 9)], "10C": [(2, 5)],
    "11A": [(2, 21)], "11B": [(1, 8)], "11C": [],
    "12A": [(1, 2), (2, 4), (3, 4)], "12B": [], "12C": [],
}

PLANNED = {
    "7C": "Planned comparison: **Morl + Thar → Morlathar**. [Morl](../audio/headwords/volume_001/HW-morl%20-%20Morl.mp3) and [Thar](../audio/headwords/volume_001/HW-thar%20-%20Thar.mp3) have word audio; **Morlathar** needs its own recorded comparison and final contextual explanation.",
    "10C": "This lists the existing market anchor. Add every form from the new national-voice recordings after their scripts are fixed.",
    "11A": "Planned target: **rath** = ‘if’ in a conditional clause ([word audio](../audio/headwords/volume_001/HW-rath%20-%20Rath.mp3)). This lists the existing route anchor; add every form from the new rath conversation after it is written.",
    "11B": "Planned target: **Lior** = relative link ‘who/which’ ([word audio](../audio/headwords/volume_008/HW-lior%20-%20Lior.mp3)); contrast **Liorin** = teacher/elder ([word audio](../audio/headwords/volume_002/HW-liorin%20-%20Liorin.mp3)). This lists the existing friend anchor; add every form from the new Lior conversation after it is written.",
    "11C": "The connected reading and its conversation have not been written. The word list cannot be completed until their Celan text exists.",
    "12A": "This is the complete vocabulary of the three source conversations. Once the exact review excerpts are selected, the displayed lesson list can be narrowed to the forms actually played.",
    "12B": "The new count-and-plan exchange has not been written. The word list cannot be completed until its Celan text exists.",
    "12C": "The capstone exchange and reading have not been written. The word list cannot be completed until their Celan text exists.",
}

# Short learner-facing glosses for meanings that are clear in these scenes.
# The whole-line English remains visible beside every gloss for context.
GLOSSES = {
    "i": "I; the current speaker",
    "ya": "You; the person addressed",
    "la": "One other person; he, she, or they",
    "ilin": "We, including the listener",
    "inko": "We two",
    "zhilva": "Hello",
    "deni": "This, near the speaker",
    "denya": "That, near the listener",
    "denla": "That farther away from both",
    "keldoraen": "Write / inscribe",
    "kelpral": "Writing slate or tablet",
    "shalaen": "See",
    "mu": "What; closes a content question here",
    "zhe": "Why",
    "lo": "Where",
    "sha": "How / how far in this question",
    "shan": "Pass / hand over",
    "njor": "Bridge",
    "nor": "At / in a time phrase here",
    "mekshara": "Road",
    "sora": "Right-hand side",
    "naku": "Left-hand side",
    "morlpral": "Floor",
    "eshpral": "Shelf",
    "krezvek": "Cooking pot",
    "krez": "Fire",
    "dar": "Wait",
    "belshara": "Must / have to",
    "aenor": "Moment",
    "thaelaen": "Dance",
    "em": "Um; a hesitation",
    "elan": "Good / well in this reply",
    "emilrav": "Hungry / hunger in context",
    "vilor": "Berries",
    "worlian": "Enough for the need at hand",
    "rethlian": "Maybe / perhaps",
    "drenkavvek": "Flask",
    "dren": "Water",
    "karmek": "Tool",
    "xarvek": "Chest / cupboard; the line shows which",
    "thalor": "Outside",
    "nevu": "Near",
    "arin": "Far",
    "thal": "From; in this distance question",
    "feldrenaen": "Drip",
    "zhaelpralaen": "Repair",
    "mbetu": "At least; includes the stated number",
    "senu": "No more than; includes the stated number",
    "ekor": "Each / every",
    "felin": "Little / few",
    "feleth": "Small / light in context",
    "maganeth": "Heavy in this scene",
    "korineth": "Handspan",
    "shar": "Stride",
    "lior": "Relative link: who / which",
    "liorin": "Teacher / elder",
    "liorinen": "Honored teacher",
    "lia'ser": "I see / understood",
    "lialor": "Certainly / of course",
    "lialor'ka": "Really?",
    "vael": "Invites or suggests an action; ‘let's’ here",
    "shen": "Count / measure in these scenes",
    "aenthael": "Song",
    "velbelxar": "Heavy coat",
    "kelrin": "Name",
}

TOKEN = re.compile(r"[A-Za-z]+(?:[-'][A-Za-z]+)*")
SCENE_START = re.compile(r"^## (\d+)\. ([^\n]+)", re.M)
ROW = re.compile(r"^\|\s*([^|]+)\|\s*`([^`]+)`\s*\|\s*([^|]+)\|", re.M)


def norm(value: str) -> str:
    return unicodedata.normalize("NFKC", value).replace("‘", "'").replace("’", "'").lower()


def rel_link(path: Path) -> str:
    return quote("../" + path.relative_to(ROOT).as_posix(), safe="/._-")


def parse_scenes(path: Path) -> dict[int, tuple[str, list[tuple[str, str, str]]]]:
    content = path.read_text()
    starts = list(SCENE_START.finditer(content))
    scenes = {}
    for i, match in enumerate(starts):
        end = starts[i + 1].start() if i + 1 < len(starts) else len(content)
        body = content[match.end():end]
        scenes[int(match.group(1))] = (match.group(2), ROW.findall(body))
    return scenes


def load_dictionary() -> tuple[dict[str, tuple[str, str]], dict[str, list[str]]]:
    entries = {}
    for row in csv.DictReader((ROOT / "dictionary/app_data/dictionary_entries.csv").open(newline="")):
        entries[norm(row["headword"])] = (row["headword"], row["pronunciation"])
    senses: dict[str, list[str]] = {}
    for row in csv.DictReader((ROOT / "dictionary/app_data/dictionary_senses.csv").open(newline="")):
        if row["visible"].lower() == "yes":
            senses.setdefault(norm(row["headword_id"]), []).append(row["meaning"].strip())
    return entries, senses


def load_word_audio() -> dict[str, Path]:
    result = {}
    for path in (ROOT / "audio/headwords").glob("volume_*/*.mp3"):
        if " - " in path.stem:
            result[norm(path.stem.split(" - ", 1)[1])] = path
    return result


def meaning(form: str, english: str, senses: dict[str, list[str]]) -> str:
    key = norm(form)
    if key in {"nara", "toren", "meva", "savi", "dalen", "varadan"}:
        return "Person's name"
    if key == "ra":
        return "Opens a question"
    if key == "va":
        return "Opens a direct command"
    if key == "ver":
        return "Not; negates the following action"
    if key == "ser":
        if re.search(r"\bwith\b", english, re.I):
            return "With (in this line); also friend or and elsewhere"
        if re.search(r"\band\b", english, re.I) and not re.search(r"\bfriend\b", english, re.I):
            return "And (in this line); also friend or with elsewhere"
        return "Friend (in this line); also with or and elsewhere"
    if key == "ka":
        return "No / without; see the English line for this use"
    if key == "an":
        return "At / in / on; marks a place"
    if key == "rinaen":
        return "Be; is / am / are in context"
    if key == "aen":
        return "Speak / tell in this conversation"
    if key == "kel":
        return "Say" if re.search(r"\bsay\b", english, re.I) else "Word"
    if key == "talaen":
        return "Take" if re.search(r"\btake\b", english, re.I) else "Give / offer"
    if key == "nor-ka":
        return "Now / at this moment" if re.search(r"\bnow\b", english, re.I) else "Passive marker or present-time expression; read in context"
    if key in GLOSSES:
        return GLOSSES[key]
    if key in senses:
        found = senses[key]
        return "; ".join(found[:3]) + ("; other dictionary senses" if len(found) > 3 else "")
    if key.endswith("-ian") and norm(key[:-4]) in senses:
        base = norm(key[:-4])
        return "My " + GLOSSES.get(base, senses[base][0].split(" /")[0]).lower()
    if key.endswith("-ya") and norm(key[:-3]) in senses:
        base = norm(key[:-3])
        return "Your " + GLOSSES.get(base, senses[base][0].split(" /")[0]).lower()
    if key.endswith("-ka"):
        owner = key[:-3]
        if owner in {"i", "ya", "ilin"}:
            return {"i": "My", "ya": "Your", "ilin": "Our (including listener)"}[owner] + "; possessor link before the thing"
        if owner in senses:
            return "Possessive/relational form of " + owner + "; read with the following noun"
    for prefix, label in (("nor-", "Future of "), ("tha-", "Past of ")):
        if key.startswith(prefix):
            base = key[len(prefix):]
            if base in senses:
                return label + base + " (“" + GLOSSES.get(base, senses[base][0]) + "”)"
            return label + base + "; read with the English line"
    if key.endswith("in") and key[:-2] in senses:
        base = key[:-2]
        return "Plural of " + base + " (“" + GLOSSES.get(base, senses[base][0]) + "”)"
    if key.endswith("n") and key[:-1] in senses:
        base = key[:-1]
        return "Plural of " + base + " (“" + GLOSSES.get(base, senses[base][0]) + "”)"
    if key.endswith("al") and key[:-2] in senses:
        return "Continuing action from " + key[:-2] + "; read with the English line"
    if key.endswith("ath") and key[:-3] in senses:
        return "Completed action from " + key[:-3] + "; read with the English line"
    return "Contextual form; see the faithful English line below"


def main() -> None:
    scenes = {vol: parse_scenes(path) for vol, path in SCRIPTS.items()}
    entries, senses = load_dictionary()
    word_audio = load_word_audio()
    lines = [
        "# Complete word lists by lesson",
        "",
        "These inventories contain **every distinct written Celan form** in each existing conversation assigned by the [12-week lesson map](12_WEEK_LESSON_ELEMENTS.md). Repeated forms are listed once per lesson. Capitalization at the start of a line does not make a separate word. The English column is a dictionary gloss or a transparent form breakdown; the final column gives a faithful whole-line translation so a learner can check the use in context. Some dictionary words have several meanings. The scene decides which is meant.",
        "",
        "A **word** link plays an approved headword recording. A **scene** link plays the recorded conversation when the exact written form lacks a standalone headword recording. These are pronunciation sources, not unverified phonetic guesses. New conversations have no complete word list until their Celan is written and approved.",
        "",
    ]
    unresolved = set()
    for lesson, refs in LESSONS.items():
        lines += [f"## {lesson}", ""]
        if not refs:
            lines += [PLANNED[lesson], ""]
            continue
        words: OrderedDict[str, tuple[str, str, int, int]] = OrderedDict()
        for vol, number in refs:
            if number not in scenes[vol]:
                raise ValueError(f"Missing scene V{vol} {number}")
            title, rows = scenes[vol][number]
            lines.append(f"- [V{vol} · {title}]({SCRIPTS[vol].name}#{number}-{re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')})")
            for _speaker, celan, english in rows:
                for form in TOKEN.findall(celan):
                    words.setdefault(norm(form), (form, english.strip().replace("**", ""), vol, number))
        lines += ["", "| Celan form | Meaning or form | Pronunciation source | English line where heard |", "| --- | --- | --- | --- |"]
        for key, (form, english, vol, number) in words.items():
            gloss = meaning(form, english, senses)
            if gloss.startswith("Contextual form"):
                unresolved.add(key)
            if key in entries:
                pron = entries[key][1]
                audio = word_audio.get(key)
                if audio:
                    pronunciation = f"{pron} · [word]({rel_link(audio)})"
                else:
                    scene_audio = next((ROOT / f"audio/conversations/volume_0{vol}").glob(f"scene_{number:02d}_*take_01.mp3"), None)
                    pronunciation = f"{pron} · [scene]({rel_link(scene_audio)})" if scene_audio else pron
            else:
                scene_audio = next((ROOT / f"audio/conversations/volume_0{vol}").glob(f"scene_{number:02d}_*take_01.mp3"), None)
                pronunciation = f"[scene]({rel_link(scene_audio)})" if scene_audio else "Scene recording needed"
            clean_gloss = gloss.replace("|", "/")
            clean_english = english.replace("|", "/")
            lines.append(f"| **{form}** | {clean_gloss} | {pronunciation} | “{clean_english}” |")
        lines.append("")
        if lesson in PLANNED:
            lines += [f"**Additional material:** {PLANNED[lesson]}", ""]
    OUTPUT.write_text("\n".join(lines))
    print(f"Wrote {OUTPUT.relative_to(ROOT)} with {len(LESSONS)} lesson sections")
    print("Forms needing a contextual gloss:", ", ".join(sorted(unresolved)) or "none")


if __name__ == "__main__":
    main()
