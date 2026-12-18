#!/usr/bin/env python3
"""Regenerate just the short-range front-wing AO sidecar in an isolated build."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import time

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent


def main():
    parser = argparse.ArgumentParser(description="按当前前院网格重新计算接触阴影")
    parser.add_argument("--check", action="store_true", help="只校验，不写入资产")
    args = parser.parse_args()
    start = time.monotonic()
    target = ROOT / "assets/38.bin"
    with tempfile.TemporaryDirectory(prefix="campus-ao-") as temp:
        stage = Path(temp)
        (stage / "src").symlink_to(ROOT / "src", target_is_directory=True)
        (stage / "assets").mkdir()
        shutil.copyfile(ROOT / "assets/36.bin", stage / "assets/36.bin")
        def run(*command):
            subprocess.run(command, cwd=stage, check=True)
        run("node", TOOLS / "court-sample.cjs")
        run(os.environ.get("CXX", "c++"), "-std=c++17", "-pthread", "-O3",
            TOOLS / "court-ao.cpp", "-o", stage / "bake")
        run(stage / "bake")
        run("node", TOOLS / "pack-court.cjs")
        blob = (stage / "assets/38.bin").read_bytes()
        print(f"前院接触阴影共 {len(blob):,} 字节，用时 {time.monotonic()-start:.1f} 秒")
        if target.exists() and target.read_bytes() == blob:
            print("与现有贴图一致，文件未变")
        elif args.check:
            raise SystemExit("本次生成的 38.bin 与现有文件不同，未写入")
        else:
            with tempfile.TemporaryDirectory(dir=target.parent) as output:
                new = Path(output) / target.name
                new.write_bytes(blob)
                new.replace(target)
            print("已更新 assets/38.bin，请重新打包并走查变动区域")


if __name__ == "__main__":
    main()
