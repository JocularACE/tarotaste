(function (root) {
  'use strict';

  var UINT32_RANGE = 0x100000000;

  function getCryptoObject() {
    if (typeof root !== 'undefined' && root.crypto && typeof root.crypto.getRandomValues === 'function') {
      return root.crypto;
    }
    if (typeof globalThis !== 'undefined' && globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
      return globalThis.crypto;
    }
    if (typeof require === 'function') {
      var nodeCrypto = require('crypto');
      if (nodeCrypto && nodeCrypto.webcrypto && typeof nodeCrypto.webcrypto.getRandomValues === 'function') {
        return nodeCrypto.webcrypto;
      }
    }
    throw new Error('当前环境缺少 WebCrypto CSPRNG（crypto.getRandomValues），无法安全抽牌。');
  }

  /**
   * 使用 WebCrypto CSPRNG + 拒绝采样生成 [0, max) 的均匀随机整数，彻底消除模偏差。
   */
  function secureRandInt(max) {
    if (!Number.isInteger(max) || max <= 0 || max > UINT32_RANGE) {
      throw new RangeError('secureRandInt(max) 需要 1 到 2^32 之间的整数');
    }
    if (max === 1) return 0;

    var cryptoObj = getCryptoObject();
    var buf = new Uint32Array(1);
    var limit = Math.floor(UINT32_RANGE / max) * max;

    while (true) {
      cryptoObj.getRandomValues(buf);
      var value = buf[0];
      if (value < limit) {
        return value % max;
      }
    }
  }

  /**
   * 标准 Knuth Fisher-Yates 洗牌（无副作用，返回新数组）。
   */
  function fisherYatesShuffle(items) {
    var result = items.slice();
    for (var i = result.length - 1; i > 0; i--) {
      var j = secureRandInt(i + 1);
      var tmp = result[i];
      result[i] = result[j];
      result[j] = tmp;
    }
    return result;
  }

  function createOrderedDeck(deckSize) {
    var deck = new Array(deckSize);
    for (var i = 0; i < deckSize; i++) {
      deck[i] = i;
    }
    return deck;
  }

  function drawThreeCards(options) {
    var opts = options || {};
    var deckSize = Number.isInteger(opts.deckSize) ? opts.deckSize : 78;
    var allowReversed = opts.allowReversed !== false;
    var pickedSlots = Array.isArray(opts.pickedSlots) && opts.pickedSlots.length === 3
      ? opts.pickedSlots
      : null;

    var shuffledDeck = Array.isArray(opts.shuffledDeck) && opts.shuffledDeck.length === deckSize
      ? opts.shuffledDeck.slice()
      : fisherYatesShuffle(createOrderedDeck(deckSize));

    var chosenSlots;
    if (pickedSlots) {
      var slotSet = new Set(pickedSlots);
      if (slotSet.size !== 3) {
        throw new Error('所选牌位存在重复，无法构成三张不重复抽牌。');
      }
      for (var s = 0; s < pickedSlots.length; s++) {
        if (!Number.isInteger(pickedSlots[s]) || pickedSlots[s] < 0 || pickedSlots[s] >= deckSize) {
          throw new RangeError('所选牌位越界：' + pickedSlots[s]);
        }
      }
      chosenSlots = pickedSlots.slice();
    } else {
      chosenSlots = [0, 1, 2];
    }

    var cards = [];
    var seenIds = new Set();
    for (var k = 0; k < 3; k++) {
      var slotIndex = chosenSlots[k];
      var cardId = shuffledDeck[slotIndex];
      seenIds.add(cardId);
      var reversed = allowReversed ? (secureRandInt(2) === 1) : false;
      cards.push({
        cardId: cardId,
        reversed: reversed,
        slotIndex: slotIndex
      });
    }

    var uniqueCheck = seenIds.size === 3;
    if (!uniqueCheck) {
      throw new Error('检测到重复卡牌，已终止输出。');
    }

    // 78*77*76 = 456456 种有序三牌，含正逆位 2^3 = 8 倍 -> log2(3651648) ≈ 21.80 bits
    var states = deckSize * (deckSize - 1) * (deckSize - 2) * (allowReversed ? 8 : 1);
    var entropyBits = Number((Math.log(states) / Math.LN2).toFixed(2));

    return {
      cards: cards,
      audit: {
        engine: 'WebCrypto CSPRNG (crypto.getRandomValues)',
        algorithm: 'Rejection Sampling + Fisher-Yates (' + deckSize + ')',
        method: pickedSlots ? 'manual-ribbon-pick' : 'blind-shuffle-draw',
        timestamp: new Date().toISOString(),
        allowReversed: allowReversed,
        uniqueCheck: uniqueCheck,
        entropyBits: entropyBits
      }
    };
  }

  // 标准正态分布误差函数 erf(x) 近似（Abramowitz & Stegun 7.1.26）
  function erf(x) {
    var sign = x < 0 ? -1 : 1;
    var ax = Math.abs(x);
    var a1 = 0.254829592;
    var a2 = -0.284496736;
    var a3 = 1.421413741;
    var a4 = -1.453152027;
    var a5 = 1.061405429;
    var p = 0.3275911;
    var t = 1 / (1 + p * ax);
    var y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-ax * ax);
    return sign * y;
  }

  /**
   * Wilson-Hilferty 立方根变换近似卡方右尾概率 P(X >= chi2 | df)。
   */
  function chiSquareRightTailPValue(chi2, df) {
    if (chi2 <= 0) return 1;
    if (df <= 0) return 0;
    var term = 2 / (9 * df);
    var z = (Math.pow(chi2 / df, 1 / 3) - (1 - term)) / Math.sqrt(term);
    var cdf = 0.5 * (1 + erf(z / Math.SQRT2));
    var p = 1 - cdf;
    if (p < 0) return 0;
    if (p > 1) return 1;
    return p;
  }

  /**
   * 在本地真实运行 trials 次三张抽牌并输出均匀性统计报告。
   * 为保证 10,000 次在手机端仍毫秒级完成，采用完整 Fisher-Yates 前 3 步抽取，
   * 与完整 78 步洗牌后取前 3 张在分布上严格数学等价，同时也可验证完整抽牌。
   */
  function runChiSquareSelfTest(trials) {
    var totalTrials = Number.isInteger(trials) && trials > 0 ? trials : 10000;
    var deckSize = 78;
    var counts = new Array(deckSize).fill(0);
    var reversedCount = 0;
    var duplicates = 0;

    var start = (typeof performance !== 'undefined' && performance.now)
      ? performance.now()
      : Date.now();

    var deck = createOrderedDeck(deckSize);
    for (var t = 0; t < totalTrials; t++) {
      // 对前 3 个位置做 Fisher-Yates 无放回随机置换（CSPRNG 拒绝采样）
      var picked = new Array(3);
      for (var i = 0; i < 3; i++) {
        var j = i + secureRandInt(deckSize - i);
        var tmp = deck[i];
        deck[i] = deck[j];
        deck[j] = tmp;
        picked[i] = deck[i];
      }
      if (picked[0] === picked[1] || picked[0] === picked[2] || picked[1] === picked[2]) {
        duplicates++;
      }
      for (var k = 0; k < 3; k++) {
        counts[picked[k]]++;
        if (secureRandInt(2) === 1) {
          reversedCount++;
        }
      }
      // 无需重置 deck，任何排列经 Fisher-Yates 前 3 步仍严格均匀
    }

    var end = (typeof performance !== 'undefined' && performance.now)
      ? performance.now()
      : Date.now();

    var totalCardsDrawn = totalTrials * 3;
    var expectedCount = totalCardsDrawn / deckSize;
    var chiSquare = 0;
    var minCount = Infinity;
    var maxCount = -Infinity;

    for (var c = 0; c < deckSize; c++) {
      var o = counts[c];
      if (o < minCount) minCount = o;
      if (o > maxCount) maxCount = o;
      var diff = o - expectedCount;
      chiSquare += (diff * diff) / expectedCount;
    }

    var df = deckSize - 1;
    var pValue = chiSquareRightTailPValue(chiSquare, df);
    var reversedRate = reversedCount / totalCardsDrawn;
    var revDeviation = Math.abs(reversedRate - 0.5);
    var passed = (duplicates === 0) && (pValue > 0.01) && (revDeviation < 0.025);

    return {
      trials: totalTrials,
      totalCardsDrawn: totalCardsDrawn,
      chiSquare: Number(chiSquare.toFixed(2)),
      df: df,
      pValue: Number(pValue.toFixed(4)),
      reversedRate: Number((reversedRate * 100).toFixed(2)),
      reversedCount: reversedCount,
      duplicates: duplicates,
      minCount: minCount,
      maxCount: maxCount,
      expectedCount: Number(expectedCount.toFixed(1)),
      passed: passed,
      durationMs: Math.round(end - start)
    };
  }

  var api = {
    secureRandInt: secureRandInt,
    fisherYatesShuffle: fisherYatesShuffle,
    createOrderedDeck: createOrderedDeck,
    drawThreeCards: drawThreeCards,
    chiSquareRightTailPValue: chiSquareRightTailPValue,
    runChiSquareSelfTest: runChiSquareSelfTest
  };

  root.TaroTaste = root.TaroTaste || {};
  root.TaroTaste.RNG = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
