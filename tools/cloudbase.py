"""CloudBase 3.10.1 read-only inspection. Never initialize hosting."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
HOME = ROOT / "private/nostovia-home"
REPORT = ROOT / "private/nostovia-cloud.json"
CLI = ROOT / "private/nostovia-cli/node_modules/@cloudbase/cli/bin/tcb"
REGION = "ap-shanghai"


def command(*args, interactive=False):
    HOME.mkdir(mode=0o700, parents=True, exist_ok=True)
    if not CLI.is_file():
        raise ValueError("请先按 DEPLOYMENT.md 安装本地 CloudBase CLI")
    env = dict(os.environ, HOME=str(HOME), USERPROFILE=str(HOME))
    return subprocess.run(["node", str(CLI), *args], cwd=HOME, env=env, text=True,
                          stdin=None if interactive else subprocess.DEVNULL,
                          capture_output=not interactive, timeout=420 if interactive else 90)


def query(*args):
    p = command(*args, "--region", REGION, "--json")
    for raw in (p.stdout, p.stderr):
        try:
            out = json.loads(raw)
        except ValueError:
            continue
        if isinstance(out, dict) and "error" in out:
            code = str(out["error"].get("code", "ERROR"))
            raise ValueError(code if re.fullmatch("[A-Za-z0-9_-]+", code) else "CLI ERROR")
        if p.returncode:
            break
        if isinstance(out, dict) and (out.get("meta") or {}).get("hasMore"):
            raise ValueError("环境列表未完整返回")
        return out.get("data", out) if isinstance(out, dict) else out
    raise ValueError("CLI 未成功返回 JSON，请检查网络和腾讯云登录状态")


def inspect():
    if "3.10.1" not in command("-v").stdout:
        raise ValueError("CLI 版本变化，请重新核对命令")
    rows = query("env", "list", "--limit", "100")
    if not isinstance(rows, list) or len(rows) >= 100:
        raise ValueError("上海环境列表需进一步核对")
    found = []
    for row in rows:
        eid = row["EnvId"]
        if not re.fullmatch("[a-zA-Z0-9_-]+", eid):
            raise ValueError("环境 ID 格式异常")
        info = query("env", "detail", "-e", eid)
        if info.get("Alias") == "nostovia":
            if info.get("EnvId") != eid or info.get("Region", REGION) != REGION:
                raise ValueError("环境 ID 或地域不一致")
            found.append((row, info))
    if len(found) != 1:
        raise ValueError("上海名称为 nostovia 的可见环境数为 %d，暂停发布" % len(found))
    bill, info = found[0]
    eid = info["EnvId"]
    result = {"checked": datetime.now(timezone.utc).isoformat(), "id": eid, "region": REGION,
              "name": info["Alias"], "status": info.get("Status"),
              "package": bill.get("PackageName") or info.get("PackageName"),
              "expiry": bill.get("ExpireTime") or bill.get("EndTime") or info.get("ExpireTime")}
    try:
        detail = query("hosting", "detail", "-e", eid)
        result.update(hosting=detail["status"], domain=detail.get("cdnDomain"), index=detail.get("indexDocument"))
        if result["hosting"] == "online":
            files = query("hosting", "list", "-e", eid)
            if not isinstance(files, list):
                raise ValueError("目录未完整返回")
            result["files"] = [{k: f[k] for k in ("key", "size", "eTag")} for f in files]
    except ValueError as e:
        result["hosting_check"] = str(e)
    try:
        usage = query("env", "usage", "-e", eid)
        if isinstance(usage, dict):
            result["usage"] = {k: v for k, v in usage.items()
                               if re.search(r"point|credit|balance", k, re.I) and isinstance(v, (int, float))}
    except ValueError as e:
        result["usage_check"] = str(e)
    return result


if __name__ == "__main__":
    os.umask(0o077)
    try:
        if sys.argv[1:] == ["login"]:
            if command("login", interactive=True).returncode:
                sys.exit("授权未完成，请勿输入永久密钥。")
        elif sys.argv[1:] != ["inspect"]:
            sys.exit("python3 tools/cloudbase.py login | inspect")
        result = inspect()
        REPORT.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf8")
        print("只读核对完成", result["name"], result["region"], result.get("hosting", result.get("hosting_check")))
    except (ValueError, OSError, KeyError, TypeError, subprocess.TimeoutExpired) as e:
        sys.exit("只读核对中止 · " + str(e))
