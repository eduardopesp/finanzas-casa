import json,subprocess,numpy as np,soundfile as sf,sherpa_onnx as so
from guion import S
D='/tmp/tts/p/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
c=so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(**{k:D+k+'.int8.onnx' for k in ['duration_predictor','text_encoder','vector_estimator','vocoder']},tts_json=D+'tts.json',unicode_indexer=D+'unicode_indexer.bin',voice_style=D+'voice.bin'),num_threads=4))
T=so.OfflineTts(c); SR=44100; out=[]; t=0.0; scenes=[]; caps=[]
def sil(d):
    global t
    n=int(round(d*SR)); out.append(np.zeros(n,np.float32)); t+=n/SR
for sid,lines in S:
    start=t; marks=[]; sil(0.4)
    for sub,say in lines:
        g=so.GenerationConfig(); g.sid=9; g.speed=0.98; g.num_steps=16; g.extra={"lang":"es"}
        r=T.generate((say or sub).replace('…',''),g); assert r.sample_rate==SR
        a=np.array(r.samples,np.float32); nz=np.where(np.abs(a)>0.01)[0]; a=a[max(0,nz[0]-1200):nz[-1]+4800]
        s=t; out.append(a); t+=len(a)/SR; caps.append((s,t,sub)); marks.append(s-start); sil(0.28)
    sil(0.4 if sid!="final" else 2.0)
    fr=int(np.ceil((t-start)*30)); sil(start+fr/30-t)
    scenes.append(dict(id=sid,start=start,frames=fr,marks=marks))
sf.write('voz_seca.wav',np.concatenate(out),SR)
# tratamiento suave, sin efecto de radio, para que suene natural
subprocess.run(['ffmpeg','-v','error','-y','-i','voz_seca.wav','-af','highpass=f=60,acompressor=threshold=0.15:ratio=2:attack=10:release=200,alimiter=limit=0.9','-ar',str(SR),'voz.wav'],check=True)
json.dump(dict(scenes=scenes,caps=caps),open('tiempos.json','w'),ensure_ascii=False)
print(round(t,1),[(s['id'],round(s['frames']/30,1)) for s in scenes])
