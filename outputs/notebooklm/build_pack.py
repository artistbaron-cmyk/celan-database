"""Export current app content as readable NotebookLM Markdown sources."""
import collections
import csv
import hashlib
import json
import re
import shutil
from pathlib import Path
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
SOURCES = OUT / 'sources'
APP = ROOT / 'dictionary/app_data'
DATE = '2026-12-09'
RULE_TITLES = {}
INTERNAL_ID = re.compile(r'\b(?:LX|PE|EX|RM|DM|XR|GR|RG|LESSON|PAGE|ED|PT|DUP|SP)(?:-[A-Za-z0-9]+)+\b')

def readable(text):
    def replace(match):
        token = match.group()
        if token in RULE_TITLES:
            return RULE_TITLES[token]
        if token.startswith('ED-'):
            return 'editorial decision'
        if token.startswith(('PE-', 'EX-')):
            return 'recorded example'
        return 'source record'
    return INTERNAL_ID.sub(replace, str(text))

def csv_rows(name):
    with (APP / name).open(newline='', encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

def field(label, value):
    return f'**{label}:** {value}\n\n' if value else ''

def structured(value, depth=3):
    """Render nested guide content without dropping practice or list fields."""
    if value is None:
        return ''
    if isinstance(value, str):
        return value + '\n\n'
    if isinstance(value, list):
        return ''.join(structured(v, depth) for v in value)
    result = ''
    for k, v in value.items():
        if k == 'title':
            result += '#' * min(depth, 6) + ' ' + str(v) + '\n\n'
        elif k in ('body', 'copy', 'list'):
            result += structured(v, depth + 1)
        else:
            result += field(k.replace('_', ' ').capitalize(), structured(v, depth + 1).strip())
    return result

def write(name, title, body):
    text = readable(f'# {title}\n\nSnapshot: {DATE}. Source: current Celan Dictionary App content.\n\n' + body)
    (SOURCES / name).write_text(text, encoding='utf-8')

def build():
    SOURCES.mkdir(parents=True, exist_ok=True)
    entries = csv_rows('dictionary_entries.csv')
    senses = [s for s in csv_rows('dictionary_senses.csv') if s['visible'] == 'Yes']
    examples = csv_rows('dictionary_examples.csv')
    grammar = csv_rows('grammar_guide.csv')
    RULE_TITLES.update({r['id']: r['title'] or r['rule_name'] for r in grammar})
    sense_labels = {s['sense_id']: f"{s['meaning']} ({s['word_type']})" for s in senses}
    expressions = json.loads((APP / 'expressions_app.json').read_text())
    families = json.loads((APP / 'dictionary_families.json').read_text())
    # Reuse the existing export's visibility and sense-scoping rules in memory.
    # No app files or generated spreadsheet exports are changed.
    js = """const fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('dictionary/export_dictionary_csv.js','utf8').split('const headers=')[0];
const ctx={require,__dirname:require('node:path').resolve('dictionary')};
vm.runInNewContext(code+';globalThis.result=rows;',ctx);process.stdout.write(JSON.stringify(ctx.result));"""
    exported = json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))
    export_by_sense = {s['sense_id']: s for s in exported}
    by_sense = collections.defaultdict(list)
    by_example = collections.defaultdict(list)
    for s in senses:
        by_sense[s['headword_id']].append(s)
    for e in examples:
        by_example[e['headword_id']].append(e)
    sorted_entries = sorted(entries, key=lambda e: (e['headword'].casefold(), e['id']))
    historical = []
    coverage = {'headwords': [], 'senses': [], 'example_placements': 0, 'variants': 0}
    for part in range(6):
        chunk = sorted_entries[part * 250:(part + 1) * 250]
        body = 'All visible meanings are included. Examples marked related or teaching are not ordinary standalone usage. Meaning links are preserved only where recorded.\n\n'
        for e in chunk:
            override = json.loads(e['override_json'] or '{}')
            meta = json.loads(e['metadata_json'] or 'null') or {}
            body += f"## {override.get('displayLabel', e['headword'])}\n\n"
            body += field('Recorded headword', e['headword'])
            body += field('Pronunciation', e['pronunciation'])
            body += field('Aliases / alternate spellings', '; '.join(override.get('aliases', [])))
            body += field('Headword usage note', override.get('usageNote'))
            for form in override.get('combiningForms', []):
                body += field('Combining form', f"{form['form']} — {form['meaning']} (linked headword: {form['headword']})")
            for v in meta.get('variants', []):
                body += field('Optional variant', v['form'] + (f" — {v['pronunciation']}" if v.get('pronunciation') else ''))
                coverage['variants'] += 1
            coverage['headwords'].append(e['id'])
            for s in sorted(by_sense[e['id']], key=lambda s: int(s['sense_order'])):
                x = export_by_sense[s['sense_id']]
                body += f"### Meaning {s['sense_order']}: {s['meaning']}\n\n"
                body += field('Word type', s['word_type'])
                body += field('Root word', 'Yes' if s['root_word'] == 'Yes' else '')
                for key, label in [('usage_note','Usage'),('derivation','Derivation'),('word_parts','Word parts'),('word_parts_note','Word parts note'),('origin_nation','Nation of origin'),('national_usage','National usage'),('family_roots','Family roots'),('related_words','Related words')]:
                    body += field(label, x.get(key))
                # Include component meanings, respecting the visible export's scope.
                if x.get('word_parts'):
                    for component in families.get(e['id'], {}).get('components', []):
                        if component.get('form') in [p.strip() for a in x['word_parts'].split('; ') for p in a.split(' + ')]:
                            body += field('Component', f"{component['form']} — {component.get('meaning', '')}")
                coverage['senses'].append(s['sense_id'])
            placed = sorted(by_example[e['id']], key=lambda x: (x['section'], int(x['display_order'] or 0)))
            if placed:
                body += '### Recorded examples\n\n'
            for ex in placed:
                if ex['display_kind'] == 'historical':
                    historical.append(dict(ex))
                    continue
                label = f"{ex['section']}; {ex['display_kind'] or 'sentence'}"
                label += f"; meaning: {sense_labels[ex['sense_id']]}" if ex['sense_id'] in sense_labels else '; word-level, no assigned sense'
                body += f"**{label}**\n\n{ex['celan_text']}\n\nEnglish: {ex['translation']}\n\n"
                coverage['example_placements'] += 1
        write(f'{part + 2:02d}_Dictionary_{part + 1:02d}.md', f"Celan Dictionary {part + 1} — {chunk[0]['headword']} to {chunk[-1]['headword']}", body)
    body = 'Current lessons, rules, and companion pages. Cross-references use readable rule titles.\n\n'
    for r in grammar:
        body += f"## {r['title'] or r['rule_name'] or r['id']}\n\n"
        for k, label in [('record_type','Record type'),('displayCategory','Category'),('purpose','Purpose'),('description','Description'),('original_wording','Rule wording')]:
            body += field(label, r[k])
        body += structured(json.loads(r['guideSections'] or '[]'))
        for k, label in [('examples','Examples'),('notes','Notes'),('childRuleIds','Included rules'),('relatedHeadwords','Related headwords'),('review_status','Review status'),('review_reason','Review reason')]:
            value = r[k]
            if k in ('childRuleIds','relatedHeadwords') and value:
                value = '; '.join(json.loads(value))
            body += field(label, value)
    write('01_Grammar_and_Pronunciation.md', 'Celan Grammar and Pronunciation', body)
    body = 'Recorded expressions, idioms, interjections, register, literal meaning, and cultural usage.\n\n'
    provisional = []
    for e in expressions:
        if e['canon_status'] != 'Canon':
            provisional.append(e)
            continue
        body += f"## {e['celan_expression']}\n\n"
        for k,label in [('pronunciation','Pronunciation'),('natural_meaning','Natural meaning'),('literal_meaning','Literal meaning'),('expression_type','Expression type'),('register','Register'),('origin_nation','Nation of origin'),('social_context','Social context'),('tone_or_risk','Tone / risk'),('canon_status','Canon status'),('review_status','Review status'),('review_reason','Review reason'),('notes','Notes')]:
            body += field(label, e.get(k))
    write('08_Expressions_and_Usage.md', 'Celan Expressions and Usage', body)
    js = "const fs=require('node:fs'),vm=require('node:vm');let ctx={window:{}};vm.runInNewContext(fs.readFileSync('dictionary/app_data/conversations.js','utf8'),ctx);process.stdout.write(JSON.stringify(ctx.window));"
    conv = json.loads(subprocess.check_output(['node','-e',js], cwd=ROOT))
    categories = {c['id']:c for c in conv['CELAN_CONVERSATION_CATEGORIES']}
    scenes = conv['CELAN_CONVERSATIONS']
    body = 'Current app dialogues. English lines are the recorded natural translations; no new translations or pronunciations have been inferred.\n\n'
    for c in scenes:
        body += f"## {c['title']}\n\n"
        body += field('Category', categories[c['categoryId']]['title'])
        for k in ['focus','goal','situation']:
            body += field(k.capitalize(),c.get(k))
        for i,t in enumerate(c['turns'],1):
            body += f"### Turn {i} — {t['speaker']}\n\n{t['celan']}\n\nEnglish: {t['english']}\n\n"
    write('09_Conversations.md', 'Celan Conversations', body)
    write('00_Source_Guide.md','Celan — Source Guide', '''These sources reproduce the current Dictionary App, the creator-established authority for Celan. The preserved source volumes, historical CSVs, proposals, and earlier master grammar are not substitutes for this current app snapshot.

Celan is the shared language of Ohnosha. The nations express their distinct cultures within Celan through established imagery, rhythm, register, pronunciation choices, and usage. The former named dialect framework is retired entirely under the creator's 2026-12-09 decision. Do not infer separate languages, named dialects, or fixed regional sound rules. Existing accepted words and alternate spellings remain Celan without their former dialect labels.

Use the grammar source for pronunciation alternatives and productive constructions. Dictionary pronunciations give recorded readings; the grammar describes other accepted readings. Keep capital letters, apostrophes, hyphens, and attached forms as written. An optional variant belongs to the same word and meaning; it is not a new headword.

Dictionary entries retain separate word types and meanings. A word-level example has no assigned meaning link; do not assume it demonstrates every meaning. Related constructions and teaching illustrations retain their labels. Family links are recorded relationships, not permission to invent derivatives. National origin does not restrict a word's universal meaning to one nation.

Expressions preserve distinctions between natural and literal meaning, register, and tone. Conversations retain recorded natural English translations. Historical examples, hidden senses, and provisional expressions are excluded from this main upload pack. Unrecorded pronunciations and new translations have not been invented.

Internal database IDs have been removed from this reading edition. References use word names, meaning descriptions, rule titles, and conversation titles. Grammatical markers remain unchanged. Earlier exports are archived separately for tracing corrections and must not be used as current lore.

When answering from these sources, cite the word, meaning, rule title, expression, or conversation title where useful. Distinguish recorded language from a proposed sentence or an inference. If the sources do not establish a form or rule, say so.
''')
    counts = {'headwords':len(entries),'visible_senses':len(senses),'current_example_placements':coverage['example_placements'],'historical_example_placements_excluded':len(historical),'optional_variants':coverage['variants'],'grammar_records':len(grammar),'canon_expressions':len(expressions)-len(provisional),'provisional_expressions_excluded':len(provisional),'conversations':len(scenes),'conversation_turns':sum(len(c['turns']) for c in scenes)}
    assert set(coverage['headwords']) == {e['id'] for e in entries}
    assert len(coverage['senses']) == len(senses) == len(exported)
    assert set(coverage['senses']) == {s['sense_id'] for s in senses}
    assert coverage['example_placements'] + len(historical) == len(examples)
    inputs = ['dictionary_entries.csv','dictionary_senses.csv','dictionary_examples.csv','dictionary_families.json','grammar_guide.csv','expressions_app.json','conversations.js']
    files = sorted(SOURCES.glob('*.md'))
    for file in files:
        assert not re.search(r'\b(?:Arvan|Trerran|Trerra)\b', file.read_text(), re.I), f'Retired language classification in {file.name}'
        assert not INTERNAL_ID.search(file.read_text()), f'Internal ID in {file.name}'
    # Keep the existing extracted download folder aligned with the current ZIP.
    extracted = OUT / 'Celan_NotebookLM_Markdown'
    if extracted.is_dir():
        for file in files:
            shutil.copy2(file, extracted / file.name)
    report = {'snapshot_date':DATE,'counts':counts,'validation':'Passed coverage assertions','inputs':{f:hashlib.sha256((APP/f).read_bytes()).hexdigest() for f in inputs},'outputs':{f.name:{'bytes':f.stat().st_size,'words':len(f.read_text().split()),'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in files}}
    (OUT/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    (OUT/'excluded_material.json').write_text(json.dumps({'historical_examples':historical,'provisional_expressions':provisional},ensure_ascii=False,indent=2)+'\n')
    with zipfile.ZipFile(OUT/'Celan_NotebookLM_Markdown.zip','w',zipfile.ZIP_DEFLATED) as z:
        for f in files:
            z.write(f,f.name)
    (OUT/'README.md').write_text(f'''# Celan Markdown pack for NotebookLM

Prepared {DATE} from current Dictionary App sources. Upload the **10 Markdown files in `sources/`** together to one notebook. The ZIP contains the same ten files; extract it to access them.

This reading edition removes internal database IDs. Meaning-specific examples name the meaning, and grammar references use rule titles. All grammatical markers are preserved. The original export with IDs is retained in `reference_with_ids/` as superseded project history; it also predates the 2026-12-09 language-framework retirement. Upload the current clean edition only.

Start with `00_Source_Guide.md`, then grammar, all six dictionary parts, expressions, and conversations. Dictionary parts follow alphabetical order and keep each headword together with all its visible meanings and examples.

Included: {counts['headwords']:,} headwords, {counts['visible_senses']:,} visible senses, {counts['optional_variants']} optional variants, {counts['current_example_placements']:,} current example placements, {counts['grammar_records']} grammar records, {counts['canon_expressions']} canon expressions, and {counts['conversations']} conversations. Example placements repeat when the app places the same sentence under multiple words.

Pronunciations, word types, meanings, aliases, variants and their recorded pronunciations, usage, visible word-building information, related words, and national origin/usage are retained where recorded. No missing pronunciation is invented. Five historical example placements and one provisional expression are kept in `excluded_material.json` outside the upload folder. Hidden senses, obsolete source material, and draft proposals are excluded.

`verification.json` records counts, coverage checks, file sizes, and source hashes. `build_pack.py` regenerates the pack from the local app files with Python 3 and Node; no app content changes. Rebuild after future language updates with:

```sh
python3 outputs/notebooklm/build_pack.py
```

Suggested notebook instruction: “Use these current Celan sources. Preserve spelling, pronunciation choices, word types, and distinctions between meanings. Cite source evidence. Label proposed translations and unestablished rules clearly.”
''',encoding='utf-8')
    print(json.dumps(report,ensure_ascii=False,indent=2))

if __name__ == '__main__':
    build()
