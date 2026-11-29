import json
from PIL import Image
ids=[s['id'] for s in json.load(open('tiempos.json'))['scenes']]
for n in range((len(ids)+7)//8):
    c=Image.new('RGB',(432*4,768*2),'white')
    for k,i in enumerate(ids[n*8:n*8+8]): c.paste(Image.open(f'st_{i}.png').resize((432,768)),((k%4)*432,(k//4)*768))
    c.save(f'hoja{n}.png')
