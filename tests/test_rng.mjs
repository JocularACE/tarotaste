#!/usr/bin/env node
'use strict';

import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RNG = require(path.join(ROOT, 'src/rng.js'));
const CARDS = require(path.join(ROOT, 'src/cards-data.js'));
const CardArt = require(path.join(ROOT, 'src/card-art.js'));
const Spreads = require(path.join(ROOT, 'src/spreads.js'));

function checkStaticSafety() {
  const srcFiles = [
    'index.html',
    'sw.js',
    'manifest.json',
    'src/rng.js',
    'src/cards-data.js',
    'src/cat-assets.js',
    'src/card-art.js',
    'src/spreads.js',
    'src/app.js',
    'src/styles.css'
  ];

  for (const rel of srcFiles) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    // 1. 严禁 Math.random()
    assert.strictEqual(
      /Math\.random\s*\(/.test(content),
      false,
      rel + ' 中检测到禁用函数 Math.random()'
    );
    // 2. 严禁外部网络依赖（排除合法 SVG xmlns）
    const cleaned = content.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
    const urls = cleaned.match(/https?:\/\/[^\s"'<>)]+/gi);
    assert.strictEqual(
      urls,
      null,
      rel + ' 中检测到外部链接：' + (urls || []).join(', ')
    );
    // 3. 严禁 <script type="module">
    assert.strictEqual(
      /<script[^>]+type=["']module["']/i.test(content),
      false,
      rel + ' 中检测到禁止的 ES module script'
    );
  }

  const standalonePath = path.join(ROOT, 'dist/tarotaste-offline.html');
  if (fs.existsSync(standalonePath)) {
    const html = fs.readFileSync(standalonePath, 'utf8');
    const cleaned = html.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
    assert.strictEqual(/https?:\/\/[^\s"'<>)]+/gi.test(cleaned), false, '单文件产物包含外部 URL');
    assert.strictEqual(/Math\.random\s*\(/.test(html), false, '单文件产物包含 Math.random()');
  }

  console.log('[PASS] Static safety scan (0 Math.random, 0 external URLs, 0 ES modules)');
}

function checkPwaBundle() {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const cacheMatch = sw.match(/var CACHE_NAME = '([^']+)'/);
  assert.ok(cacheMatch, 'sw.js 缺少 CACHE_NAME');
  const precacheMatch = sw.match(/var PRECACHE_ASSETS = \[([\s\S]*?)\];/);
  assert.ok(precacheMatch, 'sw.js 缺少 PRECACHE_ASSETS');
  assert.strictEqual(precacheMatch[1].includes('./index.html'), false, 'PRECACHE_ASSETS 不得包含 ./index.html（服务器会 301）');
  assert.strictEqual(precacheMatch[1].includes("'./'"), true, 'PRECACHE_ASSETS 必须包含 ./');
  assert.ok(/function cleanResponse\(/.test(sw), 'sw.js 必须剥离 redirected 响应');
  assert.ok(sw.includes('manifest.json'), 'sw.js 需要预缓存 manifest.json');

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  assert.strictEqual(manifest.start_url, './', 'manifest start_url 必须是 [./]');
  assert.strictEqual(manifest.scope, './', 'manifest scope 必须是 [./]');
  assert.strictEqual(manifest.display, 'standalone', 'manifest display 必须是 standalone');

  const pwaDir = path.join(ROOT, 'dist/pwa');
  const pwaIndex = path.join(pwaDir, 'index.html');
  assert.ok(fs.existsSync(pwaIndex), '缺少 dist/pwa/index.html，先运行 node scripts/build-pwa.mjs');
  const html = fs.readFileSync(pwaIndex, 'utf8');
  assert.ok(html.includes('<link rel="manifest" href="./manifest.json">'), 'dist/pwa/index.html 必须引用 manifest.json');
  assert.strictEqual(/<link rel="stylesheet"/.test(html), false, 'dist/pwa/index.html 必须内联 CSS');
  assert.strictEqual(/<script src=/.test(html), false, 'dist/pwa/index.html 必须内联全部 JS');
  assert.strictEqual(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/i.test(html), false, 'dist/pwa/index.html 包含外部 URL');
  assert.strictEqual(/Math\.random\s*\(/.test(html), false, 'dist/pwa/index.html 包含 Math.random()');
  const pwaSw = fs.readFileSync(path.join(pwaDir, 'sw.js'), 'utf8');
  assert.strictEqual(pwaSw, sw, 'dist/pwa/sw.js 必须与源 sw.js 同步（先运行 node scripts/build-pwa.mjs）');
  assert.ok(fs.existsSync(path.join(pwaDir, 'manifest.json')), 'dist/pwa 缺少 manifest.json');
  for (const icon of ['icon-180.png', 'icon-192.png', 'icon-512.png']) {
    assert.ok(fs.existsSync(path.join(pwaDir, 'icons', icon)), 'dist/pwa 缺少图标 ' + icon);
  }
  console.log('[PASS] PWA bundle: single-file index, manifest.json, SW ' + cacheMatch[1] + ' (no ./index.html precache)');
}

function checkCardsIntegrity() {
  assert.strictEqual(Array.isArray(CARDS), true, 'CARDS 必须是数组');
  assert.strictEqual(CARDS.length, 78, '必须完整包含 78 张韦特塔罗牌');

  const zhNames = new Set();
  const enNames = new Set();
  const majorSvgs = new Set();
  const foodPicks = new Set();
  const requiredFields = [
    'num', 'zhName', 'enName', 'arcana', 'element',
    'uprightMeaning', 'reversedMeaning', 'uprightDecision', 'reversedDecision', 'imagery',
    'upYesNo', 'revYesNo', 'upPlain', 'revPlain', 'upAction', 'revAction', 'foodPick', 'catScene'
  ];
  const scoreMap = { 2: '是', 1: '偏是', 0: '待定', '-1': '偏否', '-2': '否' };

  CARDS.forEach((card, idx) => {
    assert.strictEqual(card.id, idx, '卡牌 ID 必须连续匹配索引：' + idx);
    assert.strictEqual(zhNames.has(card.zhName), false, '重复中文牌名：' + card.zhName);
    assert.strictEqual(enNames.has(card.enName), false, '重复英文牌名：' + card.enName);
    zhNames.add(card.zhName);
    enNames.add(card.enName);

    for (const f of requiredFields) {
      assert.strictEqual(typeof card[f] === 'string' && card[f].trim().length > 0, true, card.zhName + ' 缺少字段：' + f);
    }
    assert.strictEqual(Number.isInteger(card.upScore) && card.upScore >= -2 && card.upScore <= 2, true, card.zhName + ' upScore 非法');
    assert.strictEqual(Number.isInteger(card.revScore) && card.revScore >= -2 && card.revScore <= 2, true, card.zhName + ' revScore 非法');
    assert.strictEqual(card.upYesNo, scoreMap[String(card.upScore)], card.zhName + ' upYesNo 与 upScore 不匹配');
    assert.strictEqual(card.revYesNo, scoreMap[String(card.revScore)], card.zhName + ' revYesNo 与 revScore 不匹配');
    foodPicks.add(card.foodPick);
    assert.strictEqual(['火', '水', '风', '土'].includes(card.element), true, card.zhName + ' 元素非法：' + card.element);
    assert.strictEqual(Array.isArray(card.uprightKeywords) && card.uprightKeywords.length >= 3, true, card.zhName + ' 正位关键词不足');
    assert.strictEqual(Array.isArray(card.reversedKeywords) && card.reversedKeywords.length >= 3, true, card.zhName + ' 逆位关键词不足');

    const upSvg = CardArt.renderCardFaceSVG(card, { reversed: false });
    const revSvg = CardArt.renderCardFaceSVG(card, { reversed: true });
    assert.strictEqual(upSvg.startsWith('<svg') && upSvg.endsWith('</svg>'), true, card.zhName + ' 正位 SVG 非法');
    assert.strictEqual(revSvg.includes('rotate(180 100 170)'), true, card.zhName + ' 逆位未正确 180° 旋转');

    if (card.arcana === 'major') {
      majorSvgs.add(upSvg);
    }
  });

  assert.strictEqual(foodPicks.size, 78, '78 张牌的 foodPick 必须互不重复，当前：' + foodPicks.size);
  assert.strictEqual(majorSvgs.size, 22, '22 张大阿卡纳 SVG 构图必须互不相同');
  const backSvg = CardArt.renderCardBackSVG();
  assert.strictEqual(backSvg.startsWith('<svg') && backSvg.endsWith('</svg>'), true, '牌背 SVG 非法');

  // 验证 6 类问题意图识别与直断引擎（特别确认正反问不会被误判成二选一）
  assert.strictEqual(Spreads.detectQuestionIntent('这件外套买还是不买？', 'decision', 'auto').intent, 'buy');
  assert.strictEqual(Spreads.detectQuestionIntent('他是不是喜欢我？', 'decision', 'auto').intent, 'yes_no');
  assert.strictEqual(Spreads.detectQuestionIntent('是还是不是？', 'decision', 'auto').intent, 'yes_no');
  assert.strictEqual(Spreads.detectQuestionIntent('今天晚上吃什么？', 'decision', 'auto').intent, 'eat');
  assert.strictEqual(Spreads.detectQuestionIntent('这周末去还是不去？', 'decision', 'auto').intent, 'go_stay');
  const either = Spreads.detectQuestionIntent('吃火锅还是日料？', 'decision', 'auto');
  assert.strictEqual(either.intent, 'either_or');
  assert.strictEqual(either.optionA, '火锅');
  assert.strictEqual(either.optionB, '日料');
  assert.strictEqual(Spreads.detectQuestionIntent('', 'decision', 'auto').intent, 'general');

  const posDraw = [
    { cardId: 1, reversed: false, slotIndex: 0 },
    { cardId: 37, reversed: false, slotIndex: 1 },
    { cardId: 19, reversed: false, slotIndex: 2 }
  ];
  const negDraw = [
    { cardId: 52, reversed: false, slotIndex: 0 },
    { cardId: 16, reversed: false, slotIndex: 1 },
    { cardId: 68, reversed: false, slotIndex: 2 }
  ];
  assert.strictEqual(Spreads.buildDirectVerdict({ spreadId: 'decision', drawnCards: posDraw, allCards: CARDS, question: '这个包包买还是不买' }).headline.includes('买！'), true);
  assert.strictEqual(Spreads.buildDirectVerdict({ spreadId: 'decision', drawnCards: negDraw, allCards: CARDS, question: '这支口红买不买' }).headline.includes('别买'), true);
  assert.strictEqual(Spreads.buildDirectVerdict({ spreadId: 'decision', drawnCards: posDraw, allCards: CARDS, question: '今天是不是好日子' }).headline.includes('是的'), true);
  assert.strictEqual(Spreads.buildDirectVerdict({ spreadId: 'decision', drawnCards: negDraw, allCards: CARDS, question: '他是不是在敷衍我' }).headline.includes('不是'), true);
  assert.strictEqual(Spreads.buildDirectVerdict({ spreadId: 'decision', drawnCards: posDraw, allCards: CARDS, question: '今晚吃什么' }).headline.includes(CARDS[19].foodPick), true);
  assert.strictEqual(Spreads.buildDirectVerdict({ spreadId: 'decision', drawnCards: posDraw, allCards: CARDS, question: '要不要表白' }).headline.includes('去做'), true);
  const eoVerdict = Spreads.buildDirectVerdict({ spreadId: 'choice', drawnCards: [{ cardId: 0, reversed: false, slotIndex: 0 }, { cardId: 19, reversed: false, slotIndex: 1 }, { cardId: 52, reversed: false, slotIndex: 2 }], allCards: CARDS, question: '吃火锅还是日料' });
  assert.strictEqual(eoVerdict.headline.includes('火锅'), true);
  assert.strictEqual(Spreads.buildDirectVerdict({ spreadId: 'decision', drawnCards: posDraw, allCards: CARDS, question: '' }).quickMatrix.length, 4);

  // 验证牌阵分析与导出文本
  const sampleDraw = RNG.drawThreeCards({ allowReversed: true });
  const analysis = Spreads.analyzeReading('decision', sampleDraw.cards, CARDS, '测试问题买不买');
  assert.strictEqual(analysis.steps.length, 3, '牌阵分析必须返回 3 步');
  assert.strictEqual(analysis.verdict.intent, 'buy', 'analyzeReading 必须透传问题并产出直断结论');
  const exported = Spreads.formatReadingText({
    spreadId: 'decision',
    question: '测试问题',
    createdAt: new Date().toISOString(),
    cards: sampleDraw.cards,
    audit: sampleDraw.audit
  }, CARDS);
  assert.strictEqual(exported.includes('测试问题') && exported.includes('WebCrypto CSPRNG') && exported.includes('【喵喵直断】'), true, '导出摘要内容不完整');

  console.log('[PASS] 78 cards integrity, 78 unique foodPicks, unique 22 major SVGs, card back SVG, and 6-intent direct verdict');
}

function checkStatisticalUniformity() {
  // 1. 跑 100,000 次真实抽牌
  const trials = 100000;
  const counts = new Array(78).fill(0);
  let reversedCount = 0;
  let duplicates = 0;

  const t0 = Date.now();
  const deck = RNG.createOrderedDeck(78);
  for (let t = 0; t < trials; t++) {
    const picked = new Array(3);
    for (let i = 0; i < 3; i++) {
      const j = i + RNG.secureRandInt(78 - i);
      const tmp = deck[i];
      deck[i] = deck[j];
      deck[j] = tmp;
      picked[i] = deck[i];
    }
    if (picked[0] === picked[1] || picked[0] === picked[2] || picked[1] === picked[2]) {
      duplicates++;
    }
    for (let k = 0; k < 3; k++) {
      counts[picked[k]]++;
      if (RNG.secureRandInt(2) === 1) reversedCount++;
    }
  }
  const ms = Date.now() - t0;

  const totalDrawn = trials * 3;
  const expected = totalDrawn / 78;
  let chi2 = 0;
  let minC = Infinity;
  let maxC = -Infinity;
  for (let i = 0; i < 78; i++) {
    if (counts[i] < minC) minC = counts[i];
    if (counts[i] > maxC) maxC = counts[i];
    const d = counts[i] - expected;
    chi2 += (d * d) / expected;
  }
  const pValue = RNG.chiSquareRightTailPValue(chi2, 77);
  const revRate = (reversedCount / totalDrawn) * 100;

  assert.strictEqual(duplicates, 0, '单次抽牌不得出现重复');
  assert.strictEqual(pValue > 0.01, true, '100,000 次均匀性 p 值过低：' + pValue);
  assert.strictEqual(revRate >= 49.0 && revRate <= 51.0, true, '逆位比例偏离 50%：' + revRate.toFixed(2) + '%');

  console.log(
    '[PASS] 100,000 draws CSPRNG test: chi2=' + chi2.toFixed(2) +
    ' (df=77), p=' + pValue.toFixed(4) +
    ', reversed=' + revRate.toFixed(2) + '%' +
    ', duplicates=' + duplicates +
    ', min/max=' + minC + '/' + maxC + ' (exp ' + expected.toFixed(1) + ')' +
    ', time=' + ms + 'ms'
  );

  // 2. 验证内置自检函数（完整 API）
  const selfTest = RNG.runChiSquareSelfTest(10000);
  assert.strictEqual(selfTest.passed, true, '内置 runChiSquareSelfTest(10000) 未通过：' + JSON.stringify(selfTest));
  console.log('[PASS] Built-in runChiSquareSelfTest(10000): ' + JSON.stringify(selfTest));

  // 3. 验证 drawThreeCards 手动选槽与全正位选项
  const manual = RNG.drawThreeCards({ pickedSlots: [5, 31, 77], allowReversed: false });
  assert.strictEqual(manual.cards.length, 3);
  assert.strictEqual(manual.audit.uniqueCheck, true);
  assert.strictEqual(manual.cards.every((c) => c.reversed === false), true);
  console.log('[PASS] Manual ribbon pick & upright-only draw verified');
}

checkStaticSafety();
checkPwaBundle();
checkCardsIntegrity();
checkStatisticalUniformity();
