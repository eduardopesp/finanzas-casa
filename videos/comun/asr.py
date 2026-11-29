import json,numpy as np,soundfile as sf,sherpa_onnx as so
D='/tmp/tts/p/sherpa-onnx-whisper-small/small-'
r=so.OfflineRecognizer.from_whisper(encoder=D+'encoder.int8.onnx',decoder=D+'decoder.int8.onnx',tokens=D+'tokens.txt',language='es',num_threads=4)
a,sr=sf.read('voz.wav',dtype='float32')
for s,e,sub in json.load(open('tiempos.json'))['caps']:
    st=r.create_stream(); st.accept_waveform(sr,a[int(s*sr):int(e*sr)]); r.decode_stream(st)
    print(f'{s:6.1f} G: {sub}\n       O: {st.result.text.strip()}')
