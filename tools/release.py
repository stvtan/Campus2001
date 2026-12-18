"""Nostovia public walking release. Offline commands have no path to an upload."""
import argparse
import hashlib
import io
import http.client
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
import zipfile

import cloudbase
from site_build import ROOT, SITE, VERSION, SCENE, sha, compose, require, audit

OUT = ROOT/'release'
DIST = OUT/'dist'
SITE_ID = 'nostovia-d1gyd3gtq905d8f0a'
HOST = SITE_ID+'-1564403819.tcloudbaseapp.com'
URL = 'https://'+HOST+'/'
PATH = '/'
RECORDS = OUT/'archives'
ALLOWED = re.compile(r'index\.html|campus-[a-f0-9]{20}\.bin|walk-[a-f0-9]{20}\.js')


def now():
    return datetime.now(timezone.utc).isoformat()


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT, text=True).strip()


def validate(files):
    require(len(files) == 3 and all(ALLOWED.fullmatch(k) for k in files)
            and 'index.html' in files, '发布清单必须只有入口、脚本和资源包')
    page = files['index.html'].decode()
    for prefix, ext in [('walk-', '.js'), ('campus-', '.bin')]:
        names = [n for n in files if n.startswith(prefix)]
        require(len(names) == 1, '缺少依赖 '+prefix)
        key = names[0]
        require(key == prefix+sha(files[key])[:20]+ext and key in page, '依赖校验失败 '+key)
    audit(page+files[next(n for n in files if n.endswith('.js'))].decode())
    require(sum(map(len, files.values())) < 7500000, '总体积超过本期上限')


def read_dir(base):
    require(base.is_dir() and not base.is_symlink(), '目录异常')
    entries = list(base.iterdir())
    require(all(p.is_file() and not p.is_symlink() and p.stat().st_size < 6000000
                and ALLOWED.fullmatch(p.name) for p in entries), '有意外文件、子目录或符号链接')
    files = {p.name:p.read_bytes() for p in entries}
    validate(files)
    return files


def archive(files):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf,'w') as z:
        for name, blob in sorted(files.items()):
            info = zipfile.ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, blob, compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)
    return buf.getvalue()


def manifest(files):
    return {k:{'bytes':len(b),'sha256':sha(b),'md5':hashlib.md5(b).hexdigest()}
            for k,b in sorted(files.items())}


def unpack(path, digest):
    require(path.is_file() and not path.is_symlink() and path.stat().st_size < 8000000
            and sha(path.read_bytes()) == digest, '压缩包不匹配')
    with zipfile.ZipFile(path) as z:
        require(len(z.infolist()) == 3 and all(ALLOWED.fullmatch(i.filename) and i.file_size < 6000000
                for i in z.infolist()), '归档路径或文件异常')
        files = {k:z.read(k) for k in z.namelist()}
    validate(files)
    return files


def record_path(key):
    require(re.fullmatch(r'v\d+-web\.\d+-[0-9a-f]{16}', key), '版本参数非法')
    return RECORDS/(key+'.archive')


def load(key):
    path = record_path(key)
    report = json.loads(path.with_suffix('.json').read_text('utf8'))
    require(report['version']+'-'+report['zip_sha256'][:16]==key, '版本标识异常')
    files = unpack(path.with_suffix('.zip'), report['zip_sha256'])
    require(manifest(files)==report['files'], '归档清单不一致')
    require(('name="nostovia" content="'+report['version']+'"').encode() in files['index.html'],
            '归档版本与入口不一致')
    return report, files


def install_local(files, dest):
    validate(files)
    if dest.exists() and any(dest.iterdir()):
        prev = read_dir(dest)
        if prev == files:
            return
        # Retain the previous verified local build, never clear a user directory.
        keep = dest.parent/'previous'
        keep.mkdir(exist_ok=True)
        dest.rename(keep/now().replace(':','-'))
    dest.mkdir(exist_ok=True)
    require(not dest.is_symlink(), '目标不能是符号链接')
    for k in sorted(files,key=lambda k:k=='index.html'):
        with (dest/k).open('xb') as f:
            f.write(files[k])
    require(read_dir(dest)==files, '目录复查失败')


def build():
    require(not OUT.is_symlink() and not DIST.is_symlink() and not RECORDS.is_symlink(), '构建目录异常')
    files, assets = compose()
    validate(files)
    zip_bytes = archive(files)
    key = VERSION+'-'+sha(zip_bytes)[:16]
    path = record_path(key)
    RECORDS.mkdir(parents=True,exist_ok=True)
    info = dict(version=VERSION, time=now(), git=git('rev-parse','HEAD'), scene=SCENE,
                changes=git('status','--short','--','src','tools','assets').splitlines(),
                files=manifest(files), total=sum(map(len,files.values())),
                zip_sha256=sha(zip_bytes), zip_bytes=len(zip_bytes), assets=assets)
    report = path.with_suffix('.json')
    if not report.exists():
        with path.with_suffix('.zip').open('xb') as z:
            z.write(zip_bytes)
        report.write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n','utf8')
    saved, data = load(key)
    require(files==data, '不能覆盖同名历史归档')
    install_local(files, DIST)
    (OUT/'current.txt').write_text(key+'\n','ascii')
    print('归档',key, 'ZIP SHA-256',saved['zip_sha256'])


def current():
    return (OUT/'current.txt').read_text('ascii').strip()


def check():
    report, files = load(current())
    require(read_dir(DIST)==files, '目录与归档不一致')
    reference, rows = compose()
    require(reference==files and rows==report['assets'], '当前源文件或清单和产物不一致，请重建')
    script = next(b for k,b in files.items() if k.endswith('.js'))
    subprocess.run(['node',str(SITE/'test-motion.cjs')],input=script,check=True)
    print('发布清单',current(),report['total'],'bytes')
    for k,v in report['files'].items():
        print(k,v['bytes'],v['sha256'])
    return report, files


def target(eid, path):
    require(eid==SITE_ID and path==PATH, '环境 ID 或静态托管根路径不匹配')


def public_files(report, inventory_tags=None):
    # Multipart ETags are opaque. Validate bytes, and pin the response to the
    # object seen by the control plane when planning a write.
    tags = {}
    for name, item in report['files'].items():
        if inventory_tags is not None and name not in inventory_tags:
            continue
        conn = http.client.HTTPSConnection(HOST, timeout=30)
        try:
            conn.request('GET','/'+name,headers={'Accept-Encoding':'identity','Cache-Control':'no-cache'})
            response = conn.getresponse()
            tag = (response.getheader('ETag') or '').strip('"').lower()
            require(response.status == 200, '未取得线上文件 '+name)
            if inventory_tags is not None:
                require(tag and tag == inventory_tags[name], '源站与 CDN 版本不一致，等待缓存更新 '+name)
            content = response.read(120001 if name=='index.html' else item['bytes']+1)
            if sha(content) != item['sha256']:
                require(inventory_tags is not None and name == 'index.html','线上 SHA-256 不符 '+name)
                # An older entry is allowed only in the plan. The --previous
                # archive must match independently before any write.
                tags[name] = sha(content)
            else:
                tags[name] = item['sha256']
        finally:
            conn.close()
    return tags


def inventory(cloud):
    target(cloud.get('id'),PATH)
    require(cloud.get('region')=='ap-shanghai' and cloud.get('name')=='nostovia'
            and cloud.get('domain')==HOST and cloud.get('hosting')=='online'
            and cloud.get('index')=='index.html' and 'files' in cloud,'云端环境或静态托管未核实')
    remote = {}
    for row in cloud['files']:
        key=row['key']
        if key.startswith(('__auth/','cloud-admin/')):
            continue
        require(ALLOWED.fullmatch(key) and key not in remote, '存在未知文件，停止发布')
        remote[key]=str(row['eTag']).strip('"').lower()
    return remote


def live_hashes(report):
    return public_files(report,inventory(cloudbase.inspect()))


def plan(report, remote):
    changes={k:('新增' if k not in remote else '相同' if remote[k]==v['sha256'] else '覆盖')
             for k,v in report['files'].items()}
    print('上海',SITE_ID,URL,'保留系统目录及旧依赖')
    print(changes,'变更字节',sum(report['files'][k]['bytes'] for k,v in changes.items() if v!='相同'))
    return changes


def drill():
    report, files = check()
    def deny(fn):
        try:
            fn()
        except ValueError:
            return
        raise ValueError('拦截试验失败')
    for eid, path in [('',PATH),('bad',PATH),(SITE_ID,'../'),(SITE_ID,'/upload')]:
        deny(lambda:target(eid,path))
    deny(lambda:validate({n:b for n,b in files.items() if n!='index.html'}))
    deny(lambda:validate(dict(files,extra=b'private')))
    deny(lambda:unpack(record_path(current()).with_suffix('.zip'),'0'*64))
    with tempfile.TemporaryDirectory(dir=OUT) as tmp:
        dest=Path(tmp)/'dist'
        install_local(files,dest)
        other=dict(files)
        other['index.html']=other['index.html'].replace(VERSION.encode(),b'local-drill')
        require(other!=files,'缺少版本号')
        install_local(other,dest)
        require(read_dir(dest)!=files,'切换失败')
        install_local(load(current())[1],dest)
        require(read_dir(dest)==files,'本地回退失败')
    print('通过 · 环境、越界、缺入口、混入文件、错误摘要拦截，临时目录切版与恢复')


def browser(url, version, full=False, compare=False):
    subprocess.run(['node',str(SITE/'verify.cjs'),url,version,'full' if full else 'smoke',
                    *(['--compare'] if compare else [])],cwd=ROOT,check=True)


def serve(files, port=0):
    # Return only the three verified files. Don't let an old mtime cause a
    # stale 304 on index.html when switching to an older archive.
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            self.respond(True)

        def do_HEAD(self):
            self.respond(False)

        def respond(self, body):
            path = self.path.split('?',1)[0]
            name = 'index.html' if path=='/' else path[1:]
            if not path.startswith('/') or name not in files:
                self.send_error(404)
                return
            blob = files[name]
            self.send_response(200)
            self.send_header('Content-Type',{'.js':'text/javascript','.bin':'application/octet-stream',
                                              '.html':'text/html; charset=utf-8'}[Path(name).suffix])
            self.send_header('Content-Length',str(len(blob)))
            self.send_header('Cache-Control','no-store' if name=='index.html' else 'public, max-age=31536000, immutable')
            self.end_headers()
            if body:
                self.wfile.write(blob)

    return ThreadingHTTPServer(('127.0.0.1',port),Handler)


def preflight(files, version, compare=False):
    with serve(files) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            browser('http://127.0.0.1:%d/' % server.server_port, version, True, compare)
        finally:
            server.shutdown()
            thread.join()


def deploy(args, rollback):
    target(args.env_id,args.path)
    report, files = load(args.version) if rollback else check()
    require(args.sha256==report['zip_sha256'],'已确认的 ZIP 摘要不一致')
    preflight(files, report['version'])
    live=live_hashes(report)
    actions=plan(report,live)
    require(not any(k!='index.html' and v=='覆盖' for k,v in actions.items()),'远端同名资源有差异')
    if 'index.html' in live:
        require(args.previous and load(args.previous)[0]['files']['index.html']['sha256']==live['index.html'],
                '必须指定与现网入口一致的上个已验证版本')
    if all(v == '相同' for v in actions.values()):
        verify_remote(report)
        return
    # Use only checked archive bytes. Do not pass mutable work trees to the CLI.
    with tempfile.TemporaryDirectory(dir=OUT) as tmp:
        dest=Path(tmp)/'dist'
        install_local(files,dest)
        require(read_dir(dest)==files,'发布快照变化')
        res=cloudbase.command('hosting','deploy',str(dest),'-e',SITE_ID,'--region','ap-shanghai',
                              '--verify','--entry','index.html','--retry-count','1')
        require(res.returncode==0,'CLI 上传或校验未完成，先检查远端，禁止盲目重发')
    verify_remote(report)


def verify_remote(report):
    public_files(report)
    print('公网全部文件 SHA-256 与归档一致')
    browser(URL, report['version'],full=True)
    with (OUT/'verified.jsonl').open('a',encoding='utf8') as f:
        f.write(json.dumps(dict(at=now(),host=HOST,archive=report['zip_sha256'],git=report['git']))+'\n')


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('action',choices='build check preview test plan drill deploy verify rollback'.split())
    parser.add_argument('--version')
    parser.add_argument('--env-id',default=os.environ.get('NOSTOVIA_ENV_ID',''))
    parser.add_argument('--path',default='/')
    parser.add_argument('--sha256')
    parser.add_argument('--previous')
    parser.add_argument('--live', action='store_true')
    parser.add_argument('--apply', action='store_true')
    parser.add_argument('--compare', action='store_true',help='test 时对比本地开发版的四个相同机位')
    args=parser.parse_args()
    a=args.action
    if a=='build':
        build()
    elif a=='check':
        check()
    elif a=='preview':
        _, files = check()
        with serve(files,8787) as server:
            print('http://127.0.0.1:8787/ · 已验证快照，重建后需重新启动')
            server.serve_forever()
    elif a=='test':
        report, files = check()
        preflight(files,report['version'],compare=args.compare)
    elif a=='drill':
        drill()
    elif a=='verify':
        if args.env_id or args.path!=PATH:
            target(args.env_id,args.path)
        verify_remote(load(args.version or current())[0])
    elif a=='plan' or (a=='rollback' and not args.apply):
        if args.env_id or args.path!=PATH or args.live:
            target(args.env_id,args.path)
        report = (load(args.version) if a=='rollback' else check())[0]
        if not args.live:
            print('离线预演，以下按目标没有同名文件估计，现网覆盖情况待实时核对')
        plan(report,live_hashes(report) if args.live else {})
    else:
        require(args.apply,'实际发布需要 --apply')
        deploy(args,a=='rollback')


if __name__=='__main__':
    try:
        main()
    except (ValueError, TypeError, KeyError, OSError, subprocess.SubprocessError, zipfile.BadZipFile) as e:
        sys.exit('停止 · '+str(e))
