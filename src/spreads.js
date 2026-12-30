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

  var INTENT_PRESETS = [
    { id: 'auto', icon: '✨', label: '综合直断', placeholder: '例如：这件外套买不买 / 今天吃什么 / 他是不是喜欢我' },
    { id: 'yes_no', icon: '⭕', label: '是或不是', placeholder: '例如：这件事是不是我想多了 / 明天能顺利吗' },
    { id: 'buy', icon: '🛍️', label: '买或不买', placeholder: '写下想买的东西，或直接默念点抽牌' },
    { id: 'go_stay', icon: '🚀', label: '做或不做', placeholder: '例如：要不要主动发消息 / 这周末去不去' },
    { id: 'eat', icon: '🍜', label: '今天吃啥', placeholder: '例如：今晚吃什么 / 下午茶喝啥（留空也能直接抽）' },
    { id: 'either_or', icon: '⚖️', label: '选 A 还是 B', placeholder: '例如：吃火锅还是日料 / 留在家还是出门' }
  ];

  var ELEMENT_META = {
    '火': { name: '火 · 权杖', trait: '行动力与热忱', lackHint: '缺乏火元素：不妨检查动力是否不足，先做一个小动作启动。' },
    '水': { name: '水 · 圣杯', trait: '感受与关系', lackHint: '缺乏水元素：避免只讲利弊，留出空间倾听自己和他人的真实情绪。' },
    '风': { name: '风 · 宝剑', trait: '思考与判断', lackHint: '缺乏风元素：留意是否凭惯性或情绪推进，建议把事实与假设列清楚。' },
    '土': { name: '土 · 星币', trait: '落地与资源', lackHint: '缺乏土元素：重点核查时间、预算、精力等现实成本与可执行步骤。' }
  };

  var FOOD_ELEMENT_HINT = {
    '火': '趁热堂食、带点镬气或微辣重口最解馋',
    '水': '带热汤或清甜水润的一口下去最治愈',
    '风': '清爽利落、不腻口、出餐快的最合胃口',
    '土': '扎实碳水配肉菜、老店稳妥款吃着最踏实'
  };

  function getSpread(spreadId) {
    for (var i = 0; i < SPREADS.length; i++) {
      if (SPREADS[i].id === spreadId) return SPREADS[i];
    }
    return SPREADS[0];
  }

  function getIntentPreset(intentId) {
    for (var i = 0; i < INTENT_PRESETS.length; i++) {
      if (INTENT_PRESETS[i].id === intentId) return INTENT_PRESETS[i];
    }
    return INTENT_PRESETS[0];
  }

  function cleanOptionText(raw) {
    if (!raw) return '';
    return String(raw)
      .trim()
      .replace(/[？?！!。，,；;：:]+$/g, '')
      .replace(/^(今天|今晚|明天|这周|现在|到底|究竟|应该|准备|打算|想要|想|去|要|该|选|吃|喝|买|报|学|住|用)+/g, '')
      .trim()
      .slice(0, 14);
  }

  function isPolarPair(a, b) {
    if (!a || !b) return true;
    var sa = a.replace(/\s+/g, '');
    var sb = b.replace(/\s+/g, '');
    if (sb === '不' + sa || sb === '没' + sa || sa === '不' + sb || sa === '没' + sb) return true;
    if (/^(不|没|别|算了|放弃|拉倒|不买|不去|不做|不要|不是|不好|不行|不能|不会|没有|不对|不吃|不喝|不选|不换|不谈|不辞)$/.test(sb)) return true;
    if (sa === sb) return true;
    if (sa.length > 0 && sb.indexOf('不' + sa) === 0) return true;
    return false;
  }

  function extractEitherOrOptions(question) {
    var q = String(question || '').trim().replace(/[？?！!。]+$/g, '');
    if (!q) return null;
    // 尝试匹配 "X还是Y" 或 "X或Y"
    var match = q.match(/(.{1,24}?)(?:还是|抑或)(.{1,20})$/);
    if (!match) return null;
    var leftRaw = match[1].trim();
    var rightRaw = match[2].trim();
    // 去除左半句中可能包含的逗号/冒号前缀
    var segParts = leftRaw.split(/[，,：:；;\s]+/);
    leftRaw = segParts[segParts.length - 1] || leftRaw;
    if (isPolarPair(leftRaw, rightRaw)) return null;
    // 进一步检查是否 "买这个还是不买" 这种带修饰语的正反问
    if (/^(不|别|没|算了)/.test(rightRaw) && rightRaw.length <= 4) return null;
    var a = cleanOptionText(leftRaw);
    var b = cleanOptionText(rightRaw);
    if (!a || !b || isPolarPair(a, b)) return null;
    return { optionA: a, optionB: b };
  }

  function detectQuestionIntent(question, spreadId, intentPreset) {
    var q = String(question || '').trim();
    var preset = intentPreset && intentPreset !== 'auto' ? intentPreset : '';
    var extracted = extractEitherOrOptions(q);

    // 用户显式选择了预设场景时优先采用
    if (preset) {
      if (preset === 'either_or') {
        return {
          intent: 'either_or',
          label: '二选一直断',
          optionA: extracted ? extracted.optionA : '选项 A',
          optionB: extracted ? extracted.optionB : '选项 B'
        };
      }
      var presetLabelMap = {
        yes_no: '是非直断',
        buy: '买或不买',
        go_stay: '做或不做',
        eat: '今天吃啥'
      };
      return {
        intent: preset,
        label: presetLabelMap[preset] || '综合直断',
        optionA: extracted ? extracted.optionA : '',
        optionB: extracted ? extracted.optionB : ''
      };
    }

    // auto 自动解析问题意图
    var hasBuyWord = /(买|入手|下单|剁手|氪|充值|付费|花钱|值不值|划算|加购|续费|升级)/.test(q);
    var hasEatWord = /(吃啥|吃什么|吃点|喝啥|喝什么|早饭|午饭|晚饭|夜宵|早餐|午餐|晚餐|外卖|点餐|奶茶|咖啡|下馆子|甜品|宵夜)/.test(q);
    var hasGoWord = /(去不去|去还是不去|要不要|要还是不要|做不做|做还是不做|冲不冲|冲还是不冲|辞职|跳槽|表白|联系|发消息|出门|赴约|答应|换不换|谈不谈|删不删|剪不剪|熬不熬)/.test(q);
    var hasYesNoWord = /(是还是不是|是不是|对不对|真不真|真的吗|有没有|行不行|能不能|会不会|好不好|好还是不好|合适吗|靠谱吗|可以吗|吗|呢)/.test(q);

    // 1. 先检查正反极性问句，绝不能误判成 A/B 选项
    var isPolarBuy = hasBuyWord && /(买还是不买|买不买|要不要买|该不该买|值不值得买|值不值|划算吗|入不入手|下单吗|买吗)/.test(q);
    if (isPolarBuy || (hasBuyWord && !extracted)) {
      return { intent: 'buy', label: '买或不买', optionA: '', optionB: '' };
    }

    // 2. 真正的二选一（如「吃火锅还是日料」）
    if (extracted) {
      return {
        intent: 'either_or',
        label: '二选一直断',
        optionA: extracted.optionA,
        optionB: extracted.optionB
      };
    }

    // 3. 吃什么 / 喝什么（不含双菜名）
    if (hasEatWord) {
      return { intent: 'eat', label: '今天吃啥', optionA: '', optionB: '' };
    }

    // 4. 显式二选一牌阵
    if (spreadId === 'choice') {
      return {
        intent: 'either_or',
        label: '二选一直断',
        optionA: '选项 A',
        optionB: '选项 B'
      };
    }

    // 5. 做不做 / 去不去行动类
    if (hasGoWord) {
      return { intent: 'go_stay', label: '做或不做', optionA: '', optionB: '' };
    }

    // 6. 是不是 / 对不对是非类
    if (hasYesNoWord) {
      return { intent: 'yes_no', label: '是非直断', optionA: '', optionB: '' };
    }

    // 7. 其余或空问题
    return { intent: 'general', label: '综合直断', optionA: '', optionB: '' };
  }

  function getCardScore(card, reversed) {
    if (!card) return 0;
    var raw = reversed ? card.revScore : card.upScore;
    if (typeof raw === 'number' && !isNaN(raw)) return raw;
    return reversed ? -1 : 1;
  }

  function getCardYesNo(card, reversed) {
    if (!card) return '待定';
    var yn = reversed ? card.revYesNo : card.upYesNo;
    if (yn) return yn;
    var s = getCardScore(card, reversed);
    if (s >= 2) return '是';
    if (s === 1) return '偏是';
    if (s === 0) return '待定';
    if (s === -1) return '偏否';
    return '否';
  }

  function getCardPlain(card, reversed) {
    if (!card) return '';
    return (reversed ? card.revPlain : card.upPlain) || (reversed ? card.reversedMeaning : card.uprightMeaning) || '';
  }

  function getCardAction(card, reversed) {
    if (!card) return '';
    return (reversed ? card.revAction : card.upAction) || (reversed ? card.reversedDecision : card.uprightDecision) || '';
  }

  function computeBuyLabel(score) {
    if (score >= 0.75) return '果断买';
    if (score >= 0.1) return '可买(先比价)';
    if (score >= -0.65) return '缓三天再买';
    return '别买';
  }

  function computeYesNoLabel(score) {
    if (score >= 0.75) return '是';
    if (score >= 0.1) return '偏是';
    if (score >= -0.65) return '暂时待定';
    return '不是';
  }

  function computeActionLabel(score) {
    if (score >= 0.75) return '直接去做';
    if (score >= 0.1) return '小步试水';
    if (score >= -0.65) return '先观望';
    return '先别冲';
  }

  function buildDirectVerdict(opts) {
    var options = opts || {};
    var spreadId = options.spreadId || 'decision';
    var drawnCards = options.drawnCards || [];
    var cards = options.allCards || (root.TaroTaste && root.TaroTaste.CARDS) || [];
    var question = options.question || '';
    var intentPreset = options.intentPreset || 'auto';

    var detected = detectQuestionIntent(question, spreadId, intentPreset);
    var intent = detected.intent;

    var items = drawnCards.map(function (entry, idx) {
      var card = cards[entry.cardId];
      var reversed = Boolean(entry.reversed);
      var baseScore = getCardScore(card, reversed);
      var weightBoost = (card && card.arcana === 'major') ? 1.15 : 1;
      return {
        idx: idx,
        card: card,
        reversed: reversed,
        baseScore: baseScore,
        score: baseScore * weightBoost,
        yesNo: getCardYesNo(card, reversed),
        plain: getCardPlain(card, reversed),
        action: getCardAction(card, reversed)
      };
    });

    var c0 = items[0] || { score: 0, baseScore: 0, plain: '', action: '', card: null, reversed: false };
    var c1 = items[1] || c0;
    var c2 = items[2] || c0;

    var rawWeighted;
    if (spreadId === 'decision') {
      rawWeighted = 0.30 * c0.score + 0.25 * c1.score + 0.45 * c2.score;
    } else if (spreadId === 'timeline') {
      rawWeighted = 0.15 * c0.score + 0.35 * c1.score + 0.50 * c2.score;
    } else {
      rawWeighted = (c0.score + c1.score + c2.score) / 3;
    }

    var clamped = Math.max(-2, Math.min(2, rawWeighted));
    var meterPct = Math.round(((clamped + 2) / 4) * 100);
    var reversedCount = items.filter(function (x) { return x.reversed; }).length;

    // 找出主元素
    var elCount = { '火': 0, '水': 0, '风': 0, '土': 0 };
    items.forEach(function (it) {
      if (it.card && elCount[it.card.element] !== undefined) elCount[it.card.element]++;
    });
    var dominantEl = c2.card ? c2.card.element : '火';
    ['火', '水', '风', '土'].forEach(function (el) {
      if (elCount[el] >= 2) dominantEl = el;
    });

    var badge = '';
    var headline = '';
    var tone = 'caution'; // 'positive' | 'caution' | 'negative'
    var summary = '';
    var actions = [];
    var extraFoods = [];
    var choiceDetail = null;

    if (intent === 'buy') {
      if (clamped >= 0.75) {
        badge = '果断入手';
        headline = '买！放心拿下';
        tone = 'positive';
        actions = [
          c2.action || '直接下单，顺便看一眼满减或券。',
          '既然大方向顺，拿下后就开心用，别反复比价内耗。'
        ];
      } else if (clamped >= 0.1) {
        badge = '理性可买';
        headline = '可以买，但先比价设预算';
        tone = 'positive';
        actions = [
          c2.action || '查一下最低价与退换货政策再下单。',
          '确定未来一个月至少会用到 3 次，就值得付钱。'
        ];
      } else if (clamped >= -0.65) {
        badge = '冷静三天';
        headline = '先别买！加购物车晾 3 天';
        tone = 'caution';
        actions = [
          '今天先不付款，设个 72 小时后再看还想不想要。',
          c1.action || '检查手里是不是已经有差不多的替代品。'
        ];
      } else {
        badge = '捂紧钱包';
        headline = '别买！大概率吃灰踩雷';
        tone = 'negative';
        actions = [
          '直接划走或移出购物车，省下这笔钱更香。',
          c2.action || '真缺同功能的东西，换更稳妥的基础款再看。'
        ];
      }
      summary = '猫猫看下来：' + (c2.plain || '这笔花销节奏一般。') + (c1.baseScore < 0 ? '中间那张提醒：' + c1.plain : '过程也还算顺手。');
    } else if (intent === 'yes_no') {
      if (clamped >= 0.75) {
        badge = '明确肯定';
        headline = '是的！（明确偏向肯定）';
        tone = 'positive';
        actions = [
          c2.action || '按心里已经想好的肯定答案往下走。',
          '趁势把关键细节敲定，别等太久夜长梦多。'
        ];
      } else if (clamped >= 0.1) {
        badge = '偏「是」';
        headline = '偏「是」，但还差一步确认';
        tone = 'positive';
        actions = [
          '大方向偏肯定，先去核实一个最关键的事实再拍板。',
          c2.action || '小步确认一下对方的真实反馈。'
        ];
      } else if (clamped >= -0.65) {
        badge = '暂未定死';
        headline = '暂时还不算，局势没定死';
        tone = 'caution';
        actions = [
          '现在硬猜「是或不是」容易猜偏，先停几天看新消息。',
          c1.action || '把最拿不准的那件事单独问清楚。'
        ];
      } else {
        badge = '明确否定';
        headline = '不是！（明确偏向否定）';
        tone = 'negative';
        actions = [
          '别再往「是不是」里钻牛角尖了，先按「不是」做准备。',
          c2.action || '把精力收回来，省得白白消耗情绪。'
        ];
      }
      summary = '关键牌直接说：' + (c2.plain || '局势还需多看一眼。') + (c0.baseScore !== c2.baseScore && c0.plain ? '（眼下状态：' + c0.plain + '）' : '');
    } else if (intent === 'go_stay') {
      if (clamped >= 0.75) {
        badge = '放手去干';
        headline = '去做！现在主动出击胜算高';
        tone = 'positive';
        actions = [
          c2.action || '今天就迈出第一步，越早动越占便宜。',
          '别追求十全十美，先做起来比反复盘算管用。'
        ];
      } else if (clamped >= 0.1) {
        badge = '小步试水';
        headline = '可以做，小步试水留好退路';
        tone = 'positive';
        actions = [
          '先拿最小成本试一下水温，效果好再加码。',
          c2.action || '给自己设个止损线和时间点。'
        ];
      } else if (clamped >= -0.65) {
        badge = '按兵不动';
        headline = '先按兵不动，等信号更清楚';
        tone = 'caution';
        actions = [
          '这两天别急着发大招或立 flag，先收集更多信息。',
          c1.action || '先把眼下卡住的小问题理顺。'
        ];
      } else {
        badge = '暂缓别冲';
        headline = '别冲！眼下硬推容易吃亏';
        tone = 'negative';
        actions = [
          '先叫停这个决定，至少缓一周再重新评估。',
          c2.action || '守好现有时间和精力，别往坑里撞。'
        ];
      }
      summary = '三张牌合起来看：' + (c2.plain || '先看稳节奏。') + (c1.baseScore < 0 ? ' 特别避开：' + c1.plain : '');
    } else if (intent === 'eat') {
      var primaryFood = (c2.card && c2.card.foodPick) || '日式豚骨拉面';
      var alt1 = (c0.card && c0.card.foodPick) || '';
      var alt2 = (c1.card && c1.card.foodPick) || '';
      extraFoods = [alt1, alt2].filter(function (f, i, arr) {
        return f && f !== primaryFood && arr.indexOf(f) === i;
      });
      badge = '今天吃这个';
      headline = '就吃「' + primaryFood + '」！';
      tone = 'positive';
      var tasteHint = FOOD_ELEMENT_HINT[dominantEl] || FOOD_ELEMENT_HINT['土'];
      summary = '别翻外卖软件了！这组牌主打' + dominantEl + '系风味——' + tasteHint + '。' + (extraFoods.length ? '实在吃不到也可以换成「' + extraFoods.join('」或「') + '」。' : '');
      actions = [
        '直接搜「' + primaryFood + '」，挑评分高、离你近的那家立刻点单。',
        reversedCount >= 1
          ? '抽到逆位：避开排队超半小时的网红新店，挑吃过的熟店最稳。'
          : '顺风局加个小配菜或喜欢的饮料，今天吃开心点！'
      ];
    } else if (intent === 'either_or') {
      var optA = detected.optionA || '选项 A';
      var optB = detected.optionB || '选项 B';
      var scoreA = c1.baseScore + (c1.card && c1.card.arcana === 'major' && c1.baseScore !== 0 ? (c1.baseScore > 0 ? 0.25 : -0.25) : 0);
      var scoreB = c2.baseScore + (c2.card && c2.card.arcana === 'major' && c2.baseScore !== 0 ? (c2.baseScore > 0 ? 0.25 : -0.25) : 0);
      if (Math.abs(scoreA - scoreB) < 0.25 && c0.card) {
        if (c1.card && c1.card.element === c0.card.element) scoreA += 0.2;
        if (c2.card && c2.card.element === c0.card.element) scoreB += 0.2;
      }

      var winner = '';
      var winnerCard = c1;
      var loserCard = c2;
      if (scoreA <= -1 && scoreB <= -1) {
        var lessBad = scoreA >= scoreB ? optA : optB;
        winner = lessBad;
        winnerCard = scoreA >= scoreB ? c1 : c2;
        loserCard = scoreA >= scoreB ? c2 : c1;
        badge = '矮里拔高';
        headline = '两个都先别急选，「' + lessBad + '」坑略少';
        tone = 'caution';
        summary = '两边都有点费劲。硬要选的话「' + lessBad + '」顺眼些：' + winnerCard.plain + '（另一边提示：' + loserCard.plain + '）';
        actions = [
          '如果能拖几天，先问问自己有没有第三个更省心的方案。',
          '非选不可就选「' + lessBad + '」，并提前做好成本/退路控制。'
        ];
      } else if (Math.abs(scoreA - scoreB) < 0.05) {
        badge = '五五开';
        headline = '两边五五开，优先选「' + optA + '」';
        tone = 'positive';
        summary = '两个选项势均力敌！「' + optA + '」：' + c1.plain + '；「' + optB + '」：' + c2.plain + '。别纠结了，跟着第一直觉走。';
        actions = [
          '直接按「哪个更省钱省力 / 更让你开心」拍板，这里默认偏「' + optA + '」。',
          c0.action || '选完就别回头想另一个，专心享受当前决定。'
        ];
      } else {
        if (scoreA > scoreB) {
          winner = optA;
          winnerCard = c1;
          loserCard = c2;
        } else {
          winner = optB;
          winnerCard = c2;
          loserCard = c1;
        }
        badge = '胜出推荐';
        headline = '选「' + winner + '」更顺！';
        tone = 'positive';
        summary = '对比很明显：「' + winner + '」这边信号更好——' + winnerCard.plain + '（另一个相对容易踩坑：' + loserCard.plain + '）';
        actions = [
          '直接敲定「' + winner + '」，照着做就行。',
          winnerCard.action || '选定后立刻推进一个小步骤把它定下来。'
        ];
      }
      choiceDetail = {
        optionA: optA,
        optionB: optB,
        scoreA: Number(scoreA.toFixed(2)),
        scoreB: Number(scoreB.toFixed(2)),
        winner: winner
      };
    } else {
      // general 综合默念
      if (clamped >= 0.75) {
        badge = '绿灯放行';
        headline = '绿灯放行 · 放心推进';
        tone = 'positive';
        actions = [
          c2.action || '心里想的那件事可以直接开干，别再犹豫。',
          '顺手把今天的小确幸接住，节奏稳稳往上走。'
        ];
      } else if (clamped >= 0.1) {
        badge = '黄灯微调';
        headline = '黄灯微调 · 小步试探';
        tone = 'positive';
        actions = [
          c2.action || '先试一小步看看反馈，合适再加码。',
          '不用一次赌全部，留点缓冲余地最舒服。'
        ];
      } else if (clamped >= -0.65) {
        badge = '黄灯观察';
        headline = '黄灯观察 · 先稳住别急';
        tone = 'caution';
        actions = [
          c1.action || '这两天先把节奏放慢，别在情绪上做决定。',
          '没想清楚之前，什么都不做也是好决定。'
        ];
      } else {
        badge = '红灯避坑';
        headline = '红灯避坑 · 先停一停止损';
        tone = 'negative';
        actions = [
          c2.action || '眼下不适合硬闯，先歇一歇避开麻烦。',
          '给自己留点喘息时间，等风向转好再动手。'
        ];
      }
      summary = '猫猫给你的大白话总结：' + (c2.plain || '先看清楚眼下再动。') + (c1.baseScore < 0 ? ' 另外要小心：' + c1.plain : '');
    }

    var primaryFoodQuick = (c2.card && c2.card.foodPick) || '日式豚骨拉面';
    var quickMatrix = [
      { label: '若问是非', value: computeYesNoLabel(clamped) },
      { label: '若问买不买', value: computeBuyLabel(clamped) },
      { label: '若问行动', value: computeActionLabel(clamped) },
      { label: '吃啥灵感', value: primaryFoodQuick }
    ];

    return {
      intent: intent,
      intentLabel: detected.label,
      badge: badge,
      headline: headline,
      tone: tone,
      score: Number(clamped.toFixed(2)),
      meterPct: meterPct,
      summary: summary,
      actions: actions,
      extraFoods: extraFoods,
      choiceDetail: choiceDetail,
      quickMatrix: quickMatrix
    };
  }

  function analyzeReading(spreadId, drawnCards, allCards, question, intentPreset) {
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
        advice: entry.reversed ? card.reversedDecision : card.uprightDecision,
        score: getCardScore(card, entry.reversed),
        yesNo: getCardYesNo(card, entry.reversed),
        plain: getCardPlain(card, entry.reversed),
        action: getCardAction(card, entry.reversed),
        foodPick: card.foodPick || '',
        catScene: card.catScene || ''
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
    ['火', '水', '风', '土'].forEach(function (el) {
      if (elements[el] >= 2) dominant.push(el);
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

    var verdict = buildDirectVerdict({
      spreadId: spreadId,
      drawnCards: drawnCards,
      allCards: cards,
      question: question || '',
      intentPreset: intentPreset || 'auto'
    });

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
      steps: steps,
      verdict: verdict
    };
  }

  function formatReadingText(reading, allCards) {
    var cards = allCards || (root.TaroTaste && root.TaroTaste.CARDS) || [];
    var spread = getSpread(reading.spreadId);
    var analysis = analyzeReading(
      reading.spreadId,
      reading.cards,
      cards,
      reading.question || '',
      reading.intentPreset || 'auto'
    );
    var v = analysis.verdict;
    var lines = [];

    lines.push('【喵喵直断】' + v.headline);
    lines.push('一句话结论：' + v.summary);
    if (v.actions && v.actions.length) {
      lines.push('下一步行动：');
      v.actions.forEach(function (act, idx) {
        lines.push('  ' + (idx + 1) + ') ' + act);
      });
    }
    lines.push('');

    lines.push('【韦特三牌 · 猫猫决策记录】');
    if (reading.question && reading.question.trim()) {
      lines.push('问题：' + reading.question.trim());
    }
    lines.push('模式：' + v.intentLabel + ' · ' + spread.name);
    var dt = new Date(reading.createdAt || Date.now());
    lines.push('时间：' + dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0') + ' ' + String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0'));
    lines.push('');

    analysis.steps.forEach(function (step) {
      var card = cards[step.cardId];
      var ori = step.reversed ? '逆位' : '正位';
      lines.push((step.index + 1) + '. ' + step.positionLabel + '｜' + step.zhName + '（' + step.enName + '）· ' + ori + ' · ' + step.element);
      lines.push('   说人话：' + step.plain);
      lines.push('   行动指示：' + step.action);
      if (step.foodPick) {
        lines.push('   美食灵感：' + step.foodPick);
      }
      lines.push('   传统参考：' + (step.reversed ? card.reversedMeaning : card.uprightMeaning));
      lines.push('');
    });

    lines.push('— 格局与结构 —');
    lines.push('• 顺风指数：' + v.meterPct + '%（' + v.badge + '）');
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
    INTENT_PRESETS: INTENT_PRESETS,
    ELEMENT_META: ELEMENT_META,
    getSpread: getSpread,
    getIntentPreset: getIntentPreset,
    detectQuestionIntent: detectQuestionIntent,
    buildDirectVerdict: buildDirectVerdict,
    analyzeReading: analyzeReading,
    formatReadingText: formatReadingText
  };

  root.TaroTaste = root.TaroTaste || {};
  root.TaroTaste.Spreads = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
