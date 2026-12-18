# Nostovia 校园漫步的构建与发布

2026-12-18 首次测试发布已完成。[云端记录和维护](OPERATIONS.md) · [验收与费用](PERFORMANCE.md) · [技术路线](PROJECT_VISION.md)

## 从工程根目录运行

以下路径相对 Git 仓库 Campus2001。普通离线开发继续使用原命令。实测 macOS 26.6.2、Python 3.12.4、Node.js 25.5.0、npm 11.21.1 和本机 Chrome。Windows 可用 `py -3` 替换 `python3`，确保 Git、Node、Chrome 可用。Windows 尚未实机验证。在线构建另需锁文件中的 sharp 0.34.5 和 Playwright 1.57.0。

```sh
python3 tools/build.py --verify
node tools/check.cjs
npm ci --prefix tools/site --no-audit --no-fund
python3 tools/release.py build
python3 tools/release.py check
python3 tools/release.py test --compare
python3 tools/release.py drill
python3 tools/release.py plan
python3 tools/release.py preview
```

- 开发版在 `dist/Campus2001.html`，保留完整调试与实验内容。在线版在 `release/dist/`。预览仅在 [本机 8787](http://127.0.0.1:8787/) 提供已校验的三个文件，重建后重新启动。用 Ctrl+C 结束。如端口已占用，先使用已启动的预览。
- `test` 在随机本地端口启动临时静态服务，运行键盘、路径、触控模拟、无 WebGL 和缺文件测试。`--compare` 另需先生成同版本离线页。Chrome 必须有可用 WebGL。不同显卡上画面哈希变化需人工核对。
- 本次受限环境中，组合命令的端口监听或 DNS 受限。实际通过独立命令 `python3 -m http.server 8787 --bind 127.0.0.1 --directory release/dist` 和 Playwright CLI 运行同一份 `tools/site/browser.js` 与 `compare.js`，并以 HTTPS GET 逐文件核对。不能将单项验收当作整套 CLI 已联调。
- `build` 核对脚本顺序、第三方库和每份输入哈希。从同一场景生成入口、带哈希的脚本及资源包。脚本用 SRI，资源在解析前校验 SHA-256。
- `check` 重新组装并逐字节比对目录、存档和 JSON 清单，再测移动。拒绝未核准的资源、符号链接、脚本顺序变化、开发功能、意外外链、敏感标记和超出本期体积上限的输出。变更资产先独立检查授权、文字、隐私和元数据，再人工更新 `tools/site/inputs.json`。
- `release/current.txt` 对应 `release/archives/<版本键>.zip` 和同名 JSON。清单含创建时间、场景提交、当时工作树变化、归档及逐文件摘要、资源类型和尺寸。ZIP 根层即网站。只将这三个静态文件部署到托管根路径。版本记录、依赖、归档、源码和素材原件不上传。构建输入有变化时更新 `tools/site_build.py` 的 VERSION 与 SCENE，保留旧归档。
- `drill` 在隔离目录验证 A → B → A，并拦截错误环境、路径、缺入口、多文件或错误摘要。`plan` 是空站假设下的本地预演，不能据此认定云端为空。普通安装、构建、预览、测试与 Git 推送都不触发云端发布。

## 腾讯云账号与只读核对

唯一已核实的目标是上海 `nostovia-d1gyd3gtq905d8f0a` 的静态托管根目录 `/`。使用腾讯云官方 [CloudBase CLI](https://docs.cloudbase.net/cli-v1/hosting/deploy)。为避免改动全局工具，单独安装在已忽略的 private 目录。首次如未登录，由账号本人在官方授权页完成确认。

```sh
npm install --prefix private/nostovia-cli --no-audit --no-fund @cloudbase/cli@3.10.1
node private/nostovia-cli/node_modules/@cloudbase/cli/bin/tcb hosting deploy --help
python3 tools/cloudbase.py inspect
python3 tools/cloudbase.py login
python3 tools/release.py plan --live --env-id nostovia-d1gyd3gtq905d8f0a
```

`login` 仅在需要授权时运行。包装器使用独立 HOME，检查上海环境列表、名称、完整 ID、托管状态、默认域名、入口和文件，并尝试读取套餐与用量。检查摘要在 `private/nostovia-cloud.json`。不导出 Cookie、验证码、密钥或完整响应。实际登录态、套餐、账号和备案以控制台为准。命令格式或返回字段变化、未知目录、环境不符、CDN 与文件列表的 ETag 不一致时停止写入。分片 ETag 只用于比对源站和 CDN，内容比对用 SHA-256。

## 发布与验证

1. 检查 [运维记录](OPERATIONS.md) 中最近一次正常归档和现网入口。核对资源点、有效期、现有目录和上传差异。保留 `__auth/`、`cloud-admin/` 和旧哈希文件。只在用户当次明确授权范围内写入。
2. 首次实测使用 [腾讯云静态托管](https://tcb.cloud.tencent.com/dev?envId=nostovia-d1gyd3gtq905d8f0a#/static-hosting?tab=file) 的文件管理。在根目录先传 `campus-*.bin`、`walk-*.js`，确认可用后传 `index.html`。本次根目录原无业务入口。再次发布有覆盖风险，必须先匹配上次入口。禁止上传工程根目录、ZIP、整个 release 或原始 dist。
3. 后续可在 CLI 登录和只读字段实测通过后执行以下操作。将示例参数替换为实际值。工具要求完整 SHA-256，核对临时快照及浏览器检查结果，使用 `hosting deploy --verify --entry index.html`。不使用清理参数。已有入口时必须匹配 `--previous`，真正空站首次部署才省略它。只读预演与本地验证通过后仍须核对目标。
4. `verify` 直接访问默认 HTTPS 地址，无需管理凭据，检查指定版本所有文件的 SHA-256 后用 Chrome 复测。成功后追加 `release/verified.jsonl`。若出现缓存不一致，先查响应头并等缓存更新，勿盲目重复部署。再用独立浏览器打开 [网站根地址](https://nostovia-d1gyd3gtq905d8f0a-1564403819.tcloudbaseapp.com/)，确认场景、行走、控制台和版本。

```sh
python3 tools/release.py deploy --env-id nostovia-d1gyd3gtq905d8f0a --sha256 NEW_ZIP_SHA256 --previous STABLE_KEY --apply
python3 tools/release.py verify --version v44-web.1-bd0eb8c69480f12a
```

## 回退与首次撤下

```sh
python3 tools/release.py rollback --version STABLE_KEY --live --env-id nostovia-d1gyd3gtq905d8f0a
python3 tools/release.py rollback --version STABLE_KEY --env-id nostovia-d1gyd3gtq905d8f0a --sha256 STABLE_ZIP_SHA256 --previous CURRENT_KEY --apply
python3 tools/release.py verify --version STABLE_KEY
```

默认只预演。回退以稳定归档为准，不从新源码重建旧版。恢复依赖后再重新上传旧首页，使入口有新的修改时间。保留新旧依赖直至入口缓存全部切换，至少保留上一稳定版本。回退后依旧核对完整摘要和漫步路线。

首次上线之前没有旧网站。若需撤下，先留存清单和线上证据，另行确认撤下范围。优先以简短维护页替代本站入口。如需完全撤下，逐一比对并仅移除这三个文件，确认 CDN 和浏览器缓存效果。维护页本身不会让旧资源立即失效。不要清空环境或删除系统目录。
