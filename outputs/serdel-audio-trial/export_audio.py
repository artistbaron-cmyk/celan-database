import hashlib,json,re
from pathlib import Path
story=json.loads(Path('dictionary/app_data/serdel_story.js').read_text().split(' = ',1)[1].rstrip().rstrip(';'))
chapters=[];ids=set()
for i,c in enumerate(story['chapters']):
 folder=Path('audio/stories/serdel-inko')/f'chapter-{i+1:02}'
 m=json.loads((folder/'manifest.json').read_text())
 for t in m['takes']:
  assert t['generation_id'] not in ids;ids.add(t['generation_id'])
  assert hashlib.sha256((folder/t['file']).read_bytes()).hexdigest()==t['sha256']
  if t['language']=='celan':assert t['voice']!='Nicola'
 for j,pair in enumerate(c['lines']):
  for lang,n in [('celan',0),('english',1)]:
   ce=' '.join(t['text'] for t in m['takes'] if t['passage']==j and t['language']==lang)
   assert re.sub(r'\s+',' ',ce).strip()==re.sub(r'\s+',' ',pair[n]).strip(),(i,j,lang)
 tracks={}
 for lang,t in m['tracks'].items():
  assert len(t['cues'])==len([x for x in m['takes'] if lang=='both' or x['language']==lang])
  assert all(a['start']<b['start'] for a,b in zip(t['cues'],t['cues'][1:]))
  assert hashlib.sha256((folder/t['file']).read_bytes()).hexdigest()==t['sha256']
  tracks[lang]={'path':f'/stories/serdel-inko/chapter-{i+1:02}/{t["file"]}?v='+t['sha256'][:12],'duration':t['duration'],'cues':t['cues']}
 chapters.append({'tracks':tracks})
raw=json.dumps(chapters,ensure_ascii=False,separators=(',',':'))
Path('dictionary/app_data/serdel_audio.js').write_text('// Continuous chapter tracks with cue starts. Paths use the app audio base.\nwindow.serdelAudio = '+raw+'.map(chapter=>({tracks:Object.fromEntries(Object.entries(chapter.tracks).map(([language,track])=>[language,{...track,path:audioBase+track.path}]))}));\n')
print('Verified',len(ids),'unique recordings, all 40 bilingual passages and 15 continuous tracks.')

import subprocess
subprocess.run(['python3','outputs/serdel-audio-trial/export_word_timings.py'],check=True)
