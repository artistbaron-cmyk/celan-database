"""Install the second, user-approved take while retaining the prior recording."""
import csv
import hashlib
import json
import shutil
from pathlib import Path

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent.parent
folder=ROOT/'audio/expressions/volume_002'
manifest=folder/'manifest.csv'
with manifest.open(newline='') as handle:
    reader=csv.DictReader(handle);headers=reader.fieldnames;rows=list(reader)
row=next(r for r in rows if r['source_id']=='PE-S4A-0004')
before=dict(row)
replacement=HERE/'approved_seraen_balance.mp3'
assert replacement.is_file() and replacement.stat().st_size>1000
old_file=folder/row['audio_file']
assert hashlib.sha256(old_file.read_bytes()).hexdigest()==row['sha256']
archive=HERE/'before_audio'
archive.mkdir(exist_ok=True)
assert not (archive/old_file.name).exists(), 'Previous recording already archived; do not reapply.'
shutil.move(str(old_file),archive/old_file.name)
new_name='PE-S4A-0004 - seraen I an Thal.mp3'
shutil.copyfile(replacement,folder/new_name)
row.update({
    'celan_text':'seraen I an Thal.',
    'pronunciation':'/seh-rah-ehn ee ahn thahl/',
    'natural_meaning':'I trust in balance.',
    'audio_file':new_name,
    'voice_name':'Braon','voice_id':'X4Lh5Ftnso6JSt25plzX','model_id':'eleven_v4',
    'generation_id':'qvVqCTfl6dmygf63t8rZ','duration_seconds':'1.84',
    'bytes':str(replacement.stat().st_size),
    'sha256':hashlib.sha256(replacement.read_bytes()).hexdigest(),
    'audio_review_status':'Approved by user',
    'pronunciation_attention':'User confirmed phonetic pronunciation and approved the second take on 2026-11-13.',
    'source_pass':'app_cleanup_2026_11_13',
    'generation_prompt':'seh-rah-ehn ee ahn thahl.'
})
with manifest.open('w',newline='') as handle:
    writer=csv.DictWriter(handle,fieldnames=headers,lineterminator='\n');writer.writeheader();writer.writerows(rows)

accent_manifest=ROOT/'audio/expressions/volume_012/manifest.csv'
with accent_manifest.open(newline='') as handle:
    reader=csv.DictReader(handle);accent_headers=reader.fieldnames;accent_rows=list(reader)
accent=next(r for r in accent_rows if r['source_id']=='PE-V3-0112')
accent_before=dict(accent)
accent['celan_text']=accent['celan_text'].replace('serilín','serilin')
with accent_manifest.open('w',newline='') as handle:
    writer=csv.DictWriter(handle,fieldnames=accent_headers,lineterminator='\n');writer.writeheader();writer.writerows(accent_rows)
(HERE/'audio_change.json').write_text(json.dumps({
    'flow_id':'HFbKTVN6u0OsNbdnxWJe','session_id':'0OE2HuQ5msgfhohB6Qhd',
    'approved_generation_id':'qvVqCTfl6dmygf63t8rZ',
    'rejected_generation_id':'jglYqOhXg8RHdu0nRh13',
    'before':before,'after':row,'archived_recording':str(archive/old_file.name),
    'accent_metadata_before':accent_before,'accent_metadata_after':accent,
},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'source_id':row['source_id'],'file':str(folder/new_name),'bytes':row['bytes'],'sha256':row['sha256']},indent=2))
