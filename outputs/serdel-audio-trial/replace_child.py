import concurrent.futures,hashlib,json,shutil,subprocess
from pathlib import Path
review=Path('outputs/serdel-audio-trial');folder=Path('audio/stories/serdel-inko/chapter-01')
manifest=json.loads((folder/'manifest.json').read_text());backup=folder/'manifest.before-fena.json'
if not backup.exists():shutil.copy2(folder/'manifest.json',backup)
plan=json.loads((review/'fena-replacement-plan.json').read_text())
def fetch(row):
 d=json.loads((review/('fena-'+row['id']+'.run.json')).read_text());result=d['result'];assert result['all_completed'] and not result['has_failures']
 link=result['generation_links'][0];dest=folder/('fena-'+row['id']+'.mp3')
 if not dest.exists():
  subprocess.run(['curl','-fLsS','--max-time','45','--retry','2','-o',str(dest)+'.partial',link['download_url']],check=True)
  Path(str(dest)+'.partial').rename(dest)
 assert dest.stat().st_size>500
 return {**row,'file':dest.name,'generation_id':link['generation_id'],'sha256':hashlib.sha256(dest.read_bytes()).hexdigest()}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:replacements=list(pool.map(fetch,plan['takes']))
row=next(t for t in json.loads(Path('docs/serdel-inko-production.json').read_text())['takes'] if t['id']=='celan-1-5-5')
aud=json.loads((review/'fena-audition.json').read_text());dest=folder/'fena-celan-1-5-5.mp3';shutil.copy2(review/'fena-audition.mp3',dest)
replacements.append({**row,'file':dest.name,'generation_id':aud['result']['generation_links'][0]['generation_id'],'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'source':'Approved Fena audition'})
lookup={t['id']:t for t in replacements}
manifest['takes']=[lookup.get(t['id'],t) for t in manifest['takes']]
assert len([t for t in manifest['takes'] if t['role']=='child' and t['voice']=='Fena'])==5
assert all(t['voice']!='Nicola' for t in manifest['takes'] if t['language']=='celan')
manifest['status']='Chapter 1 trial with user-selected Fena as child'
(folder/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('Replaced all five child lines with Fena. Original recordings retained.')
