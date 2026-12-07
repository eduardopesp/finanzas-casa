import json,sys,subprocess,os,pathlib
from playwright.sync_api import sync_playwright
D=open('tiempos.json').read(); T=json.loads(D)
def page(p):
    ch='/usr/bin/google-chrome'
    b=p.chromium.launch(executable_path=ch if os.path.exists(ch) else None,args=['--allow-file-access-from-files'])
    g=b.new_page(viewport={'width':1080,'height':1920})
    errs=[];g.on('pageerror',lambda e:print('ERR',e))
    g.add_init_script('window.TJ='+json.dumps(D))
    g.goto(pathlib.Path('anim.html').resolve().as_uri())
    g.evaluate('document.fonts.ready'); g.wait_for_timeout(500)
    return b,g
with sync_playwright() as p:
    b,g=page(p)
    if sys.argv[1]=='stills':
        for s in T['scenes']:
            g.evaluate(f"render({s['start']+s['frames']/30-.4})"); g.screenshot(path=f"st_{s['id']}.png")
    else:
        for i in map(int,sys.argv[1:]):
            s=T['scenes'][i]
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',f'tmp_{i}.mp4'],stdin=subprocess.PIPE)
            for f in range(s['frames']):
                g.evaluate(f"render({s['start']+f/30})"); ff.stdin.write(g.screenshot(type='jpeg',quality=92))
            ff.stdin.close()
            assert ff.wait()==0; os.rename(f'tmp_{i}.mp4',f'sc_{i:02d}.mp4'); print('ok',i,flush=True)
    b.close()
