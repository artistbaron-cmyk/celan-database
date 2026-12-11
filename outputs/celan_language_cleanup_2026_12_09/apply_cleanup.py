"""Apply the creator's retirement of the former named dialect framework."""
import csv
import hashlib
import io
import json
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
ARCHIVE = ROOT / 'dictionary/source_history/language_framework_before_2026_12_09'
PATTERN = re.compile(r'\b(?:Arvan|Trerran|Trerra)\b', re.I)
changes = []

def save(relative, text):
    path = ROOT / relative
    before = path.read_text()
    if before == text:
        return
    archive = ARCHIVE / relative
    archive.parent.mkdir(parents=True, exist_ok=True)
    if not archive.exists():
        shutil.copy2(path, archive)
    path.write_text(text)
    changes.append({'file': relative, 'before_sha256': hashlib.sha256(before.encode()).hexdigest(), 'after_sha256': hashlib.sha256(text.encode()).hexdigest()})

def edit_csv(name, transform):
    path = ROOT / name
    with path.open(newline='') as f:
        reader = csv.DictReader(f)
        columns = reader.fieldnames
        rows = list(reader)
    for row in rows:
        transform(row)
    buf = io.StringIO(newline='')
    writer = csv.DictWriter(buf, fieldnames=columns, lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
    save(name, buf.getvalue())

def entries(row):
    if row['id'] == 'thar':
        override = json.loads(row['override_json'])
        override['usageNote'] = 'Thaar is an accepted alternate spelling of Thar (heart / emotional core).'
        row['override_json'] = json.dumps(override, ensure_ascii=False, separators=(',', ':'))
    if row['id'] == 'vrak':
        meta = json.loads(row['metadata_json'])
        meta.update(origins=[], nationalUses=[], derivations=['Unsegmented Celan primitive.'])
        row['metadata_json'] = json.dumps(meta, ensure_ascii=False, separators=(',', ':'))

def senses(row):
    if row['sense_id'] == 'vrak-s1':
        row['meaning'] = 'Gone / Missing / Depleted / Dry'
        row['usage_note'] = 'Describes something gone, missing, or depleted. Dry is a contextual extension.'

def examples(row):
    if PATTERN.search(row['example_type']):
        row['example_type'] = 'Celan phrase'
    if PATTERN.search(row['source_section']):
        row['source_section'] = 'Language Use Across the Nations of Ohnosha > Common Phrases'
    if row['sense_id'] == 'vrak-s1':
        row['sense_meaning'] = 'Gone / Missing / Depleted / Dry'

edit_csv('dictionary/app_data/dictionary_entries.csv', entries)
edit_csv('dictionary/app_data/dictionary_senses.csv', senses)
edit_csv('dictionary/app_data/dictionary_examples.csv', examples)
relative = 'dictionary/app_data/dictionary_families.json'
save(relative, (ROOT / relative).read_text().replace('Trerran desert dialect word; unsegmented primitive.', 'Unsegmented Celan primitive.'))

relative = 'knowledgebase/11_editorial_canon_policy.md'
text = (ROOT / relative).read_text()
start = text.index('## Arvan and Trerran — Regional Dialects of Celan')
end = text.index('\nWhen a conflict exists', start)
text = text[:start] + '''## One Shared Language — National Expression Within Celan

Status: Approved by the creator, 2026-12-09. Supersedes the 2026-10-30 regional-dialect decision.

Celan is the shared language of Ohnosha. The former named dialect framework is retired entirely from current lore, language descriptions, teaching materials, and exports. Do not revive it as separate languages, regional dialects, historical lore, or replacement named varieties. National pronunciation choices, rhythm, imagery, expressions, and usage may be described directly within Celan where established; this does not create separate linguistic identities or new pronunciation rules.

Existing vocabulary, spellings, and meanings remain. Thaar is an accepted alternate spelling of Thar; Vrak is an unsegmented Celan primitive meaning gone, missing, depleted, or contextually dry. Neither requires a dialect label. Former dialect-origin and familiarity classifications are removed from current presentation. Retell the relevant national material in terms of Celan and each nation's established cultural practices.

Pre-change wording is preserved only as project source history in `dictionary/source_history/language_framework_before_2026_12_09/` and original source witnesses. It is superseded evidence, not an in-world language history or a source for new lore. NotebookLM and other current-canon exports must exclude that archival framework.
''' + text[end:]
text = text.replace('Vrak is an unsegmented Trerran dialect primitive.', 'Vrak is an unsegmented Celan primitive.')
save(relative, text)

relative = 'docs/celan_language_design_lineage.md'
text = (ROOT / relative).read_text()
start = text.index('## 4.4 Arvan and Trerran')
end = text.index('\n---', start)
text = text[:start] + '''## 4.4 One Shared Language, National Expression

Celan is the shared language of Ohnosha. Its nations express their cultures through established choices of imagery, rhythm, register, pronunciation, and vocabulary. Describe those choices directly as uses of Celan, without dividing the nations into named dialect groups.

The creator retired the former named dialect framework on 2026-12-09. That framework does not belong in current lore or language teaching. Existing accepted words and alternate spellings remain Celan; their old dialect classifications do not. Specific national sound patterns require evidence and are not established by cultural descriptions alone.
''' + text[end:]
text = text.replace('Which repeatable pronunciation and lexical differences distinguish Arvan and Trerran Celan in recorded speech?', 'Which repeatable national pronunciation and usage choices are supported by recorded Celan speech?')
save(relative, text)

relative = 'OHNOSHA_COMPREHENSIVE_WORLD_OVERVIEW.md'
text = (ROOT / relative).read_text()
replacements = {
    'The nation speaks the Trerran dialect of Celan in daily and traditional contexts and may adopt more widely familiar Celan phrasing, sometimes reluctantly, for external trade and diplomacy.': 'The nation uses Celan in daily life, oral tradition, trade, and diplomacy. Its storytelling and practical expressions draw on survival, mobility, ancestral knowledge, and reverence for water.',
    'Celan is used officially, while its Trerran regional dialect remains common in everyday life and reflects older regional ties.': 'Celan serves official and everyday life; Jasaran expression draws on sacred water, inherited cycles, and careful stewardship.',
    'Valkeldor uses Celan widely and preserves its Arvan regional dialect in ritual and warrior oaths.': 'Valkeldor uses Celan in everyday life, ritual, and warrior oaths.',
    'Nivveilian culture uses the Arvan dialect of Celan natively and more widely familiar Celan phrasing for broader contact.': 'Nivveilian culture uses Celan in everyday life, ritual, and contact with other nations.'
}
for before, after in replacements.items():
    assert before in text
    text = text.replace(before, after)
save(relative, text)

# These current knowledgebase summaries are editorial retellings. Their earlier
# exact source wording remains in the archived pre-change files and source CSVs.
relative = 'knowledgebase/05_culture_and_context.md'
text = (ROOT / relative).read_text()
start = text.index('### CC-V3-0006:')
end = text.index('### CC-V3-0018:', start)
items = [
    ('0006', 'Language Use Overview', 'Celan is the shared language across Ohnosha, used in everyday life, communication, trade, and diplomacy. Nations retain their established cultural voices within Celan.'),
    ('0007', 'Verdalris', 'Verdalris uses Celan with nature and balance metaphors.'),
    ('0008', 'Mechuma', 'Mechuma uses Celan for everyday life, trade, and engineering, valuing practical and precise expression.'),
    ('0009', 'Pelagae', 'Pelagaean Celan expression is fluid and poetic, reflecting oceanic life.'),
    ('0010', 'Nivveil', 'Nivveil uses Celan in everyday life, rituals, and communication with other nations.'),
    ('0011', 'Valkeldor', 'Valkeldor uses Celan in practical life, rituals, and warrior oaths.'),
    ('0012', 'Zarithan', 'Zarithan uses Celan in everyday life, oral traditions, survival, and trade.'),
    ('0013', 'Jasara', 'Jasara uses Celan in everyday life, official matters, and broader communication.'),
    ('0014', 'Marakor', 'Marakor uses Celan in everyday life and communication with other nations.'),
    ('0015', 'National Expression Within Celan', 'The nations share Celan. Their cultural voices may emphasize different imagery, rhythms, registers, and expressive preferences; these do not establish named dialects, separate grammars, or automatic pronunciation rules.'),
    ('0016', 'Celan in Northern National Traditions', 'Nivveil and Valkeldor use Celan in their distinct traditions. Describe each nation through its established practices, including Nivveilian ritual life and Valkeldorian warrior oaths, rather than a shared named dialect.'),
    ('0017', 'Celan in Desert National Traditions', 'Zarithan and Jasara use Celan in their distinct traditions. Zarithan expression draws on survival and oral storytelling; Jasaran expression draws on water stewardship and inherited cycles. These cultural descriptions do not create a separate named dialect.')
]
replacement = ''
for ident, title, wording in items:
    replacement += f'''### CC-V3-{ident}: {title}

- Source volume: Volume 3: Culture, Context, and Advanced Expression
- Current section: Language Use Across the Nations of Ohnosha > {title}
- Culture or context: National expression within Celan
- Canon status: Canon
- Current wording: {wording}
- Review status: Approved
- Review reason:
- Notes: Creator-approved editorial retelling, 2026-12-09. Supersedes the former language classification; exact earlier wording remains in the pre-change source-history archive.

'''
text = text[:start] + replacement + text[end:]
assert not PATTERN.search(text)
save(relative, text)

relative = 'knowledgebase/06_phrases_and_examples.md'
text = (ROOT / relative).read_text()
text = text.replace('Arvan dialect phrase', 'Celan phrase').replace('Trerran dialect phrase', 'Celan phrase')
text = text.replace('- Source section: Language Use Across the Nations of Ohnosha > Arvan Common Phrases', '- Current section: Language Use Across the Nations of Ohnosha > Common Phrases')
text = text.replace('- Source section: Language Use Across the Nations of Ohnosha > Trerran Common Phrases', '- Current section: Language Use Across the Nations of Ohnosha > Common Phrases')
save(relative, text)

relative = 'knowledgebase/07_potential_tensions.md'
text = (ROOT / relative).read_text()
text = text.replace('Language Familiarity / Arvan / Trerran', 'National expression within Celan')
text = text.replace('- Original wording: Arvan / Trerran regional language use', '- Current wording: Shared Celan and national expression')
text = text.replace('Resolved: Arvan and Trerran are regional dialects of Celan. Older separate-language wording is preserved as source history.', 'Resolved 2026-12-09: the former named dialect framework is retired entirely. Celan is shared across the nations; established national expression remains within Celan. Earlier wording is archived source history only.')
text = text.replace('Approved by the creator 2026-10-30; see Editorial Canon Policy.', 'Superseded by the creator decision of 2026-12-09; see Editorial Canon Policy.')
save(relative, text)

relative = 'knowledgebase/01_source_volumes.md'
text = (ROOT / relative).read_text().replace('Language familiarity, Arvan/Trerran, national rituals, and regional summary preserved.', 'National rituals and regional context; the former language-classification material is superseded and preserved only in source history.')
save(relative, text)

edit_csv('phrase_builder/phrasebank/phrasebank.csv', lambda row: row.update(dialect='') if PATTERN.search(row['dialect']) else None)

relative = 'outputs/notebooklm/build_pack.py'
text = (ROOT / relative).read_text().replace("DATE = '2026-12-03'", "DATE = '2026-12-09'")
old = "Celan is the shared language of Ohnosha. Arvan is its northern regional dialect, especially associated with Nivveil and Valkeldor; Trerran is its southern regional dialect, especially associated with Zarithan and Jasara. They share Celan's core grammar. National cultural voice is distinct from dialect. This framing follows the approved 2026-10-30 decision in knowledgebase/11_editorial_canon_policy.md."
new = "Celan is the shared language of Ohnosha. The nations express their distinct cultures within Celan through established imagery, rhythm, register, pronunciation choices, and usage. The former named dialect framework is retired entirely under the creator's 2026-12-09 decision. Do not infer separate languages, named dialects, or fixed regional sound rules. Existing accepted words and alternate spellings remain Celan without their former dialect labels."
assert old in text
text = text.replace(old, new)
text = text.replace('The original export with IDs is preserved separately for tracing corrections.', 'Earlier exports are archived separately for tracing corrections and must not be used as current lore.')
text = text.replace('The original export with IDs is retained in `reference_with_ids/` for tracing corrections; upload the clean edition only.', 'The original export with IDs is retained in `reference_with_ids/` as superseded project history; it also predates the 2026-12-09 language-framework retirement. Upload the current clean edition only.')
save(relative, text)

ARCHIVE.mkdir(parents=True, exist_ok=True)
(ARCHIVE / 'README.md').write_text('''# Superseded language framework — pre-change evidence

These files preserve the exact wording before the creator retired Arvan and Trerran entirely on 2026-12-09. Neither name nor its dialect framework belongs in current lore. This folder is project evidence only, not an in-world history or NotebookLM source. Current vocabulary remains Celan, including Thaar and Vrak, without their old classifications. Original PDFs and historical data CSVs remain unchanged source witnesses.
''')
(OUT / 'changes.json').write_text(json.dumps({'decision_date': '2026-12-09', 'changes': changes}, indent=2) + '\n')
print(f'Updated {len(changes)} source and support files; pre-change copies preserved in {ARCHIVE.relative_to(ROOT)}')
