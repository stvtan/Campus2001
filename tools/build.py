#!/usr/bin/env python3
"""Assemble the offline campus viewer with Python 3.9+ and no dependencies."""
import argparse, base64, json, re, shutil, subprocess, sys, time, zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT/'src'
SCENE_VERSION = 48
ASSETS = ROOT/'assets'
ORIGINAL = ROOT/'original'/'Campus2001-v24-Lite.html'
EXT = ['.jpg', '.png', '.webp', '.bin']
ALPHABET = ''.join(chr(x) for x in range(33,125) if x != 60)
PAIRS = [ALPHABET[i%91] + ALPHABET[i//91] for i in range(8192)]

def pack(blob):
    v = bits = 0
    out = []
    for value in blob:
        v |= value << bits
        bits += 8
        if bits >= 13:
            out.append(PAIRS[v & 8191])
            bits -= 13
            v >>= 13
    if bits:
        out.append(PAIRS[v])
    return ''.join(out)

def unpack(text):
    table = {c:i for i,c in enumerate(ALPHABET)}
    data = bytearray()
    v = bits = 0
    for a,b in zip(text[::2],text[1::2]):
        v |= (table[a]+91*table[b]) << bits
        bits += 13
        while bits >= 8:
            data.append(v & 255)
            v >>= 8
            bits -= 8
    return bytes(data)

def read_sources(neutral=False):
    order = [s.strip() for s in (SRC/'order.txt').read_text('utf8').splitlines()
             if s.strip() and not s.startswith('#')]
    if len(set(order)) != len(order) or set(order) != {f.relative_to(SRC).as_posix() for f in SRC.rglob('*.js')}:
        raise ValueError('src/order.txt 与源文件不一致，请检查漏项和重复项')
    js = b''.join((SRC/name).read_bytes() for name in order)
    if neutral:
        key = b'vBake.x>0.0?texture2D(indirectMap,vBake).r:.886'
        if js.count(key) != 1:
            raise ValueError('请检查 materials.js 中的间接光采样表达式')
        js = js.replace(key, b'.886')
    files = sorted(f for f in ASSETS.iterdir() if f.suffix in EXT)
    if [f.stem for f in files] != ['%02d'%i for i in range(len(files))] or len(files)<37:
        raise ValueError('assets 的编号须从 00 开始连续排列')
    items = [(EXT.index(f.suffix),f.read_bytes()) for f in files]
    if items[5][0]!=3 or items[36][0]!=3 or len(items[36][1])!=60842*8 or any(not blob for _,blob in items):
        raise ValueError('请检查 05.bin、36.bin 和资源文件长度')
    return js,items

def page_template(css):
    page = (SRC/'index.html').read_text('utf8')
    cover = base64.b64encode((SRC/'gate.avif').read_bytes()).decode('ascii')
    css = css.replace('{{COVER}}',cover)
    return page.replace('{{VERSION}}',str(SCENE_VERSION)).replace('{{STYLE}}',css)

def assemble(js,items):
    comp = zlib.compressobj(6,zlib.DEFLATED,-15)
    raw = b''.join(blob for _,blob in items) + comp.compress(js)+comp.flush()
    sizes = json.dumps([[t,len(b)] for t,b in items],separators=(',',':'))
    loader = (SRC/'loader.js.in').read_text('utf8')
    for k,v in [('SIZES',sizes),('BYTES',len(raw)),('SCRIPT_SIZE',len(js))]:
        loader = loader.replace('{{'+k+'}}',str(v))
    return page_template((SRC/'style.css').read_text('utf8')).replace('{{LOADER}}',loader).replace('{{BANK}}',pack(raw))

def verify(page,js,items):
    bank = page.split('type="application/x-campus">',1)[1].split('</script>',1)[0]
    tail = page.rsplit('function unpack(s,n)',1)[1]
    n = int(re.search(r'unpack\(bank.textContent,(\d+)\)',tail)[1])
    data = unpack(bank)[:n]
    sizes = json.loads(re.search(r'of (\[\[.*?\]\])',tail)[1])
    if len(data)!=n or sizes!=[[t,len(b)] for t,b in items]:
        raise ValueError('资源表或总长度与源码不符')
    offset=0
    for i,(_,b) in enumerate(items):
        if data[offset:offset+len(b)] != b:
            raise ValueError('资源 %02d 内容不符'%i)
        offset+=len(b)
    if zlib.decompress(data[offset:],-15)!=js or 'inflate(data.subarray(p),%d)'%len(js) not in tail:
        raise ValueError('场景代码不符')
    return page.replace(bank,'BANK',1).replace('unpack(bank.textContent,%d)'%n,'unpack(bank.textContent,N)')

def build(args):
    js,items = read_sources(args.neutral)
    if shutil.which('node'):
        subprocess.run(['node','--check','-'],input=js,check=True)
    else:
        print('未找到 Node.js，略过 JS 语法检查')
    page = assemble(js,items)
    if args.verify or args.baseline:
        normalized = verify(page,js,items)
        print('打包往返校验通过，%d 字节 JavaScript，%d 个资源'%(len(js),len(items)))
        if args.baseline:
            if normalized != verify(ORIGINAL.read_text('utf8'),js,items):
                raise ValueError('页面或解包逻辑与 V24 原件不同')
            print('V24 原件对照通过，页面、解包逻辑、场景代码、资源内容均一致')
    out = ROOT/'dist'/('Campus2001-neutral.html' if args.neutral else 'Campus2001.html')
    out.parent.mkdir(exist_ok=True)
    tmp=out.with_suffix('.tmp')
    tmp.write_bytes(page.encode('utf8'))
    tmp.replace(out)
    print('已生成',out,flush=True)

def state():
    return sorted((str(p),p.stat().st_mtime_ns,p.stat().st_size) for d in (SRC,ASSETS)
                  for p in d.rglob('*') if p.is_file())

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify',action='store_true',help='从产物反解并逐项校验')
    parser.add_argument('--watch',action='store_true',help='监视源码和资产，保存后重建，浏览器手动刷新')
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--baseline',action='store_true',help='仅在首次迁移时与原版 V24 对照')
    mode.add_argument('--neutral',action='store_true',help='生成关闭预烘焙间接光采样的调试页面')
    args=parser.parse_args()
    try:
        last=None
        while True:
            current=state()
            if last!=current:
                last=current
                try:
                    build(args)
                except Exception as e:
                    if not args.watch:
                        raise
                    print('构建失败，保留上次输出',e,file=sys.stderr)
            if not args.watch:
                break
            time.sleep(.65)
    except KeyboardInterrupt:
        pass
