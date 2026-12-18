#!/usr/bin/env python3
"""Build only the private Pages static directory. Never deploy or alter CloudBase."""
import hashlib
import re
import subprocess

import build
import site_build as web

ROOT = build.ROOT
DEST = ROOT / 'private' / 'nostovia-pages' / 'dist'
HEADERS = b"""/*
  Cache-Control: private, no-store
  X-Robots-Tag: noindex, nofollow, noarchive
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
"""


def full_page():
    order = (build.SRC / 'order.txt').read_text().split()
    web.require([f for f in order if f not in web.DEV] == web.FILES['scripts']
                and web.DEV.issubset(order), '请核对场景和装备模块清单')
    for name in order + ['index.html', 'style.css', 'loader.js.in', 'gate.avif']:
        src = build.SRC / name
        web.require(not src.is_symlink() and build.SRC in src.resolve().parents, '禁止链接源文件')
    for name, digest in [('gate.avif', web.FILES['gate.avif']), ('vendor/three.r160.min.js', web.THREE)]:
        web.require(web.sha((build.SRC / name).read_bytes()) == digest, '未核准的依赖 ' + name)

    # Retain the offline viewer’s controls, firing, sound and animations.
    # Package only the visible part of the gate photo and remove EXIF.
    raw, rows = web.media()
    items, offset = [], 0
    for row in rows:
        end = offset + row['bytes']
        items.append((build.EXT.index('.' + row['kind']), raw[offset:end]))
        offset = end
    js, original = build.read_sources()
    web.require(len(items) == len(original) and offset == len(raw), '资源表不符')
    js = web.one(js.decode(), 'art.image,690,140,390,435', 'art.image,0,0,390,435')
    subprocess.run(['node', '--check', '-'], input=js.encode(), check=True)
    page = build.assemble(js.encode(), items)
    page = web.one(page, '<meta charset="utf-8">', '<meta charset="utf-8">\n'
                   '<meta name="robots" content="noindex,nofollow,noarchive">\n'
                   '<link rel="icon" href="data:,">')
    code = build.verify(page, js.encode(), items) + '\n' + js
    for marker in ['KeyG', 'KeyR', 'PAC-9', 'weapon:fire', 'showActors(false)',
                   'id="equip"', 'id="practiceHud"', 'The MIT License']:
        web.require(marker in code, '缺失功能或许可 ' + marker)
    urls = set(re.findall(r"""https?://[^\s"'<>]+""", code))
    web.require(not urls - {'https://polyhaven.com/', 'http://www.w3.org/1999/xhtml',
                'https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733.'},
                '存在未核准外链')
    web.require(not re.search(r'/Users/|/private/|BEGIN [A-Z ]*PRIVATE KEY|AKID\w{15}|'
                              r'(?:secretKey|access_token|api[_-]?key)\s*[:=]|github_pat_|'
                              r'ghp_\w{24}|[\w.+-]+@[\w.-]+\.\w{2,}|sourceMappingURL', code, re.I),
                '检测到本机路径、源码映射或疑似敏感信息')
    print(f'V{build.SCENE_VERSION} · {len(items)} 项资源 · 完整漫游及空校练习 · 打包往返通过')
    return page.encode()


def main():
    expected = {'index.html': full_page(), '_headers': HEADERS}
    web.require(DEST.resolve() == DEST, '目标路径包含链接')
    DEST.mkdir(parents=True, exist_ok=True)
    for entry in DEST.iterdir():
        web.require(entry.name in expected and entry.is_file() and not entry.is_symlink(),
                    '请检查发布目录中的意外文件或链接')
    for name, data in expected.items():
        web.require(len(data) <= 25 * 1024 * 1024, '单文件超过 Pages 上限')
        path = DEST / name
        path.write_bytes(data)
        web.require(path.read_bytes() == data, '写入校验失败')
        print(name, len(data), hashlib.sha256(data).hexdigest())
    print(DEST)


if __name__ == '__main__':
    main()
