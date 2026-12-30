#!/usr/bin/env node
'use strict';

import fs from 'fs';
import path from 'path';
import { ROOT, buildInlinedHtml } from './build-standalone.mjs';

// 线上 PWA 产物：单文件 index.html + SW + manifest.json + 图标
const OUT_DIR = path.join(ROOT, 'dist/pwa');
const ICONS = ['icon-180.png', 'icon-192.png', 'icon-512.png'];

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT_DIR, 'icons'), { recursive: true });

const html = buildInlinedHtml({ keepLinkTags: true });
fs.writeFileSync(path.join(OUT_DIR, 'index.html'), html, 'utf8');
fs.copyFileSync(path.join(ROOT, 'sw.js'), path.join(OUT_DIR, 'sw.js'));
fs.copyFileSync(path.join(ROOT, 'manifest.json'), path.join(OUT_DIR, 'manifest.json'));
for (const icon of ICONS) {
  fs.copyFileSync(path.join(ROOT, 'icons', icon), path.join(OUT_DIR, 'icons', icon));
}

const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
const files = ['index.html', 'sw.js', 'manifest.json'].concat(ICONS.map(function (i) { return 'icons/' + i; }));
console.log('Built PWA bundle: ' + OUT_DIR + ' (' + files.length + ' files, index.html ' + kb + ' KB)');
for (const file of files) {
  console.log('  - ' + file);
}
