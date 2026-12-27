import audioop,hashlib,json,re,subprocess,wave,sys
from pathlib import Path
folder=Path('audio/stories/serdel-inko')/('chapter-'+(sys.argv[1] if len(sys.argv)>1 else '1').zfill(2))
manifest=json.loads((folder/'manifest.json').read_text())
rate=44100;window=882
parts={}
for take in manifest['takes']:
 path=folder/take['file']
 assert hashlib.sha256(path.read_bytes()).hexdigest()==take['sha256']
 pcm=subprocess.check_output(['outputs/raft-audio-pilot/pacing/decode',str(path)])
 assert len(pcm)>window,take['id']
 levels=[audioop.rms(pcm[i:i+window],2) for i in range(0,len(pcm),window)]
 active=[i for i,v in enumerate(levels) if v>max(45,max(levels)*.009)]
 assert active,take['id']
 start=max(0,active[0]-6);end=min(len(levels),active[-1]+10)
 parts[take['id']]=(pcm[start*window:end*window],active[0]-start,end-active[-1]-1)
 take['duration_original']=round(len(pcm)/(rate*2),4)
 take['trim_start']=start*.01;take['trim_end']=(len(levels)-end)*.01
 take['duration_used']=round(len(parts[take['id']][0])/(rate*2),4)
manifest['tracks']={}
for lang in ['celan','english','both']:
 sequence=[t for t in manifest['takes'] if lang=='both' or t['language']==lang]
 mix=bytearray();cues=[];prev=None
 for take in sequence:
  part,head,tail=parts[take['id']]
  if prev:
   # Match the raft's dialogue rhythm, retaining pauses around deliberate silence.
   attribution=lambda t:t['role']=='narrator' and bool(re.match(r'tha-aen\b',t['text']))
   gap=38 if take['passage']!=prev['passage'] else 17 if attribution(take) or attribution(prev) else 25 if take['role']==prev['role'] else 21
   if take['language']!=prev['language']:gap=48
   if prev['role']=='narrator' and re.search(r'tha-dar|tha-moraen|tha-nethaen',prev['text'],re.I):gap=max(gap,48)
   mix.extend(bytes(window*max(0,gap-lasttail-head)))
  cues.append({'id':take['id'],'start':round(len(mix)/(rate*2),4),'passage':take['passage'],'role':take['role'],'language':take['language'],'text':take['text']})
  mix.extend(part);lasttail=tail;prev=take
 with wave.open(str(folder/(lang+'.wav')),'wb') as f:
  f.setparams((1,2,rate,0,'NONE','not compressed'));f.writeframes(mix)
 subprocess.run(['afconvert','-f','m4af','-d','aac','-b','128000',str(folder/(lang+'.wav')),str(folder/(lang+'.m4a'))],check=True)
 manifest['tracks'][lang]={'file':lang+'.m4a','duration':round(len(mix)/(rate*2),3),'cues':cues,'sha256':hashlib.sha256((folder/(lang+'.m4a')).read_bytes()).hexdigest()}
 print(lang,len(cues),'cues,',manifest['tracks'][lang]['duration'],'seconds')
(folder/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
