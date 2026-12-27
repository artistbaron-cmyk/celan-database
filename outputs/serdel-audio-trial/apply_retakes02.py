import concurrent.futures,hashlib,json,shutil,subprocess
from pathlib import Path
review=Path('outputs/serdel-audio-trial');folder=Path('audio/stories/serdel-inko/chapter-01')
m=json.loads((folder/'manifest.json').read_text())
backup=folder/'manifest.before-retakes02.json'
if not backup.exists():shutil.copy2(folder/'manifest.json',backup)
plan=json.loads((review/'retakes-02-plan.json').read_text())
def fetch(t):
 d=json.loads((review/('retake02-'+t['id']+'.json')).read_text());r=d['result']
 assert r['all_completed'] and not r['has_failures']
 link=r['generation_links'][0];dest=folder/('retake02-'+t['id']+'.mp3')
 if not dest.exists():
  subprocess.run(['curl','-fLsS','--max-time','45','--retry','2','-o',str(dest)+'.partial',link['download_url']],check=True)
  Path(str(dest)+'.partial').rename(dest)
 assert dest.stat().st_size>500
 return {**t,'file':dest.name,'generation_id':link['generation_id'],'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'source':'User-requested pronunciation retake, without acting tag'}
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:replaced={t['id']:t for t in pool.map(fetch,plan)}
m['takes']=[replaced.get(t['id'],t) for t in m['takes']]
m['status']='Chapter 1 with three requested pronunciation retakes for review'
(folder/'manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
print('Applied three retakes. Prior files and manifest retained.')
