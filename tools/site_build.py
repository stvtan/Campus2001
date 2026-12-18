"""Build public walking assets from the shared scene. No developer page is copied."""
import base64
import hashlib
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT/'tools/site'
SRC = ROOT/'src'
VERSION = 'v45-web.1'
SCENE = 'campus-v45'
THREE = '865bdc6470930c4475334518c2a5173736e96da46d54c8b0e6eb189f57974841'
FILES = json.loads((SITE/'inputs.json').read_text('utf8'))
DEV = {'vendor/jimao-v1.js', 'engine/practice-view.js', 'controls/practice.js'}


def sha(b):
    return hashlib.sha256(b).hexdigest()


def require(value, reason):
    if not value:
        raise ValueError(reason)


def one(text, a, b=''):
    require(text.count(a) == 1, '请复查发布边界 '+a[:38])
    return text.replace(a, b)


def omit(text, start, end):
    i = text.index(start)
    return text[:i]+text[text.index(end, i+len(start)):]


def media():
    names = sorted(p.name for p in (ROOT/'assets').iterdir() if p.name != '.DS_Store')
    require(names == list(FILES['assets']), '资源缺失、重名或存在未审查资源')
    data = []
    for name in names:
        path = ROOT/'assets'/name
        require(not path.is_symlink() and path.is_file(), '不接受资源链接')
        raw = path.read_bytes()
        require(0 < len(raw) <= 2_000_000 and sha(raw) == FILES['assets'][name], '需复核资源 '+name)
        data.append(raw)
    textures = json.loads(subprocess.check_output(['node', str(SITE/'texture.cjs')]))
    data[0] = base64.b64decode(textures['relief'])
    # Drop the APP1 EXIF segment, keeping the original JPEG entropy stream.
    raw = data[7]
    i = raw.index(b'\xff\xe1')
    size = int.from_bytes(raw[i+2:i+4], 'big')
    require(raw[i+4:i+10] == b'Exif\0\0', '铺地元数据格式变化')
    data[7] = raw[:i]+raw[i+2+size:]
    rows = []
    for n, (name, blob) in enumerate(zip(names, data)):
        kind = 'webp' if not n else name.split('.')[1]
        require(b'Exif\0\0' not in blob and b'http://ns.adobe.com/xap/' not in blob, '纹理元数据')
        rows.append(dict(asset=f'{n:02}.{kind}', bytes=len(blob), sha256=sha(blob),
                         kind=kind, pixels=textures['dimensions'].get(name)))
    return b''.join(data), rows


def world():
    order = (SRC/'order.txt').read_text('utf8').split()
    require([x for x in order if x not in DEV] == FILES['scripts'], '场景模块清单变化')
    parts = []
    for name in FILES['scripts']:
        path = SRC/name
        require(not path.is_symlink() and SRC in path.resolve().parents and name not in DEV, '非法脚本路径')
        s = path.read_text('utf8')
        if name == 'vendor/three.r160.min.js':
            require(sha(s.encode()) == THREE, 'Three.js r160 校验失败')
        elif name == 'engine/core.js':
            s = one(s, "console.log('Campus geometry',selector,'triangles',groups.length,'batches')")
            s += '\n'+(SITE/'walker.js').read_text('utf8')
        elif name == 'world/gate-and-land.js':
            s = one(s, 'art.image,690,140,390,435', 'art.image,0,0,390,435')
        elif name == 'engine/lightmap.js':
            s = one(s.split('async function sendBake(){')[0], "typeof window.collectDaylight==='function'", 'false')
        elif name == 'buildings/lecture.js':
            s = omit(s, 'function setPassage(open)', 'function buildCrossing')
        elif name == 'controls/views.js':
            s = omit(s, ' if(i===8&&k===9){', ' if(i===2){const b=')
            s = one(s,'practice.equip(false);')
            s = one(s,'const equipped=practice.active&&!photo;')
            s = one(one(s,'if(equipped)practice.frame();'),'if(equipped)practice.render();')
            s = one(s,'jimao.settings.fov','walking.settings.fov')
        elif name == 'controls/walk.js':
            s = omit(s,'Object.assign(jimao.settings','const naturalMotion')
            s = one(s,'const naturalMotion', 'Object.assign(walking.tuning,pupilSize);\nconst naturalMotion')
            s = s.replace('jimao.', 'walking.')
            s = one(s, 'walker.invulnerable=true;')
            s = one(s,'fire:false,ads:false,')
            s = omit(s,'const playerEvents=', 'const walker=').replace('const walker=game.player=',
                'const game={input:movementInput,camera:new T.PerspectiveCamera(walking.settings.fov,1,.08,600),physics:{moveCapsule:campusStep}};\nconst walker=')
            s = one(s,'!practice.active&&')
            s = omit(s,' if(practice.active){','\n}\nfunction placeWalkingCamera')
            s = one(s,'camera roll and recoil belong to the imported player controller.', 'and camera roll belong to the walk controller.')
        elif name == 'controls/input.js':
            s = one(s,'practice.release();')
            s = one(s,"practice.active?'可按住右键拖动瞄准，按 Enter 开火':")
            s = one(s,'&&!(practice.active&&e.button===2)')
            s = one(s,'(practice.active?3:1)','1')
            s = s.replace('if(!practice.active)','')
            s = one(one(s,'&&!practice.active'),'||practice.active')
            s = one(s,'onload=async()=>{', 'async function startCampus(){')
            s = omit(s, '// Explicit study links', "if(location.hash==='#flag')")
            s = one(s,'else select(place,preview);','else select(0);')
        parts.append(s)
    js = ''.join(parts)
    subprocess.run(['node','--check','-'],input=js.encode(),check=True)
    return js.encode()


def template():
    page = (SRC/'index.html').read_text('utf8')
    css = (SRC/'style.css').read_text('utf8')
    css = omit(css, '/* Optional first-person practice.', '\n#duck{display:none')
    css = one(css, '#focusDot,')
    css = '\n'.join(line for line in css.splitlines() if '#focusDot' not in line and '.equipped' not in line)
    page = omit(page,'<div id="practiceHud">','<div id="lockBadge"')
    page = omit(page,'<button id="equip"','<button id="actors"')
    page = omit(page,'<p><strong>空校练习','<div class="adjust"')
    page = omit(page,'选「穿楼」可在','</p><h3>前院两端')
    page = one(page, '与瞄准动作')
    page = one(page,'<script id="campusPack" type="application/x-campus">{{BANK}}</script>')
    page = omit(page, '<title>', '</title>')
    page = one(page,'</title>', '<title>Nostovia · 贵阳实验二中 2001</title>\n<link rel="icon" href="data:,">')
    page = one(page,'<div id="loading">','<div id="loading" role="status">')
    return one(page, '{{STYLE}}', css)


def audit(text):
    bad = re.compile(r'practice|jimao|PAC-9|射击|瞄准|准星|开火|换弹|equipped|KeyG\b|KeyR\b|weapon|rifle_|focusDot|collectDaylight|封出口对照|sourceMappingURL|/Users/|[a-z]:\\Users\\|/private/|BEGIN [A-Z ]*PRIVATE KEY|AKID\w{15}|(?:secretKey|access_token|api[_-]?key)\s*[:=]|github_pat_|ghp_\w{24}|[\w.+-]+@[\w.-]+\.\w{2,}|(?<!\d)1[3-9]\d{9}(?!\d)',re.I)
    require(not bad.search(text),'含开发功能、本机路径或疑似敏感内容')
    allowed = {'https://polyhaven.com/', 'http://www.w3.org/1999/xhtml',
               'https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733.'}
    urls = set(re.findall(r"""https?://[^\s"'<>]+""",text))
    require(not urls-allowed,'未审查外链')
    require('The MIT License' in text and 'Copyright © 2010-2023 three.js authors' in text, '缺少许可')


def compose(version=VERSION):
    js = world()
    payload, rows = media()
    bundle = 'campus-'+sha(payload)[:20]+'.bin'
    runtime = 'walk-'+sha(js)[:20]+'.js'
    loader = (SITE/'loader.js.in').read_text('utf8')
    offline = (SRC/'loader.js.in').read_text('utf8')
    inflate = offline[offline.index('function inflate('):offline.index('try{\n const bank=')]
    kinds = ['jpg','png','webp','bin']
    opts = dict(INFLATE=inflate, MEDIA=bundle, SCRIPT=runtime, SIZE=len(payload), SHA=sha(payload),
                SRI='sha256-'+base64.b64encode(hashlib.sha256(js).digest()).decode(),
                SIZES=json.dumps([[kinds.index(a['kind']),a['bytes']] for a in rows]))
    for key, v in opts.items():
        loader = one(loader,'{{'+key+'}}',str(v))
    page = one(template(),'{{LOADER}}',loader)
    page = one(page,'<meta charset="utf-8">','<meta charset="utf-8">\n<meta name="nostovia" content="'+version+'">')
    page = one(page,'</head>',f'<link rel="preload" href="{runtime}" as="script" integrity="{opts["SRI"]}"></head>')
    # Browser preloads and the consuming script must share the same integrity metadata.
    audit(page+'\n'+js.decode())
    require(len(page.encode())<120000 and len(js)<1400000 and len(payload)<6000000, '发布大小超限')
    return {'index.html':page.encode(),runtime:js,bundle:payload},rows
