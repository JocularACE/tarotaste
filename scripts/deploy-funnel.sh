#!/usr/bin/env bash
set -euo pipefail

# 将 dist/pwa（单文件首页 + SW + manifest.json + 图标）同步到 Windows 主机 KLOCWRK，
# 挂到 Tailscale Funnel 标准 443 的 /tarotaste/ 子路径和 :10000 备用入口。
# 注意：绝不调用 tailscale funnel reset，不触碰 :443 根路径 (SNAP Bot) 与 :8443 (DSH Web)。

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
WIN_CMD="${HOME}/.local/bin/win"
REMOTE_DIR='C:\Users\jacec\Documents\tarotaste-pwa'
STAGE_ARCHIVE="/tmp/tarotaste-pwa-deploy.tar.gz"
PWA_DIR="$ROOT_DIR/dist/pwa"

if [ ! -x "$WIN_CMD" ]; then
  echo "ERROR: 找不到 win 命令: $WIN_CMD" >&2
  exit 1
fi

echo "==> 1. 构建 PWA 产物并校验..."
node "$ROOT_DIR/scripts/build-pwa.mjs"
node "$ROOT_DIR/tests/test_rng.mjs"

echo "==> 2. 打包纯净 PWA 静态资源..."
COPYFILE_DISABLE=1 tar -czf "$STAGE_ARCHIVE" -C "$PWA_DIR" index.html manifest.json sw.js icons

echo "==> 3. 推送至 Windows 主机 (${REMOTE_DIR})..."
scp -q "$STAGE_ARCHIVE" "win:/Users/jacec/tarotaste-pwa-deploy.tar.gz"

"$WIN_CMD" "
\$ErrorActionPreference = 'Stop'
\$dest = '${REMOTE_DIR}'
\$tgz = 'C:\Users\jacec\tarotaste-pwa-deploy.tar.gz'
if (Test-Path \$dest) {
  Remove-Item -LiteralPath \$dest -Recurse -Force
}
New-Item -ItemType Directory -Path \$dest -Force | Out-Null
tar.exe -xzf \$tgz -C \$dest
Remove-Item -LiteralPath \$tgz -Force
Write-Host 'FILES:' ((Get-ChildItem -Recurse -File \$dest).Count)
"

mv "$STAGE_ARCHIVE" "${HOME}/.Trash/tarotaste-pwa-deploy-$(date +%s).tar.gz"

echo "==> 4. 开启 Tailscale Funnel :10000 备用入口（不影响 :443 与 :8443）..."
"$WIN_CMD" '& "C:\Program Files\Tailscale\tailscale.exe" funnel --bg --https=10000 --yes C:\Users\jacec\Documents\tarotaste-pwa'

echo "==> 5. 挂标准 443 子路径 /tarotaste（不影响 :443 根路径 SNAP Bot）..."
"$WIN_CMD" '& "C:\Program Files\Tailscale\tailscale.exe" funnel --bg --https=443 --set-path=/tarotaste --yes C:\Users\jacec\Documents\tarotaste-pwa'

echo "==> 6. 检查 Funnel 状态与 443 根路径..."
"$WIN_CMD" '& "C:\Program Files\Tailscale\tailscale.exe" funnel status'
sleep 2
ROOT_HEADERS="$(curl -sI -m 30 https://klocwrk.tail2b09ff.ts.net/ | tr -d '\r')"
if ! printf '%s\n' "$ROOT_HEADERS" | grep -qi 'server: SnapBotControl'; then
  echo "ERROR: 443 根路径异常，回滚 /tarotaste 子路径" >&2
  "$WIN_CMD" '& "C:\Program Files\Tailscale\tailscale.exe" funnel --https=443 --set-path=/tarotaste off'
  exit 1
fi

echo "==> 完成！主入口: https://klocwrk.tail2b09ff.ts.net/tarotaste/"
echo "    备用入口: https://klocwrk.tail2b09ff.ts.net:10000/"
