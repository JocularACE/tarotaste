#!/usr/bin/env bash
set -euo pipefail

REPO_NAME="${1:-tarotaste}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if ! command -v gh >/dev/null 2>&1; then
  echo "未检测到 gh CLI，请先安装：brew install gh"
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  echo "当前尚未登录 GitHub CLI，请先运行：gh auth login"
  exit 1
fi

echo "正在打包离线单文件并执行全部校验..."
node scripts/build-standalone.mjs
node tests/test_rng.mjs

OWNER="$(gh api user --jq .login)"
if [[ -z "$OWNER" ]]; then
  echo "无法读取 GitHub 用户名，请检查 gh auth status。"
  exit 1
fi

if [[ -z "${HTTPS_PROXY:-}" && -z "${https_proxy:-}" ]] && command -v scutil >/dev/null 2>&1; then
  PROXY_INFO="$(scutil --proxy 2>/dev/null || true)"
  if echo "$PROXY_INFO" | grep -q "HTTPSEnable : 1"; then
    PROXY_HOST="$(echo "$PROXY_INFO" | awk '/HTTPSProxy :/ {print $3; exit}')"
    PROXY_PORT="$(echo "$PROXY_INFO" | awk '/HTTPSPort :/ {print $3; exit}')"
    if [[ -n "$PROXY_HOST" && -n "$PROXY_PORT" ]]; then
      export HTTPS_PROXY="http://${PROXY_HOST}:${PROXY_PORT}"
      export HTTP_PROXY="http://${PROXY_HOST}:${PROXY_PORT}"
      echo "检测到 macOS 系统代理，已自动应用：${HTTPS_PROXY}"
    fi
  fi
fi

if git remote get-url origin >/dev/null 2>&1; then
  echo "检测到已有 origin，正在推送 main 分支..."
  git push -u origin main
else
  echo "正在创建公开仓库 ${OWNER}/${REPO_NAME} 并推送..."
  gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
fi

echo "正在将 GitHub Pages 切换为 GitHub Actions workflow 模式..."
if gh api -X PUT "repos/${OWNER}/${REPO_NAME}/pages" -f "build_type=workflow" >/dev/null 2>&1; then
  echo "GitHub Pages 已切换为 workflow 模式。"
elif gh api -X POST "repos/${OWNER}/${REPO_NAME}/pages" -f "build_type=workflow" >/dev/null 2>&1; then
  echo "GitHub Pages 已创建并启用 workflow 模式。"
else
  echo "提示：未能通过 API 自动切换 Pages 模式，请在仓库 Settings -> Pages 中把 Source 设为 GitHub Actions。"
fi

echo ""
echo "推送完成！可查看构建进度：https://github.com/${OWNER}/${REPO_NAME}/actions"
echo "部署成功后打开：https://${OWNER}.github.io/${REPO_NAME}/"
