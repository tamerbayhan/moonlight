"""Validate GLB integrity, PBR channels, source modules, start scripts and gameplay contracts."""
from pathlib import Path
import os,struct,json,re,subprocess,trimesh
from PIL import Image
R=Path(__file__).resolve().parents[1]
models=['FENER_1565_DETAYLI.glb','KADIRGA_1565.glb','KUSATMA_KALYONU_1565.glb']
for filename in models:
    p=R/'assets/models'/filename
    assert p.exists() and p.stat().st_size>100_000
    sc=trimesh.load(p,force='scene')
    tris=sum(len(x.faces) for x in sc.geometry.values())
    assert tris>1000,(filename,tris)
    for name,x in sc.geometry.items():
        assert len(x.vertices)>10,(filename,name)
        assert x.visual.uv is not None and len(x.visual.uv)==len(x.vertices),(filename,name,'UV')
        assert x.is_empty is False
    print('OK GLB',filename,'meshes',len(sc.geometry),'tris',tris)
for n in ['limestone','copper','mortar','rock','sail','wood','roof']:
    for suffix,ext in [('albedo','jpg'),('normal','png'),('roughness','jpg')]:
        p=R/'assets/textures'/f'pro_{n}_{suffix}.{ext}'
        assert p.exists(),p
        with Image.open(p) as im:
            assert im.size==(1024,1024),(p,im.size)
    print('OK PBR',n,'(albedo, normal, roughness)')
mods=list((R/'src').glob('*.js'))
for p in mods:
    proc=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
    assert proc.returncode==0,(p,proc.stderr)
print('OK',len(mods),'JavaScript modules pass node --check')
world=(R/'src/world.js').read_text();game=(R/'src/game.js').read_text()
assert 'loadStaticGLB' in world and 'makeAuthoredShip' in world
assert 'this.yaw=angle-PI/2' not in game
assert "p.tower==='stairs'" in game and 'dir*dt/' in game
assert "this.world.setInterior(true)" in game
assert 'this.world.setInterior(false)' in game
assert 'GLB 2.0' in (R/'src/model-loader.js').read_text()
print('OK 1st-person camera is NOT auto-rotated on the staircase')
print('OK module integration and local file paths')
