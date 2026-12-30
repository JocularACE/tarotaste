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
  echo "当前尚未登录 GitHub CLI。"
  echo "请先在终端运行："
  echo "  gh auth login"
  echo "依次选择：GitHub.com -> HTTPS -> Login with a web browser"
  echo "授权完成后，再重新运行：./scripts/deploy-gh-pages.sh"
  exit 1
fi

OWNER="$(gh api user --jq .login)"
if [[ -z "$OWNER" ]]; then
  echo "无法读取 GitHub 用户名，请检查 gh auth status。"
  exit 1
fi

if git remote get-url origin >/dev/null 2>&1; then
  echo "检测到已有 origin，正在推送 main 分支..."
  git push -u origin main
else
  echo "正在创建公开仓库 ${OWNER}/${REPO_NAME} 并推送..."
  gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
fi

echo "正在开启 GitHub Pages（main 分支根目录）..."
if gh api -X POST "repos/${OWNER}/${REPO_NAME}/pages" \
  -f "source[branch]=main" \
  -f "source[path]=/" >/dev/null 2>&1; then
  echo "GitHub Pages 已开启。"
else
  echo "GitHub Pages 可能已开启，或需等待仓库同步完成；如未自动生效，可在仓库 Settings -> Pages 中选择 main / (root)。"
fi

echo ""
echo "部署完成，稍等约 30–60 秒后用 iPhone Safari 打开："
echo "  https://${OWNER}.github.io/${REPO_NAME}/"
echo "加载完成后点底部「分享 -> 添加到主屏幕」，即可离线永久使用。"
