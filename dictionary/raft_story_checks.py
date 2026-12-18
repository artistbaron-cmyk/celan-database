"""Check the revised story, its archived source and its training records."""

import csv
import json
import re
from pathlib import Path


APP = Path(__file__).resolve().parent
DATA = APP / "app_data"
DOCS = APP.parent / "docs"
TRAINING = DOCS / "raft-story-training"
CHARACTERS = {"Savi", "Meva", "Nara", "Toren", "Dalen"}
TOKEN = re.compile(r"[a-zA-Z]+(?:[-'][a-zA-Z]+)*")

EXPECTED_EDITS = {
    "1.1": ("tha-rinaen", "nevu thal awekshara", "xarvekin", "tha-kes Savi lormek"),
    "1.2": ("ra tha-dor Ya",),
    "1.4": ("tha-shalaen Lako",),
    "1.5": ("mahrwek", "varal Ilin"),
    "1.6": ("va dar Ya, Dalen", "ra tha-vekaen Ya jelkor"),
    "1.7": ("ver tha-kavelzhiraen I",),
    "1.8": ("vael anvekaen Ilin", "tha-anvekaen peth serin", "tha-var mahrpral an mahr"),
    "2.1": ("varan I an terlin",),
    "2.2": ("nor-kesbrenaen Imen",),
    "2.4": ("ver fahaen zor",),
    "2.6": ("sernor tha-bren Meva", "ra tha-pelvokaen kavvek"),
    "2.8": ("tha-dor Lako", "vael min Ilin"),
    "3.1": ("nor kilvthal", "dreneshin maganeth"),
    "3.2": ("xarvekin an xarmorl nevu thal morldren",),
    "3.4": ("I-ka xaresh",),
    "3.5": ("rinaen xaresh feneth",),
    "3.7": ("felin zornelar an drenvorin",),
    "3.8": ("sernor tha-shalaen Lalin", "del neshin maganeth"),
    "4.1": ("tha-vekaen Lalin xarvekin an terlin",),
    "4.4": ("tha-olankrezaen Dalen", "tha-dor Dalen emil an drenvorin"),
    "4.5": ("rinaen jelkor vaareth",),
    "4.7": ("Lun ser nyelzhir an drenshal",),
    "4.8": ("tha-rinaen ohm vaareth ser Lalin",),
    "5.1": ("tha-kes Toren normek", "nor-rinaen kilvlum nor aenor"),
    "5.2": ("tha-vekaen peth serin xarvekin",),
    "5.3": ("tha-kaxaraen Toren shalkor", "sernor tha-lorvekaen Savi", "shan mahr"),
    "5.4": ("an theren-ka vorkor",),
    "5.5": ("ser hav", "shara deni"),
    "5.6": ("vael vaar an Yako-ka shara",),
    "5.7": ("nor-shalaen Inko Yalin", "nor shalkinn"),
}


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def csv_rows(filename):
    with (DATA / filename).open(encoding="utf-8", newline="") as source:
        yield from csv.DictReader(source)


def dictionary_forms():
    word_types = {}
    for row in csv_rows("dictionary_senses.csv"):
        if row["visible"] == "Yes":
            word_types.setdefault(row["headword_id"], set()).add(row["word_type"])
    for row in csv_rows("dictionary_entries.csv"):
        types = word_types.get(row["id"])
        if types:
            metadata = json.loads(row["metadata_json"] or "null") or {}
            for variant in metadata.get("variants", []):
                word_types.setdefault(variant["form"].lower(), types)
    return word_types


def supported_token(token, word_types):
    if token in CHARACTERS or token.lower() == "ah":
        return True
    key = token.lower()
    if key in word_types:
        return True
    if key.endswith("-ka"):
        return key[:-3] in word_types
    if key.startswith(("tha-", "nor-")):
        return "Verb" in word_types.get(key[4:], ())
    if key.endswith("al") and "Verb" in word_types.get(key[:-2], ()):
        return True
    return key.endswith("in") and "Noun" in word_types.get(key[:-2], ())


def main():
    submitted = read_json(TRAINING / "submitted.json")
    script = (DATA / "raft_story.js").read_text(encoding="utf-8").strip()
    assert script.startswith("const raftStory = ") and script.endswith(";")
    revised = json.loads(script[len("const raftStory = "):-1])
    rows = [json.loads(line) for line in (TRAINING / "revisions.jsonl").read_text(encoding="utf-8").splitlines()]
    review = (DOCS / "raft-story-review.md").read_text(encoding="utf-8")
    review_rows = {
        key: (gloss, note)
        for key, gloss, note in re.findall(r"^\| (\d+\.\d+) \| (.+?) \| (.+?) \|$", review, re.M)
    }
    word_types = dictionary_forms()

    assert len(submitted) == len(revised) == 5
    assert all(len(chapter["lines"]) == 8 for chapter in submitted + revised)
    assert len(rows) == 45 and len(review_rows) == 40
    expected_order = []
    for chapter in range(1, 6):
        expected_order += [f"{chapter}.intro"] + [f"{chapter}.{j}" for j in range(1, 9)]
    assert [row["id"] for row in rows] == expected_order

    passages = {}
    for row in rows:
        chapter = row["chapter"]
        key = row["id"]
        assert key.startswith(f"{chapter}.") and row["topics"] and row["revision_note"]
        before, after = submitted[chapter - 1], revised[chapter - 1]
        if row["kind"] == "chapter_intro":
            assert key == f"{chapter}.intro"
            for field in ("title", "intro"):
                assert row["submitted"][field] == before[field]
                assert row["revised"][field] == after[field] and after[field].strip()
            continue

        assert row["kind"] == "passage"
        index = int(key.split(".")[1]) - 1
        assert [row["submitted"]["celan"], row["submitted"]["english"]] == before["lines"][index]
        celan, english = after["lines"][index]
        assert row["revised"] == {"celan": celan, "english": english}
        assert celan.strip() and english.strip()
        assert (row["back_translation"], row["review_note"]) == review_rows[key]
        unknown = {word for word in TOKEN.findall(celan) if not supported_token(word, word_types)}
        assert not unknown, f"{key} has unmatched vocabulary: {sorted(unknown)}"
        for fragment in EXPECTED_EDITS.get(key, ()):
            assert fragment in celan, f"{key} missing reviewed edit {fragment!r}"
        passages[key] = (celan, english)

    assert re.search(r"\b(?:llin|breth|felath|Dalen-ra)\b", " ".join(celan for celan, _ in passages.values())) is None
    assert "uncovered the lamp" in passages["5.3"][1]
    assert "village gate" in passages["5.4"][1]
    assert "a constellation" in passages["4.7"][1]
    print("PASS: 40 bilingual passages, 5 introductions, training alignment, vocabulary and selected editorial checks.")


if __name__ == "__main__":
    main()
