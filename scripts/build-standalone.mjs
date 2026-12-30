#!/usr/bin/env node
'use strict';

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const OUT_FILE = path.join(DIST_DIR, 'tarotaste-offline.html');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function buildStandalone() {
  let html = readText('index.html');
  const css = readText('src/styles.css');
  const iconBuf = fs.readFileSync(path.join(ROOT, 'icons/icon-180.png'));
  const iconDataUrl = 'data:image/png;base64,' + iconBuf.toString('base64');

  const jsFiles = [
    'src/rng.js',
    'src/cards-data.js',
    'src/cat-assets.js',
    'src/card-art.js',
    'src/spreads.js',
    'src/app.js'
  ];

  // 替换 manifest（单文件无需外部 manifest）与图标为 data URL
  html = html.replace(/\s*<link rel="manifest" href="\.\/manifest\.webmanifest">\s*/g, '\n');
  html = html.replace(
    '<link rel="apple-touch-icon" sizes="180x180" href="./icons/icon-180.png">',
    '<link rel="apple-touch-icon" sizes="180x180" href="' + iconDataUrl + '">'
  );

  // 内联 CSS
  html = html.replace(
    '<link rel="stylesheet" href="./src/styles.css">',
    '<style>\n' + css + '\n</style>'
  );

  // 内联全部 JS（按加载顺序替换，保持零模块/零 CORS，兼容 file:// 与 iOS 快捷指令 WKWebView）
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
    throw new Error('单文件产物检测到外部链接：' + extMatches.join(', '));
  }

  // 零 Math.random 校验
  if (/Math\.random\s*\(/.test(html)) {
    throw new Error('单文件产物检测到禁用调用 Math.random()');
  }

  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, html, 'utf8');
  const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log('Built standalone offline HTML: ' + OUT_FILE + ' (' + kb + ' KB)');
}

buildStandalone();
