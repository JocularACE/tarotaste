#!/usr/bin/env bash
set -euo pipefail

# 将 TaroTaste PWA 静态文件同步至 Windows 主机 KLOCWRK 并挂到 Tailscale Funnel :10000
# 注意：绝不调用 tailscale funnel reset，不触碰 :443 (SNAP Bot) 与 :8443 (DSH Web)。

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
WIN_CMD="${HOME}/.local/bin/win"
REMOTE_DIR='C:\Users\jacec\Documents\tarotaste-pwa'
STAGE_ARCHIVE="/tmp/tarotaste-pwa-deploy.tar.gz"

if [ ! -x "$WIN_CMD" ]; then
  echo "ERROR: 找不到 win 命令: $WIN_CMD" >&2
  exit 1
fi

echo "==> 1. 打包纯净 PWA 静态资源..."
COPYFILE_DISABLE=1 tar -czf "$STAGE_ARCHIVE" -C "$ROOT_DIR" \
  index.html manifest.webmanifest sw.js src icons

echo "==> 2. 推送至 Windows 主机 (${REMOTE_DIR})..."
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

echo "==> 3. 开启 Tailscale Funnel :10000（不影响 :443 与 :8443）..."
"$WIN_CMD" '& "C:\Program Files\Tailscale\tailscale.exe" funnel --bg --https=10000 --yes C:\Users\jacec\Documents\tarotaste-pwa'

echo "==> 4. 检查 Funnel 状态..."
"$WIN_CMD" '& "C:\Program Files\Tailscale\tailscale.exe" funnel status'

echo "==> 完成！永久公网地址: https://klocwrk.tail2b09ff.ts.net:10000/"
