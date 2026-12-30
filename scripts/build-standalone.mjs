#!/usr/bin/env node
'use strict';

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const OUT_FILE = path.join(DIST_DIR, 'tarotaste-offline.html');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

// 把 index.html 里的 CSS/JS 全部内联成一个自包含 HTML。
// keepLinkTags=true 时保留 manifest 和 apple-touch-icon 的相对引用（线上 PWA 用）。
export function buildInlinedHtml(options) {
  const keepLinkTags = !!(options && options.keepLinkTags);
  let html = readText('index.html');
  const css = readText('src/styles.css');

  if (!keepLinkTags) {
    const iconBuf = fs.readFileSync(path.join(ROOT, 'icons/icon-180.png'));
    const iconDataUrl = 'data:image/png;base64,' + iconBuf.toString('base64');
    // 单文件无需外部 manifest 与图标
    html = html.replace(/\s*<link rel="manifest"[^>]*>\s*/g, '\n');
    html = html.replace(
      /<link rel="apple-touch-icon"[^>]*>/,
      '<link rel="apple-touch-icon" sizes="180x180" href="' + iconDataUrl + '">'
    );
  }

  // 内联 CSS
  const styleTag = '<link rel="stylesheet" href="./src/styles.css">';
  if (!html.includes(styleTag)) {
    throw new Error('找不到样式表引用：' + styleTag);
  }
  html = html.replace(styleTag, '<style>\n' + css + '\n</style>');

  // 内联全部 JS（按加载顺序替换，保持零模块/零 CORS，兼容 file:// 与 iOS 快捷指令 WKWebView）
  const jsFiles = [
    'src/rng.js',
    'src/cards-data.js',
    'src/cat-assets.js',
    'src/card-art.js',
    'src/spreads.js',
    'src/app.js'
  ];
  for (const rel of jsFiles) {
    const scriptTag = '<script src="./' + rel + '"></script>';
    if (!html.includes(scriptTag)) {
      throw new Error('找不到脚本引用：' + scriptTag);
    }
    const code = readText(rel).replace(/<\/script>/gi, '<\\/script>');
    html = html.replace(scriptTag, '<script>\n' + code + '\n</script>');
  }

  // 零外链静态校验（排除合法 SVG 命名空间 xmlns="http://www.w3.org/2000/svg"）
  const sanitized = html.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
  const extMatches = sanitized.match(/https?:\/\/[^\s"'<>)]+/gi);
  if (extMatches && extMatches.length > 0) {
    throw new Error('内联产物检测到外部链接：' + extMatches.join(', '));
  }

  // 零 Math.random 校验
  if (/Math\.random\s*\(/.test(html)) {
    throw new Error('内联产物检测到禁用调用 Math.random()');
  }

  return html;
}

export function buildStandalone() {
  const html = buildInlinedHtml({ keepLinkTags: false });
  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, html, 'utf8');
  const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log('Built standalone offline HTML: ' + OUT_FILE + ' (' + kb + ' KB)');
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  buildStandalone();
}
