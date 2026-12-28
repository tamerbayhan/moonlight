from pathlib import Path
import re
root=Path(__file__).resolve().parent.parent
assert (root/'index.html').exists()
js=list((root/'src').glob('*.js'))
assert len(js)==11, f'JS modülleri eksik: {len(js)}'
for f in js:
 t=f.read_text()
 for name in re.findall(r'from\s+[\'"](\./[^\'\"]+)[\'\"]',t):
  assert (f.parent/name).exists(),(f,name)
for name in ['limestone','slate','plaster','cliff','timber','sail','roof','sand']:
 for suf,ext in [('albedo','jpg'),('normal','png'),('roughness','jpg')]:
  assert (root/f'assets/textures/{name}_{suf}.{ext}').exists(),name
for fn in ['BASLAT_WINDOWS.bat','BASLAT_MAC_LINUX.sh','tools/baslat.ps1','styles.css']:
 assert (root/fn).exists(),fn
print('PASS: 11 JS modülü, 24 yerel PBR haritası, başlatıcılar ve bütün import dosyaları.')
