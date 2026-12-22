from pathlib import Path
import struct, subprocess, shutil
dist = Path('dist')
dist.mkdir(exist_ok=True)
subprocess.run(['swift', 'scripts/icon.swift'], check=True)
icons = dist/'Still.iconset'
icons.mkdir(exist_ok=True)
for n in [16,32,128,256,512]:
    for scale in [1,2]:
        shutil.copy(dist/f'{n*scale}.png',icons/f'icon_{n}x{n}{"@2x" if scale==2 else ""}.png')
subprocess.run(['iconutil','-c','icns',str(icons),'-o','assets/Still.icns'],check=True)
sizes=[16,32,48,64,128,256]
head=struct.pack('<HHH',0,1,len(sizes))
body=b''
for n in sizes:
    data=(dist/f'{n}.png').read_bytes()
    head+=struct.pack('<BBBBHHII',n%256,n%256,0,0,1,32,len(data),6+16*len(sizes)+len(body))
    body+=data
Path('assets/Still.ico').write_bytes(head+body)
shutil.copy(dist/'256.png','assets/Still.png')
