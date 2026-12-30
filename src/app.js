(function (root) {
  'use strict';

  var STORAGE_KEY_HISTORY = 'tarotaste_history_v1';
  var STORAGE_KEY_THEME = 'tarotaste_theme_v1';
  var STORAGE_KEY_REVERSED = 'tarotaste_allow_reversed_v1';
  var MAX_HISTORY = 200;

  var RNG = root.TaroTaste.RNG;
  var CARDS = root.TaroTaste.CARDS;
  var CardArt = root.TaroTaste.CardArt;
  var Spreads = root.TaroTaste.Spreads;

  var state = {
    view: 'setup', // 'setup' | 'reveal'
    spreadId: 'decision',
    allowReversed: true,
    question: '',
    shuffledDeck: [],
    pickedSlots: [],
    currentReading: null,
    flipped: [false, false, false],
    selectedCardIndex: 0,
    focusMode: 'single', // 'single' | 'all'
    noteOpen: false,
    history: [],
    theme: 'dark',
    isDemo: false
  };

  var els = {};

  function cacheElements() {
    els.html = document.documentElement;
    els.metaTheme = document.getElementById('meta-theme-color');
    els.btnHome = document.getElementById('btn-brand-home');
    els.btnOpenHistory = document.getElementById('btn-open-history');
    els.btnOpenRng = document.getElementById('btn-open-rng');
    els.btnToggleTheme = document.getElementById('btn-toggle-theme');
    els.iconSun = document.getElementById('icon-theme-sun');
    els.iconMoon = document.getElementById('icon-theme-moon');

    els.viewSetup = document.getElementById('view-setup');
    els.viewReveal = document.getElementById('view-reveal');

    els.inputQuestion = document.getElementById('input-question');
    els.btnClearQuestion = document.getElementById('btn-clear-question');
    els.spreadSelector = document.getElementById('spread-selector');
    els.spreadDesc = document.getElementById('spread-desc');
    els.btnToggleReversed = document.getElementById('btn-toggle-reversed');
    els.slotsCount = document.getElementById('slots-count');
    els.slotPreviewRow = document.getElementById('slot-preview-row');
    els.deckRibbon = document.getElementById('deck-ribbon');
    els.deckRibbonTrack = document.getElementById('deck-ribbon-track');
    els.shuffleMeta = document.getElementById('shuffle-meta');
    els.btnBlindDraw = document.getElementById('btn-blind-draw');
    els.btnReshuffle = document.getElementById('btn-reshuffle');

    els.revealSpreadName = document.getElementById('reveal-spread-name');
    els.revealTime = document.getElementById('reveal-time');
    els.revealQuestion = document.getElementById('reveal-question');
    els.cardsStage = document.getElementById('cards-stage');
    els.revealPrompt = document.getElementById('reveal-prompt');
    els.btnRevealAll = document.getElementById('btn-reveal-all');
    els.interpPanel = document.getElementById('interpretation-panel');
    els.tabFocusSingle = document.getElementById('tab-focus-single');
    els.tabFocusAll = document.getElementById('tab-focus-all');
    els.interpHint = document.getElementById('interp-hint');
    els.cardDetailContainer = document.getElementById('card-detail-container');
    els.analysisStats = document.getElementById('analysis-stats');
    els.elementBars = document.getElementById('element-bars');
    els.analysisNotes = document.getElementById('analysis-notes');
    els.noteSection = document.getElementById('note-section');
    els.inputNote = document.getElementById('input-note');
    els.noteSaveStatus = document.getElementById('note-save-status');
    els.btnCopyReading = document.getElementById('btn-copy-reading');
    els.copyBtnLabel = document.getElementById('copy-btn-label');
    els.btnToggleNote = document.getElementById('btn-toggle-note');
    els.btnDrawAgain = document.getElementById('btn-draw-again');

    els.backdrop = document.getElementById('drawer-backdrop');
    els.drawerHistory = document.getElementById('drawer-history');
    els.btnCloseHistory = document.getElementById('btn-close-history');
    els.btnExportHistory = document.getElementById('btn-export-history');
    els.historyCountLabel = document.getElementById('history-count-label');
    els.historyList = document.getElementById('history-list');

    els.drawerRng = document.getElementById('drawer-rng');
    els.btnCloseRng = document.getElementById('btn-close-rng');
    els.auditTimestamp = document.getElementById('audit-timestamp');
    els.auditSlots = document.getElementById('audit-slots');
    els.auditUnique = document.getElementById('audit-unique');
    els.auditEntropy = document.getElementById('audit-entropy');
    els.btnRunSelftest = document.getElementById('btn-run-selftest');
    els.selftestResult = document.getElementById('selftest-result');
  }

  function safeStorageGet(key) {
    try {
      return root.localStorage ? root.localStorage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (root.localStorage) root.localStorage.setItem(key, value);
    } catch (e) {
      // 无痕模式或存储受限环境静默降级
    }
  }

  function formatDateTime(iso) {
    var d = new Date(iso || Date.now());
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    return y + '-' + m + '-' + day + ' ' + hh + ':' + mm;
  }

  function formatShortTime(iso) {
    var d = new Date(iso || Date.now());
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    els.html.setAttribute('data-theme', state.theme);
    els.metaTheme.setAttribute('content', state.theme === 'light' ? '#F1ECDE' : '#141311');
    els.iconSun.hidden = state.theme === 'light';
    els.iconMoon.hidden = state.theme === 'dark';
    safeStorageSet(STORAGE_KEY_THEME, state.theme);
  }

  function loadHistory() {
    var raw = safeStorageGet(STORAGE_KEY_HISTORY);
    if (!raw) return [];
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory() {
    if (state.isDemo) return;
    safeStorageSet(STORAGE_KEY_HISTORY, JSON.stringify(state.history.slice(0, MAX_HISTORY)));
  }

  function recordReading(reading) {
    if (state.isDemo) return;
    state.history.unshift(reading);
    if (state.history.length > MAX_HISTORY) {
      state.history = state.history.slice(0, MAX_HISTORY);
    }
    saveHistory();
  }

  function shuffleDeck(animate) {
    state.shuffledDeck = RNG.fisherYatesShuffle(RNG.createOrderedDeck(CARDS.length));
    state.pickedSlots = [];
    var nowStr = formatShortTime();

    if (animate) {
      els.deckRibbonTrack.classList.add('is-shuffling');
      setTimeout(function () {
        els.deckRibbonTrack.classList.remove('is-shuffling');
        renderRibbon();
        renderSlots();
        els.deckRibbon.scrollLeft = 0;
        els.shuffleMeta.textContent = '已重洗 · ' + nowStr;
      }, 180);
    } else {
      renderRibbon();
      renderSlots();
      els.shuffleMeta.textContent = '已洗牌 · ' + nowStr;
    }
  }

  function renderSlots() {
    var spread = Spreads.getSpread(state.spreadId);
    els.slotsCount.textContent = state.pickedSlots.length + ' / 3';
    els.slotPreviewRow.innerHTML = spread.positions.map(function (pos, i) {
      var filled = i < state.pickedSlots.length;
      return '<div class="slot-chip' + (filled ? ' is-filled' : '') + '">' +
        '<span class="slot-index">' + (filled ? '已选 #' + (state.pickedSlots[i] + 1) : '0' + (i + 1)) + '</span>' +
        '<span class="slot-label">' + escapeHtml(pos.label) + '</span>' +
        '</div>';
    }).join('');
  }

  function renderRibbon() {
    var backSvg = CardArt.renderCardBackSVG();
    var html = [];
    for (var i = 0; i < state.shuffledDeck.length; i++) {
      var picked = state.pickedSlots.indexOf(i) !== -1;
      html.push(
        '<button type="button" class="ribbon-card' + (picked ? ' is-picked' : '') + '" data-slot="' + i + '" aria-label="选择第 ' + (i + 1) + ' 张牌">' +
        backSvg +
        '</button>'
      );
    }
    els.deckRibbonTrack.innerHTML = html.join('');
  }

  function setSpread(spreadId) {
    state.spreadId = spreadId;
    var spread = Spreads.getSpread(spreadId);
    els.spreadDesc.textContent = spread.description;
    var btns = els.spreadSelector.querySelectorAll('.seg-btn');
    btns.forEach(function (b) {
      var active = b.getAttribute('data-spread') === spreadId;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    renderSlots();
  }

  function setReversed(allow) {
    state.allowReversed = Boolean(allow);
    els.btnToggleReversed.classList.toggle('is-on', state.allowReversed);
    els.btnToggleReversed.setAttribute('aria-checked', state.allowReversed ? 'true' : 'false');
    safeStorageSet(STORAGE_KEY_REVERSED, state.allowReversed ? '1' : '0');
  }

  function handlePickSlot(slotIndex) {
    if (state.pickedSlots.length >= 3 || state.pickedSlots.indexOf(slotIndex) !== -1) return;
    state.pickedSlots.push(slotIndex);

    var cardBtn = els.deckRibbonTrack.querySelector('[data-slot="' + slotIndex + '"]');
    if (cardBtn) cardBtn.classList.add('is-picked');
    renderSlots();

    if (state.pickedSlots.length === 3) {
      var draw = RNG.drawThreeCards({
        deckSize: CARDS.length,
        allowReversed: state.allowReversed,
        shuffledDeck: state.shuffledDeck,
        pickedSlots: state.pickedSlots
      });
      setTimeout(function () {
        openReadingFromDraw(draw, true);
      }, 220);
    }
  }

  function handleBlindDraw() {
    var draw = RNG.drawThreeCards({
      deckSize: CARDS.length,
      allowReversed: state.allowReversed,
      shuffledDeck: state.shuffledDeck
    });
    openReadingFromDraw(draw, true);
  }

  function openReadingFromDraw(draw, shouldRecord, existingReading) {
    var reading = existingReading || {
      id: 'tt_' + Date.now() + '_' + RNG.secureRandInt(10000),
      createdAt: draw.audit.timestamp,
      question: state.question.trim(),
      spreadId: state.spreadId,
      allowReversed: state.allowReversed,
      cards: draw.cards,
      audit: draw.audit,
      note: ''
    };

    state.currentReading = reading;
    state.view = 'reveal';
    state.selectedCardIndex = 0;
    state.focusMode = 'single';
    state.noteOpen = Boolean(reading.note && reading.note.trim());
    state.flipped = existingReading ? [true, true, true] : [false, false, false];

    if (shouldRecord) {
      recordReading(reading);
    }

    switchView('reveal');
    renderRevealView();
  }

  function switchView(viewName) {
    state.view = viewName;
    els.viewSetup.hidden = viewName !== 'setup';
    els.viewReveal.hidden = viewName !== 'reveal';
    if (viewName === 'setup') {
      root.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function renderRevealView() {
    var r = state.currentReading;
    if (!r) return;
    var spread = Spreads.getSpread(r.spreadId);

    els.revealSpreadName.textContent = spread.name;
    els.revealTime.textContent = formatDateTime(r.createdAt);

    if (r.question && r.question.trim()) {
      els.revealQuestion.textContent = r.question.trim();
      els.revealQuestion.hidden = false;
    } else {
      els.revealQuestion.hidden = true;
    }

    var backSvg = CardArt.renderCardBackSVG();
    els.cardsStage.innerHTML = r.cards.map(function (entry, idx) {
      var card = CARDS[entry.cardId];
      var pos = spread.positions[idx] || { label: '牌位 ' + (idx + 1) };
      var isFlipped = state.flipped[idx];
      var isSelected = isFlipped && state.selectedCardIndex === idx && state.focusMode === 'single';
      var faceSvg = CardArt.renderCardFaceSVG(card, { reversed: entry.reversed });

      return '<div class="tarot-slot' + (isSelected ? ' is-selected' : '') + '" data-idx="' + idx + '">' +
        '<span class="tarot-pos-label">' + escapeHtml(pos.label) + '</span>' +
        '<button type="button" class="tarot-card-btn' + (isFlipped ? ' is-flipped' : '') + '" data-idx="' + idx + '" aria-label="' + escapeHtml(pos.label + (isFlipped ? '：' + card.zhName + (entry.reversed ? ' 逆位' : ' 正位') : '，点击翻开')) + '">' +
          '<div class="tarot-card-inner">' +
            '<div class="tarot-face tarot-face-back">' + backSvg + '</div>' +
            '<div class="tarot-face tarot-face-front">' + faceSvg + '</div>' +
          '</div>' +
        '</button>' +
        '<div class="tarot-caption">' +
          (isFlipped
            ? '<span class="tarot-name-sm">' + escapeHtml(card.zhName) + '</span>' +
              '<span class="tarot-ori-tag ' + (entry.reversed ? 'is-reversed' : 'is-upright') + '">' + (entry.reversed ? '逆位' : '正位') + '</span>'
            : '<span class="mono-meta">待翻开</span>') +
        '</div>' +
      '</div>';
    }).join('');

    var anyFlipped = state.flipped.some(Boolean);
    var allFlipped = state.flipped.every(Boolean);

    els.revealPrompt.hidden = allFlipped;
    els.interpPanel.hidden = !anyFlipped;

    if (anyFlipped) {
      renderInterpretation();
    }

    els.noteSection.hidden = !state.noteOpen;
    els.inputNote.value = r.note || '';
    updateAuditPanel();
  }

  function renderInterpretation() {
    var r = state.currentReading;
    var spread = Spreads.getSpread(r.spreadId);
    var analysis = Spreads.analyzeReading(r.spreadId, r.cards, CARDS);

    els.tabFocusSingle.classList.toggle('is-active', state.focusMode === 'single');
    els.tabFocusSingle.setAttribute('aria-selected', state.focusMode === 'single' ? 'true' : 'false');
    els.tabFocusAll.classList.toggle('is-active', state.focusMode === 'all');
    els.tabFocusAll.setAttribute('aria-selected', state.focusMode === 'all' ? 'true' : 'false');
    els.interpHint.textContent = state.focusMode === 'single' ? '轻点上方牌面切换' : '已展开全部牌位';

    var indices = state.focusMode === 'all'
      ? [0, 1, 2].filter(function (i) { return state.flipped[i]; })
      : [state.selectedCardIndex];

    els.cardDetailContainer.innerHTML = indices.map(function (idx) {
      var entry = r.cards[idx];
      var card = CARDS[entry.cardId];
      var pos = spread.positions[idx];
      var rev = entry.reversed;
      var kws = rev ? card.reversedKeywords : card.uprightKeywords;
      var meaning = rev ? card.reversedMeaning : card.uprightMeaning;
      var decision = rev ? card.reversedDecision : card.uprightDecision;

      return '<article class="detail-entry">' +
        '<div class="detail-head">' +
          '<div>' +
            '<div class="detail-pos">' + escapeHtml(pos.label + ' · ' + pos.role) + '</div>' +
            '<h2 class="detail-title">' + escapeHtml(card.num + '  ' + card.zhName) + '</h2>' +
            '<div class="detail-en">' + escapeHtml(card.enName) + '</div>' +
          '</div>' +
          '<div class="detail-badges">' +
            '<span class="chip ' + (rev ? 'chip-reversed' : 'chip-upright') + '">' + (rev ? '逆位' : '正位') + '</span>' +
            '<span class="chip chip-element">' + escapeHtml(card.element + (card.arcana === 'major' ? ' · 大牌' : ' · 小牌')) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="keyword-line">' +
          kws.map(function (kw) {
            return '<span class="kw-item">' + escapeHtml(kw) + '</span>';
          }).join('') +
        '</div>' +
        '<p class="detail-meaning">' + escapeHtml(meaning) + '</p>' +
        '<div class="decision-callout' + (rev ? ' is-reversed' : '') + '">' +
          '<div class="decision-callout-label">决策参考</div>' +
          '<p>' + escapeHtml(decision) + '</p>' +
        '</div>' +
        '<p class="detail-imagery">牌面象征：' + escapeHtml(card.imagery) + '</p>' +
      '</article>';
    }).join('');

    // 格局与元素统计
    els.analysisStats.innerHTML =
      '<div class="stat-box"><div class="stat-key">大 / 小阿卡纳</div><div class="stat-val">' + analysis.majorCount + ' 大 · ' + analysis.minorCount + ' 小</div></div>' +
      '<div class="stat-box"><div class="stat-key">正 / 逆位分布</div><div class="stat-val">' + analysis.uprightCount + ' 正 · ' + analysis.reversedCount + ' 逆</div></div>';

    els.elementBars.innerHTML = ['火', '水', '风', '土'].map(function (el) {
      var count = analysis.elements[el];
      var pct = Math.round((count / 3) * 100);
      return '<div class="el-col">' +
        '<div class="el-top"><span>' + el + '</span><span class="el-num">' + count + '</span></div>' +
        '<div class="el-track"><div class="el-fill" style="width:' + pct + '%"></div></div>' +
      '</div>';
    }).join('');

    var notesHtml = [
      '<p>' + escapeHtml(analysis.arcanaSummary) + '</p>',
      '<p>' + escapeHtml(analysis.orientationSummary) + '</p>',
      '<p>' + escapeHtml(analysis.elementNote) + '</p>'
    ];
    if (analysis.missingHint) {
      notesHtml.push('<p>' + escapeHtml(analysis.missingHint) + '</p>');
    }
    els.analysisNotes.innerHTML = notesHtml.join('');
  }

  function handleCardClick(idx) {
    if (!state.currentReading) return;
    if (!state.flipped[idx]) {
      state.flipped[idx] = true;
      state.selectedCardIndex = idx;
      renderRevealView();
    } else {
      state.selectedCardIndex = idx;
      state.focusMode = 'single';
      renderRevealView();
    }
  }

  function handleRevealAll() {
    state.flipped = [true, true, true];
    renderRevealView();
  }

  function handleCopyReading() {
    if (!state.currentReading) return;
    var text = Spreads.formatReadingText(state.currentReading, CARDS);

    function markCopied() {
      els.copyBtnLabel.textContent = '已复制';
      setTimeout(function () {
        els.copyBtnLabel.textContent = '复制解牌文本';
      }, 1800);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(markCopied).catch(function () {
        fallbackCopy(text, markCopied);
      });
    } else {
      fallbackCopy(text, markCopied);
    }
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      done();
    } catch (e) {
      els.copyBtnLabel.textContent = '请手动长按复制';
    }
    document.body.removeChild(ta);
  }

  function handleNoteInput() {
    if (!state.currentReading) return;
    state.currentReading.note = els.inputNote.value;
    var target = state.history.find(function (item) {
      return item.id === state.currentReading.id;
    });
    if (target) {
      target.note = state.currentReading.note;
      saveHistory();
    }
    els.noteSaveStatus.textContent = '已保存';
  }

  function openDrawer(drawerEl) {
    closeDrawers();
    els.backdrop.hidden = false;
    drawerEl.hidden = false;
    if (drawerEl === els.drawerHistory) {
      renderHistoryList();
    }
    if (drawerEl === els.drawerRng) {
      updateAuditPanel();
    }
  }

  function closeDrawers() {
    els.backdrop.hidden = true;
    els.drawerHistory.hidden = true;
    els.drawerRng.hidden = true;
  }

  function renderHistoryList() {
    els.historyCountLabel.textContent = '本地离线保存 · ' + state.history.length + ' 条';
    if (state.history.length === 0) {
      els.historyList.innerHTML = '<div class="history-empty">还没有抽牌记录。<br>抽出一组三牌后会自动保存于本机。</div>';
      return;
    }

    els.historyList.innerHTML = state.history.map(function (item) {
      var spread = Spreads.getSpread(item.spreadId);
      var cardSummary = item.cards.map(function (c) {
        var info = CARDS[c.cardId];
        return info ? info.zhName + (c.reversed ? '(逆)' : '(正)') : '?';
      }).join(' · ');
      var title = item.question && item.question.trim() ? item.question.trim() : spread.name + '决策';
      var hasNote = Boolean(item.note && item.note.trim());

      return '<div class="history-item">' +
        '<button type="button" class="history-main" data-id="' + escapeHtml(item.id) + '">' +
          '<div class="history-top">' +
            '<span class="history-spread">' + escapeHtml(spread.name) + '</span>' +
            '<span class="history-date">' + escapeHtml(formatDateTime(item.createdAt)) + '</span>' +
            (hasNote ? '<span class="history-note-flag">已记笔记</span>' : '') +
          '</div>' +
          '<div class="history-q">' + escapeHtml(title) + '</div>' +
          '<div class="history-cards-line">' + escapeHtml(cardSummary) + '</div>' +
        '</button>' +
        '<button type="button" class="history-del" data-del="' + escapeHtml(item.id) + '" aria-label="删除此条记录">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"></line><line x1="18" y1="6" x2="6" y2="18"></line></svg>' +
        '</button>' +
      '</div>';
    }).join('');
  }

  function handleExportHistory() {
    if (state.history.length === 0) return;
    var payload = JSON.stringify({
      exportedAt: new Date().toISOString(),
      app: 'TaroTaste (韦特三牌)',
      count: state.history.length,
      records: state.history
    }, null, 2);

    var blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'tarotaste-history-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function updateAuditPanel() {
    var r = state.currentReading;
    if (!r || !r.audit) {
      els.auditTimestamp.textContent = '尚未抽牌';
      els.auditSlots.textContent = '—';
      els.auditUnique.textContent = '—';
      els.auditEntropy.textContent = '—';
      return;
    }
    els.auditTimestamp.textContent = formatDateTime(r.audit.timestamp);
    els.auditSlots.textContent = r.cards.map(function (c) { return '#' + (c.slotIndex + 1); }).join(' / ');
    els.auditUnique.textContent = r.audit.uniqueCheck ? '通过（3/3 互异）' : '异常';
    els.auditEntropy.textContent = r.audit.entropyBits + ' bits';
  }

  function renderSelftestReport(res) {
    els.selftestResult.hidden = false;
    els.selftestResult.innerHTML =
      '<div class="selftest-banner">' +
        '<span>' + res.trials.toLocaleString('en-US') + ' 次抽牌统计检验</span>' +
        '<span class="status-pass">' + (res.passed ? 'PASS' : 'CHECK') + '</span>' +
      '</div>' +
      '<div class="selftest-grid">' +
        '<div><div class="selftest-metric-key">卡方统计量 χ² (df=' + res.df + ')</div><div class="selftest-metric-val">' + res.chiSquare + '</div></div>' +
        '<div><div class="selftest-metric-key">均匀性 p 值 (&gt;0.01)</div><div class="selftest-metric-val">' + res.pValue + '</div></div>' +
        '<div><div class="selftest-metric-key">逆位比例 (期望 50%)</div><div class="selftest-metric-val">' + res.reversedRate + '%</div></div>' +
        '<div><div class="selftest-metric-key">单次重复率</div><div class="selftest-metric-val">' + (res.duplicates === 0 ? '0.00%' : res.duplicates + ' 次') + '</div></div>' +
        '<div><div class="selftest-metric-key">单牌频次区间 (均值 ' + res.expectedCount + ')</div><div class="selftest-metric-val">' + res.minCount + ' – ' + res.maxCount + '</div></div>' +
        '<div><div class="selftest-metric-key">总耗时</div><div class="selftest-metric-val">' + res.durationMs + ' ms</div></div>' +
      '</div>';
  }

  function handleRunSelftest() {
    els.btnRunSelftest.disabled = true;
    els.btnRunSelftest.textContent = '正在本地校验 10,000 次……';
    setTimeout(function () {
      var res = RNG.runChiSquareSelfTest(10000);
      renderSelftestReport(res);
      els.btnRunSelftest.disabled = false;
      els.btnRunSelftest.textContent = '重新运行 10,000 次均匀性自检';
    }, 24);
  }

  function bindEvents() {
    els.btnHome.addEventListener('click', function () {
      switchView('setup');
      shuffleDeck(false);
    });

    els.btnToggleTheme.addEventListener('click', function () {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    els.btnOpenHistory.addEventListener('click', function () {
      openDrawer(els.drawerHistory);
    });

    els.btnOpenRng.addEventListener('click', function () {
      openDrawer(els.drawerRng);
    });

    els.btnCloseHistory.addEventListener('click', closeDrawers);
    els.btnCloseRng.addEventListener('click', closeDrawers);
    els.backdrop.addEventListener('click', closeDrawers);

    els.btnExportHistory.addEventListener('click', handleExportHistory);
    els.btnRunSelftest.addEventListener('click', handleRunSelftest);

    els.inputQuestion.addEventListener('input', function () {
      state.question = els.inputQuestion.value;
      els.btnClearQuestion.hidden = !state.question.length;
    });

    els.btnClearQuestion.addEventListener('click', function () {
      state.question = '';
      els.inputQuestion.value = '';
      els.btnClearQuestion.hidden = true;
      els.inputQuestion.focus();
    });

    els.spreadSelector.addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      setSpread(btn.getAttribute('data-spread'));
    });

    els.btnToggleReversed.addEventListener('click', function () {
      setReversed(!state.allowReversed);
    });

    els.deckRibbonTrack.addEventListener('click', function (e) {
      var btn = e.target.closest('.ribbon-card');
      if (!btn) return;
      var slot = Number(btn.getAttribute('data-slot'));
      if (!Number.isNaN(slot)) handlePickSlot(slot);
    });

    els.btnBlindDraw.addEventListener('click', handleBlindDraw);
    els.btnReshuffle.addEventListener('click', function () { shuffleDeck(true); });

    els.cardsStage.addEventListener('click', function (e) {
      var btn = e.target.closest('.tarot-card-btn');
      if (!btn) return;
      handleCardClick(Number(btn.getAttribute('data-idx')));
    });

    els.btnRevealAll.addEventListener('click', handleRevealAll);

    els.tabFocusSingle.addEventListener('click', function () {
      state.focusMode = 'single';
      renderRevealView();
    });

    els.tabFocusAll.addEventListener('click', function () {
      state.focusMode = 'all';
      renderRevealView();
    });

    els.btnCopyReading.addEventListener('click', handleCopyReading);

    els.btnToggleNote.addEventListener('click', function () {
      state.noteOpen = !state.noteOpen;
      els.noteSection.hidden = !state.noteOpen;
      if (state.noteOpen) els.inputNote.focus();
    });

    els.inputNote.addEventListener('input', handleNoteInput);

    els.btnDrawAgain.addEventListener('click', function () {
      switchView('setup');
      shuffleDeck(false);
    });

    els.historyList.addEventListener('click', function (e) {
      var delBtn = e.target.closest('.history-del');
      if (delBtn) {
        var delId = delBtn.getAttribute('data-del');
        state.history = state.history.filter(function (item) { return item.id !== delId; });
        saveHistory();
        renderHistoryList();
        return;
      }
      var mainBtn = e.target.closest('.history-main');
      if (mainBtn) {
        var id = mainBtn.getAttribute('data-id');
        var found = state.history.find(function (item) { return item.id === id; });
        if (found) {
          closeDrawers();
          openReadingFromDraw(null, false, found);
        }
      }
    });
  }

  /**
   * 仅用于本地自动化视觉截屏验收的只读演示状态（无 demo 参数时 100% 走真实 CSPRNG）
   */
  function applyDemoModeIfRequested() {
    var params;
    try {
      params = new URLSearchParams(root.location.search || '');
    } catch (e) {
      return;
    }
    var themeParam = params.get('theme');
    if (themeParam === 'light' || themeParam === 'dark') {
      applyTheme(themeParam);
    }
    var demo = params.get('demo');
    if (!demo) return;
    state.isDemo = true;

    var sampleReading = {
      id: 'demo_1',
      createdAt: '2026-12-31T00:58:00.000Z',
      question: '年底前要不要先发布副业项目？',
      spreadId: 'decision',
      allowReversed: true,
      cards: [
        { cardId: 1, reversed: false, slotIndex: 12 },   // 魔术师 正位
        { cardId: 58, reversed: true, slotIndex: 37 },   // 宝剑九 逆位
        { cardId: 19, reversed: false, slotIndex: 64 }   // 太阳 正位
      ],
      audit: {
        engine: 'WebCrypto CSPRNG (crypto.getRandomValues)',
        algorithm: 'Rejection Sampling + Fisher-Yates (78)',
        method: 'blind-shuffle-draw',
        timestamp: '2026-12-31T00:58:00.000Z',
        allowReversed: true,
        uniqueCheck: true,
        entropyBits: 21.8
      },
      note: '先发最小可用版本验证真实反馈，不再反复焦虑完美度。'
    };

    if (demo === 'setup') {
      state.question = '这周要不要主动约对方深聊一次？';
      els.inputQuestion.value = state.question;
      els.btnClearQuestion.hidden = false;
      state.pickedSlots = [14];
      renderRibbon();
      renderSlots();
      return;
    }

    if (demo === 'revealed') {
      openReadingFromDraw(null, false, sampleReading);
      state.noteOpen = false;
      els.noteSection.hidden = true;
      return;
    }

    if (demo === 'rng') {
      openReadingFromDraw(null, false, sampleReading);
      openDrawer(els.drawerRng);
      renderSelftestReport(RNG.runChiSquareSelfTest(10000));
      return;
    }

    if (demo === 'history') {
      state.history = [
        sampleReading,
        {
          id: 'demo_2',
          createdAt: '2026-12-28T21:14:00.000Z',
          question: '两个合作报价之间该如何取舍？',
          spreadId: 'choice',
          allowReversed: true,
          cards: [
            { cardId: 11, reversed: false, slotIndex: 4 },
            { cardId: 66, reversed: false, slotIndex: 29 },
            { cardId: 42, reversed: true, slotIndex: 55 }
          ],
          audit: sampleReading.audit,
          note: ''
        },
        {
          id: 'demo_3',
          createdAt: '2026-12-24T19:40:00.000Z',
          question: '',
          spreadId: 'timeline',
          allowReversed: true,
          cards: [
            { cardId: 12, reversed: false, slotIndex: 9 },
            { cardId: 53, reversed: false, slotIndex: 41 },
            { cardId: 22, reversed: false, slotIndex: 70 }
          ],
          audit: sampleReading.audit,
          note: '先休息两天再动笔果然顺很多。'
        }
      ];
      openReadingFromDraw(null, false, sampleReading);
      openDrawer(els.drawerHistory);
    }
  }

  function registerServiceWorkerIfSupported() {
    if (!('serviceWorker' in navigator)) return;
    var proto = root.location && root.location.protocol;
    if (proto !== 'https:' && proto !== 'http:') return;
    navigator.serviceWorker.register('./sw.js').catch(function () {
      // 离线打开或本地文件环境静默跳过
    });
  }

  function init() {
    cacheElements();
    var savedTheme = safeStorageGet(STORAGE_KEY_THEME);
    applyTheme(savedTheme || 'dark');

    var savedRev = safeStorageGet(STORAGE_KEY_REVERSED);
    if (savedRev !== null) {
      setReversed(savedRev !== '0');
    } else {
      setReversed(true);
    }

    state.history = loadHistory();
    setSpread('decision');
    shuffleDeck(false);
    bindEvents();
    applyDemoModeIfRequested();
    registerServiceWorkerIfSupported();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
