"""Rebuild a trusted campus tag without switching branches or writing into src/."""
import argparse
import hashlib
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def build_tag(version, legacy=False):
    tag = 'study-v35' if version == 35 else f'campus-v{version}'
    ref = f'refs/tags/{tag}'
    commit = subprocess.run(
        ['git', 'rev-parse', '--verify', '--quiet', f'{ref}^{{commit}}'],
        cwd=ROOT, capture_output=True, text=True)
    if commit.returncode:
        raise SystemExit(f'找不到 {tag}，可先运行 git fetch origin --tags，再用 git tag -l 核对版本。')
    sha = commit.stdout.strip()
    folder = 'CourtyardStudy' if version == 35 else f'V{version}'
    out = ROOT / 'dist' / (f'{folder}/Campus2001.html' if legacy else 'History.html')
    with tempfile.TemporaryDirectory(prefix='campus-preview-') as tmp:
        base = Path(tmp)
        archive = base / 'source.zip'
        subprocess.run(['git', 'archive', '--format=zip', '-o', str(archive), sha,
                        'src', 'assets', 'tools/build.py'], cwd=ROOT, check=True)
        with zipfile.ZipFile(archive) as files:
            files.extractall(base)
        # Build with that tag's own packer, including its round-trip checks.
        subprocess.run([sys.executable, 'tools/build.py', '--verify'],
                       cwd=base, check=True, stdout=subprocess.DEVNULL)
        page = (base / 'dist/Campus2001.html').read_bytes()
    if legacy and out.exists():
        if out.read_bytes() != page:
            raise SystemExit(f'{out} 已有不同内容，未覆盖。请改用默认的 History.html。')
    else:
        out.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=out.parent, delete=False) as staged:
            staged.write(page)
        Path(staged.name).replace(out)
    print(tag, sha[:10], hashlib.sha256(page).hexdigest(), out)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='从本项目版本标签构建历史单页。默认更新 dist/History.html。')
    parser.add_argument('version', type=int, help='版本号，例如 39。35 对应独立试样。')
    parser.add_argument('--legacy', action='store_true', help='按旧版对照工具要求恢复对应的版本目录入口。')
    args = parser.parse_args()
    build_tag(args.version, args.legacy)
