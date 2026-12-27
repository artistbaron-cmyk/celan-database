import concurrent.futures,hashlib,json,subprocess,sys
from pathlib import Path
folder=Path('audio/stories/serdel-inko')/('chapter-'+sys.argv[1].zfill(2))
def download(file):
 d=json.loads(file.read_text());take=d['take'];result=d['result'];links=result.get('generation_links',[])
 assert result.get('all_completed') and len(links)==1,file
 target=folder/(take['id']+'.mp3')
 if not target.exists():
  link=links[0]
  subprocess.run(['curl','-fLsS','--max-time','45','--retry','2','-o',str(target)+'.partial',link['download_url']],check=True)
  Path(str(target)+'.partial').rename(target)
 assert target.stat().st_size>500
 return {**take,'generation_id':links[0]['generation_id'],'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'file':target.name}
files=list(folder.glob('*.run.json'))
assert len(files)=={2:43,3:42,4:48,5:45}[int(sys.argv[1])]
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
 takes=list(pool.map(download,files))
takes.sort(key=lambda t:(t['passage'],t['language']=='english',t['order']))
(folder/'manifest.json').write_text(json.dumps({'status':'New chapter recording, awaiting listening review','takes':takes},ensure_ascii=False,indent=2)+'\n')
print('Downloaded and hashed',len(takes),'unique recordings')
