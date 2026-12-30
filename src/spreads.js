(function (root) {
  'use strict';

  var SPREADS = [
    {
      id: 'decision',
      name: '核心决策',
      shortName: '核心决策',
      description: '看清当下局势、隐藏变量与最可行的推进方向。',
      positions: [
        { label: '现状', role: '眼下真实处境与核心矛盾' },
        { label: '阻碍与变量', role: '容易忽略的阻力、盲区或关键变量' },
        { label: '建议走向', role: '更稳妥也更有力的行动方向' }
      ]
    },
    {
      id: 'timeline',
      name: '时间之流',
      shortName: '时间之流',
      description: '梳理事情从何而来、此刻位置与自然演变趋势。',
      positions: [
        { label: '过去成因', role: '塑造当下局面的背景与伏笔' },
        { label: '当下局势', role: '目前正在发生的主轴与状态' },
        { label: '未来趋势', role: '按当前轨迹推进后的演变方向' }
      ]
    },
    {
      id: 'choice',
      name: '二选一对照',
      shortName: '二选一',
      description: '在两个选项之间建立客观对照，看清各自代价与走势。',
      positions: [
        { label: '当下锚点', role: '决定前最需要确认的真实立场' },
        { label: '选择 A 走向', role: '若倾向选项 A 容易迎来的状态' },
        { label: '选择 B 走向', role: '若倾向选项 B 容易迎来的状态' }
      ]
    },
    {
      id: 'free',
      name: '自由三张',
      shortName: '自由三张',
      description: '不预设牌位框架，自由组合解读三张牌的关联。',
      positions: [
        { label: '牌位 I', role: '第一重线索' },
        { label: '牌位 II', role: '第二重线索' },
        { label: '牌位 III', role: '第三重线索' }
      ]
    }
  ];

  var ELEMENT_META = {
    '火': { name: '火 · 权杖', trait: '行动力与热忱', lackHint: '缺乏火元素：不妨检查动力是否不足，先做一个小动作启动。' },
    '水': { name: '水 · 圣杯', trait: '感受与关系', lackHint: '缺乏水元素：避免只讲利弊，留出空间倾听自己和他人的真实情绪。' },
    '风': { name: '风 · 宝剑', trait: '思考与判断', lackHint: '缺乏风元素：留意是否凭惯性或情绪推进，建议把事实与假设列清楚。' },
    '土': { name: '土 · 星币', trait: '落地与资源', lackHint: '缺乏土元素：重点核查时间、预算、精力等现实成本与可执行步骤。' }
  };

  function getSpread(spreadId) {
    for (var i = 0; i < SPREADS.length; i++) {
      if (SPREADS[i].id === spreadId) return SPREADS[i];
    }
    return SPREADS[0];
  }

  function analyzeReading(spreadId, drawnCards, allCards) {
    var spread = getSpread(spreadId);
    var cards = allCards || (root.TaroTaste && root.TaroTaste.CARDS) || [];
    var majorCount = 0;
    var minorCount = 0;
    var reversedCount = 0;
    var elements = { '火': 0, '水': 0, '风': 0, '土': 0 };

    var steps = drawnCards.map(function (entry, idx) {
      var card = cards[entry.cardId];
      var pos = spread.positions[idx] || { label: '牌位 ' + (idx + 1), role: '' };
      if (!card) return null;

      if (card.arcana === 'major') majorCount++;
      else minorCount++;

      if (entry.reversed) reversedCount++;
      if (elements[card.element] !== undefined) {
        elements[card.element]++;
      }

      return {
        index: idx,
        positionLabel: pos.label,
        positionRole: pos.role,
        cardId: card.id,
        zhName: card.zhName,
        enName: card.enName,
        num: card.num,
        arcana: card.arcana,
        element: card.element,
        reversed: Boolean(entry.reversed),
        keywords: entry.reversed ? card.reversedKeywords : card.uprightKeywords,
        advice: entry.reversed ? card.reversedDecision : card.uprightDecision
      };
    }).filter(Boolean);

    // 大/小阿卡纳格局
    var arcanaSummary;
    if (majorCount === 3) {
      arcanaSummary = '三张全为大阿卡纳：议题触及阶段性转折或核心价值观，短期技巧次要，更需做清主方向决定。';
    } else if (majorCount === 2) {
      arcanaSummary = '两张大阿卡纳主导：外部大势或深层课题权重高，眼前决定会带来较长周期的连锁影响。';
    } else if (majorCount === 1) {
      arcanaSummary = '一张大阿卡纳点题：核心方向清晰，其余两张小阿卡纳给出日常执行与细节调整空间。';
    } else {
      arcanaSummary = '三张全为小阿卡纳：属于日常事务与现实推进层面，主观可控度高，调整动作就能改变结果。';
    }

    // 正逆位格局
    var orientationSummary;
    if (reversedCount === 0) {
      orientationSummary = '全正位（3/3）：能量顺畅直接，局势信号相对明朗，适合按原定节奏推进。';
    } else if (reversedCount === 1) {
      orientationSummary = '两正一逆：整体可推进，但需重点处理逆位牌所指出的卡点、延迟或内化阻力。';
    } else if (reversedCount === 2) {
      orientationSummary = '一正两逆：阻力与反复较多，暂不宜重注加速，先梳理逆位牌提示的消耗与盲区。';
    } else {
      orientationSummary = '全逆位（3/3）：信号高度内收或节奏受阻，更适合复盘、止损与等待窗口期再行动。';
    }

    // 四元素特征
    var dominant = [];
    var missing = [];
    ['火', '水', '风', '土'].forEach(function (el) {
      if (elements[el] >= 2) dominant.push(el);
      if (elements[el] === 0) missing.push(el);
    });

    var elementNote = '';
    if (dominant.length > 0) {
      var domEl = dominant[0];
      var domHint = {
        '火': '火元素集中（' + elements['火'] + ' 张）：情绪与行动力偏旺，注意节奏与耐心，别急着一锤定音。',
        '水': '水元素集中（' + elements['水'] + ' 张）：感受、关系与直觉权重高，决策时留意别被短暂情绪裹挟。',
        '风': '风元素集中（' + elements['风'] + ' 张）：理性推演与信息量极大，谨防过度思虑导致行动瘫痪。',
        '土': '土元素集中（' + elements['土'] + ' 张）：重心落在现实回报、规则与稳健积累上，兼顾灵活性即可。'
      }[domEl];
      elementNote = domHint;
    } else {
      elementNote = '元素分布相对均衡：行动、情绪、判断与落地四个维度没有单一极端倾斜。';
    }

    var missingHint = '';
    if (elements['土'] === 0) missingHint = ELEMENT_META['土'].lackHint;
    else if (elements['风'] === 0) missingHint = ELEMENT_META['风'].lackHint;
    else if (elements['火'] === 0) missingHint = ELEMENT_META['火'].lackHint;
    else if (elements['水'] === 0) missingHint = ELEMENT_META['水'].lackHint;

    return {
      spread: spread,
      majorCount: majorCount,
      minorCount: minorCount,
      uprightCount: steps.length - reversedCount,
      reversedCount: reversedCount,
      elements: elements,
      arcanaSummary: arcanaSummary,
      orientationSummary: orientationSummary,
      elementNote: elementNote,
      missingHint: missingHint,
      steps: steps
    };
  }

  function formatReadingText(reading, allCards) {
    var cards = allCards || (root.TaroTaste && root.TaroTaste.CARDS) || [];
    var spread = getSpread(reading.spreadId);
    var analysis = analyzeReading(reading.spreadId, reading.cards, cards);
    var lines = [];

    lines.push('【韦特三牌 · 决策记录】');
    if (reading.question && reading.question.trim()) {
      lines.push('问题：' + reading.question.trim());
    }
    lines.push('牌阵：' + spread.name);
    var dt = new Date(reading.createdAt || Date.now());
    lines.push('时间：' + dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0') + ' ' + String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0'));
    lines.push('');

    analysis.steps.forEach(function (step) {
      var card = cards[step.cardId];
      var ori = step.reversed ? '逆位' : '正位';
      lines.push((step.index + 1) + '. ' + step.positionLabel + '｜' + step.zhName + '（' + step.enName + '）· ' + ori + ' · ' + step.element);
      lines.push('   关键词：' + step.keywords.join(' / '));
      lines.push('   牌义：' + (step.reversed ? card.reversedMeaning : card.uprightMeaning));
      lines.push('   决策参考：' + step.advice);
      lines.push('');
    });

    lines.push('— 格局与结构 —');
    lines.push('• 大/小阿卡纳：' + analysis.majorCount + ' 大 / ' + analysis.minorCount + ' 小 — ' + analysis.arcanaSummary);
    lines.push('• 正逆分布：' + analysis.uprightCount + ' 正 / ' + analysis.reversedCount + ' 逆 — ' + analysis.orientationSummary);
    lines.push('• 元素：火 ' + analysis.elements['火'] + ' · 水 ' + analysis.elements['水'] + ' · 风 ' + analysis.elements['风'] + ' · 土 ' + analysis.elements['土'] + ' — ' + analysis.elementNote);
    if (analysis.missingHint) {
      lines.push('• 补盲提醒：' + analysis.missingHint);
    }
    if (reading.note && reading.note.trim()) {
      lines.push('');
      lines.push('复盘笔记：' + reading.note.trim());
    }
    lines.push('');
    lines.push('随机校验：' + (reading.audit && reading.audit.engine ? reading.audit.engine : 'WebCrypto CSPRNG') + ' · 无放回均匀抽取');

    return lines.join('\n');
  }

  var api = {
    SPREADS: SPREADS,
    ELEMENT_META: ELEMENT_META,
    getSpread: getSpread,
    analyzeReading: analyzeReading,
    formatReadingText: formatReadingText
  };

  root.TaroTaste = root.TaroTaste || {};
  root.TaroTaste.Spreads = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
