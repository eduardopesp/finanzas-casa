import numpy as np, soundfile as sf
v,sr=sf.read('voz.wav'); n=len(v); t=np.arange(n)/sr
chords=[[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,62]]
m=np.zeros(n); L=int(4*sr)
for i in range(n//L+1):
    a=i*L; b=min(n,a+L+sr)
    if a>=n: break
    x=t[a:b]-t[a]; env=np.minimum(1,x/1.0)*np.minimum(1,np.maximum(0,(5-x))/1.0)
    for note in chords[i%4]:
        f=440*2**((note-69)/12); m[a:b]+=env*(np.sin(2*np.pi*f*x)+.2*np.sin(4*np.pi*f*x))/5
    for j in range(8):  # arpegio suave
        s=a+int(j*.5*sr); e=min(n,s+int(.5*sr))
        if s>=n: break
        y=np.arange(e-s)/sr; f=440*2**((chords[i%4][[0,1,2,3,2,1,2,3][j]]+12-69)/12)
        m[s:e]+=.35*np.sin(2*np.pi*f*y)*np.exp(-y*7)*np.minimum(1,y/.01)
m*=np.minimum(1,t/1.5)*np.minimum(1,(t[-1]-t)/2.5)
m*=0.035/np.sqrt(np.mean(m**2))
sf.write('mezcla.wav',np.stack([v+m,v+m],1),sr)
