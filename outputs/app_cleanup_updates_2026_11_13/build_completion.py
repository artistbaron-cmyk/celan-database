"""Document current changes and verify scope against the clean starting commit."""
import csv
import io
import json
import subprocess
from collections import Counter
from pathlib import Path

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent.parent
REVIEW=ROOT/'outputs/app_cleanup_review_2026_11_13'
def read_csv(text):return list(csv.DictReader(io.StringIO(text)))
def baseline(path):return subprocess.run(['git','show',f'HEAD:{path}'],cwd=ROOT,check=True,capture_output=True,text=True).stdout
names=['dictionary_entries.csv','dictionary_senses.csv','dictionary_examples.csv','grammar_guide.csv']
old={name:read_csv(baseline('dictionary/app_data/'+name)) for name in names}
current={name:read_csv((ROOT/'dictionary/app_data'/name).read_text()) for name in names}
assert {r['id'] for r in old[names[0]]}=={r['id'] for r in current[names[0]]}
assert {r['sense_id'] for r in old[names[1]]}=={r['sense_id'] for r in current[names[1]]}
assert [r['visible'] for r in old[names[1]]]==[r['visible'] for r in current[names[1]]]
assert [r for r in old[names[1]] if r['visible']!='Yes']==[r for r in current[names[1]] if r['visible']!='Yes'],'hidden senses changed unexpectedly'
example_key=lambda r:(r['headword_id'],r['section'],r['display_order'])
assert [example_key(r) for r in old[names[2]]]==[example_key(r) for r in current[names[2]]]
assert [r['sense_id'] for r in old[names[2]]]==[r['sense_id'] for r in current[names[2]]]
assert len(current[names[2]])==9278
changes_by_file={name:sum(a!=b for a,b in zip(old[name],current[name])) for name in names}
summary=json.loads((HERE/'changes.json').read_text())['summary']
review=json.loads((REVIEW/'decisions.json').read_text())['decisions']
outcomes=[]
for row in review:
    verdict=row['verdict'];number=row['number']
    if verdict=='Update':
        state='Applied';detail='Recommended app change applied.'
    elif verdict=='Optional polish':
        state='Applied';detail='Recommended presentation or wording polish applied.'
    elif verdict=='No app change':
        state='Retained';detail='Current behavior or hidden record retained as reviewed.'
    elif verdict=='Review':
        state='Open review';detail=row['feedback']
    else:
        state='Open decision';detail=row['feedback']
    if number==26:
        state='Presentation applied; descriptions open'
        detail='Mythic status and cultural-role notes are separated into readable lines. Distinguishing descriptions need established lore; none was invented.'
    if number in [109,110,111,112,113]:
        state='Display cleaned; origin review open'
        detail='Removed the unsupported derivation from the public usage note. The original component record and its open review remain internal.'
    if number==55:detail='Distinct combining-form definitions and links to Reth and Rethvok, with a clearer display title. Stable record IDs and URLs are preserved.'
    if number==56:detail='Separate terra- and Terra- definitions preserve the physical/spiritual distinction and link to the existing Terra entry.'
    if number==66:detail='All three placements now say “seraen I an Thal.” / “I trust in balance.” The user-approved Braon take is attached to the same example ID.'
    if number==76:detail='Proposed wording is visibly labeled in both the expression index and detail. Its status has not been silently changed to Approved.'
    if number==83:detail='139 candidate clauses punctuated; Lun, Eshkrezaen, and Lesh retained. Njor preserves “people groups” as a possible compound.'
    if number==129:detail='Preserved explicitly supported Aen/Esh root links, including Rinaen, Drenesh, Xaresh, Zunesh, and Terraesh. Reassigned only the connection endings in Drenvokesh, Pralvokesh, and Zhivokesh to -esh and updated reciprocal families.'
    if number==132:detail='Normalized 670 ordinary sentence openings. Retained names, pronouns, phrases, teaching/historical material, and marked ritual/ceremonial contexts.'
    outcomes.append({'number':number,'entry':row['entry'],'status':state,'detail':detail})
data={
    'scope':'Local app changes; no publication performed',
    'summary':summary,'changed_csv_rows':changes_by_file,
    'preservation':{'headwords':1499,'visible_senses':1571,'example_placements':9278,'expressions':108,'stable_headword_ids':True,'stable_sense_ids':True,'unchanged_hidden_senses':True,'stable_example_placements_and_meaning_links':True},
    'validation':['node dictionary/app_data.test.cjs','node dictionary/app_runtime.test.cjs','node dictionary/edit_rebuild.test.cjs','git diff --check'],
    'browser_limitation':'Local file preview blocked by browser URL policy; no alternate route was used.',
    'outcomes':outcomes
}
(HERE/'completion.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def md(value):return str(value).replace('|','\\|').replace('\n',' ')
report=[
'# Celan app cleanup: changes and remaining decisions','',
'Completed locally on November 13, 2026. This record covers the app updates approved after the 135-issue review and the separate 142-entry comma review. The app has not been published.','',
'## Applied changes','',
'- Added punctuation to 139 visible definition clauses. Retained the three false positives. Njor keeps “people groups” together to avoid choosing an uncertain interpretation.',
'- Removed visible editing history and unsupported derivation notes. Useful usage guidance remains. Conjectural morphology for Ilinor, Melen, Vellian, and Vaneshem is hidden pending review.',
'- Corrected Alor’s verb gloss, aligned Bros with its noun examples, and distinguished water spring (Awek) from spring season (Zhaelor).',
'- Cleaned component glosses, including the fourteen oversized Bel glosses. Kept full root senses on their own entries.',
'- Separated the two legacy combining-form records into individual definitions and links with clearer displayed titles, retaining their stable IDs and old URLs.',
'- Standardized Lia’s er and Reth’thal apostrophes (the first name is displayed as Lia\'ser) and made Expressions search accept straight and curly apostrophes.',
'- Added a Provisional wording label to the Proposed affirmation in the expression index and detail. Existing Canon expressions retain their review metadata and register.',
'- Removed speculative or repeated national parentheticals while preserving existing nation tags.',
'- Separated habitat/status, description, and cultural-role notes for the eighteen named creatures and three legendary figures. No new lore was composed.',
'- Corrected Vok + Thal → Vokathal in both grammar appearances and changed “an euphonic” to “a euphonic.”',
f"- Normalized {summary['ordinary_sentence_openings_normalized']} ordinary sentence openings to the existing lowercase convention, preserving marked ceremonial/historical material, names, and pronouns.",
'- Replaced the unsupported Nys’aleth example in all three placements with “seraen I an Thal.” / “I trust in balance.” Installed the second Braon take after the user approved its pronunciation. The rejected first generation was not installed; the prior active recording was archived locally.',
'- Rebuilt the embedded app data, audio catalog, and dictionary export. Refreshed asset version parameters for the changed application files.','',
'## Correction to the preliminary family assessment','',
'The app explicitly analyzes Rinaen using Aen (breath/speaking), and Drenesh, Xaresh, Zunesh, and Terraesh using Esh (sky/air). Their family links remain. Only Drenvokesh, Pralvokesh, and Zhivokesh use the recorded connection ending that was incorrectly grouped with the sky root. Their components and reciprocal links now point to the relational suffix -esh. No wider family merger was performed.','',
'## Verification','',
'Passed the app-data checks, full runtime render checks, edit/rebuild propagation checks, and git diff whitespace validation. Runtime checks include apostrophe search, provisional labeling, distinct combining forms, supported versus relational families, corrected meanings, conjectural-origin suppression, corrected grammar, creature-note formatting, and the replacement recording.','',
'Preservation checks confirm 1,499 headwords, 1,571 visible senses, 9,278 example placements, and 108 expressions. Headword IDs, sense IDs, hidden senses, example placements, and explicit example-to-meaning links are unchanged. All 1,499 headword clips and 210 variant clips remain cataloged; the 2,386 phrase/expression clips remain covered.','',
'The browser URL policy blocked the local file preview. No alternate route was used. Automated runtime checks rendered every word page and checked links and example placement; a visual browser check remains for publication.','',
'## Remaining reviews and choices','',
'The 24 linguistic/source-review rows remain open where their meanings, origins, or historical relationships cannot be settled from the app alone. For five of those rows, unsupported public derivation notes were removed while the etymology remains open. The three product decisions also remain open: combining-form consolidation, blank national origins, and voice uniformity. Distinct legendary-figure descriptions await established lore.','',
'No new headwords, forced -aen endings, unverified PH pronunciation changes, blanket Universal tags, or narrator replacements were introduced.','',
'## Outcome for each tracker issue','',
'| # | Entry | Outcome | Detail |','| ---: | --- | --- | --- |']
for row in outcomes:report.append(f"| {row['number']} | {md(row['entry'])} | {md(row['status'])} | {md(row['detail'])} |")
report += ['',f"Field-level changes: [changes.json]({HERE}/changes.json). Recording provenance and the original manifest row: [audio_change.json]({HERE}/audio_change.json).",'']
text='\n'.join(report).replace('Lia’s er and Reth’thal apostrophes (the first name is displayed as Lia\'ser)',"Lia'ser and Reth'thal apostrophes")
(HERE/'completion.md').write_text(text)
print(json.dumps({'changed_csv_rows':changes_by_file,'preservation':data['preservation'],'outcomes':dict(Counter(row['status'] for row in outcomes)),'report':str(HERE/'completion.md')},indent=2))
