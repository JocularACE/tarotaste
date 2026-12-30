(function (root) {
  'use strict';

  var STORAGE_KEY_HISTORY = 'tarotaste_history_v1';
  var STORAGE_KEY_THEME = 'tarotaste_theme_v2';
  var STORAGE_KEY_REVERSED = 'tarotaste_allow_reversed_v1';
  var STORAGE_KEY_PWA_GUIDE_DISMISSED = 'tarotaste_pwa_guide_dismissed_v1';
  var IDB_NAME = 'tarotaste_offline_db';
  var IDB_STORE = 'kv';
  var IDB_HISTORY_KEY = 'history_v1';
  var MAX_HISTORY = 200;
  var deletedHistoryIds = {};

  var RNG = root.TaroTaste.RNG;
  var CARDS = root.TaroTaste.CARDS;
  var CatAssets = root.TaroTaste.CatAssets || {};
  var CardArt = root.TaroTaste.CardArt;
  var Spreads = root.TaroTaste.Spreads;

  var state = {
    view: 'setup', // 'setup' | 'reveal'
    spreadId: 'decision',
    intentPreset: 'auto',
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
    theme: 'light',
    isDemo: false,
    swReady: false,
    guideOpen: true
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

    els.imgMascotHero = document.getElementById('img-mascot-hero');
    els.pwaStatusCard = document.getElementById('pwa-status-card');
    els.pwaOfflineBadge = document.getElementById('pwa-offline-badge');
    els.btnTogglePwaGuide = document.getElementById('btn-toggle-pwa-guide');
    els.pwaInstallGuide = document.getElementById('pwa-install-guide');
    els.btnDismissPwaGuide = document.getElementById('btn-dismiss-pwa-guide');
    els.inputQuestion = document.getElementById('input-question');
    els.btnClearQuestion = document.getElementById('btn-clear-question');
    els.intentChips = document.getElementById('intent-chips');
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

    els.revealIntentBadge = document.getElementById('reveal-intent-badge');
    els.revealSpreadName = document.getElementById('reveal-spread-name');
    els.revealTime = document.getElementById('reveal-time');
    els.revealQuestion = document.getElementById('reveal-question');
    els.cardsStage = document.getElementById('cards-stage');
    els.revealPrompt = document.getElementById('reveal-prompt');
    els.btnFlipAll = document.getElementById('btn-flip-all');
    els.interpPanel = document.getElementById('interpretation-panel');
    els.verdictHeroCard = document.getElementById('verdict-hero-card');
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
    els.btnImportHistory = document.getElementById('btn-import-history');
    els.inputImportHistory = document.getElementById('input-import-history');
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
      // 无痕模式静默降级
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
    state.theme = theme === 'dark' ? 'dark' : 'light';
    els.html.setAttribute('data-theme', state.theme);
    els.metaTheme.setAttribute('content', state.theme === 'dark' ? '#1F151B' : '#FFF5F7');
    // 亮色下显示月亮按钮提示可切暗夜，暗色下显示太阳按钮提示可切樱奶
    els.iconMoon.hidden = state.theme === 'dark';
    els.iconSun.hidden = state.theme === 'light';
    safeStorageSet(STORAGE_KEY_THEME, state.theme);
  }

  function initMascotImages() {
    if (els.imgMascotHero && CatAssets.mascotHero) {
      els.imgMascotHero.src = CatAssets.mascotHero;
    }
  }

  function renderIntentChips() {
    var presets = Spreads.INTENT_PRESETS || [];
    els.intentChips.innerHTML = presets.map(function (p) {
      var active = p.id === state.intentPreset;
      return '<button type="button" class="intent-chip' + (active ? ' is-active' : '') + '" data-intent="' + escapeHtml(p.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
        '<span aria-hidden="true">' + escapeHtml(p.icon) + '</span>' +
        '<span>' + escapeHtml(p.label) + '</span>' +
      '</button>';
    }).join('');
  }

  function setIntentPreset(intentId) {
    state.intentPreset = intentId || 'auto';
    var preset = Spreads.getIntentPreset(state.intentPreset);
    if (els.inputQuestion && preset && preset.placeholder) {
      els.inputQuestion.setAttribute('placeholder', preset.placeholder);
    }
    if (state.intentPreset === 'either_or' && state.spreadId !== 'choice') {
      setSpread('choice');
    }
    renderIntentChips();
  }

  function isStandaloneMode() {
    return Boolean(
      (root.navigator && root.navigator.standalone) ||
      (root.matchMedia && root.matchMedia('(display-mode: standalone)').matches)
    );
  }

  function isIOSDevice() {
    var ua = (root.navigator && root.navigator.userAgent) || '';
    var platform = (root.navigator && root.navigator.platform) || '';
    var touchPoints = (root.navigator && root.navigator.maxTouchPoints) || 0;
    return /iPad|iPhone|iPod/i.test(ua) || (platform === 'MacIntel' && touchPoints > 1);
  }

  function requestPersistentStorage() {
    try {
      if (root.navigator && root.navigator.storage && typeof root.navigator.storage.persist === 'function') {
        root.navigator.storage.persist().catch(function () {});
      }
    } catch (e) {
      // 忽略不支持的浏览器
    }
  }

  var offlineDbPromise = null;
  function openOfflineDB() {
    if (offlineDbPromise) return offlineDbPromise;
    if (!root.indexedDB || typeof root.Promise !== 'function') {
      return null;
    }
    offlineDbPromise = new root.Promise(function (resolve) {
      try {
        var req = root.indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = function (evt) {
          var db = evt.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = function () {
          resolve(req.result);
        };
        req.onerror = function () {
          offlineDbPromise = null;
          resolve(null);
        };
      } catch (e) {
        offlineDbPromise = null;
        resolve(null);
      }
    });
    return offlineDbPromise;
  }

  function idbGet(key) {
    var p = openOfflineDB();
    if (!p) return Promise.resolve(null);
    return p.then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(IDB_STORE, 'readonly');
          var req = tx.objectStore(IDB_STORE).get(key);
          req.onsuccess = function () { resolve(req.result === undefined ? null : req.result); };
          req.onerror = function () { resolve(null); };
        } catch (e) {
          resolve(null);
        }
      });
    });
  }

  function idbSet(key, value) {
    var p = openOfflineDB();
    if (!p) return Promise.resolve(false);
    return p.then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(value, key);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (e) {
          resolve(false);
        }
      });
    });
  }

  function mergeHistoryRecords(primary, secondary, deletedMap) {
    var byId = {};
    var del = deletedMap || {};

    function ingest(list) {
      if (!Array.isArray(list)) return;
      for (var i = 0; i < list.length; i++) {
        var rec = list[i];
        if (!rec || !rec.id || del[rec.id]) continue;
        if (!Array.isArray(rec.cards) || rec.cards.length !== 3) continue;
        var prev = byId[rec.id];
        if (!prev) {
          byId[rec.id] = rec;
        } else {
          var recTime = Date.parse(rec.updatedAt || rec.createdAt || '') || 0;
          var prevTime = Date.parse(prev.updatedAt || prev.createdAt || '') || 0;
          var recNoteLen = (rec.note || '').length;
          var prevNoteLen = (prev.note || '').length;
          if (recTime > prevTime || (recTime === prevTime && recNoteLen > prevNoteLen)) {
            byId[rec.id] = rec;
          }
        }
      }
    }

    ingest(primary);
    ingest(secondary);

    var merged = Object.keys(byId).map(function (k) { return byId[k]; });
    merged.sort(function (a, b) {
      var ta = Date.parse(a.createdAt || '') || 0;
      var tb = Date.parse(b.createdAt || '') || 0;
      return tb - ta;
    });
    return merged.slice(0, MAX_HISTORY);
  }

  function updateOfflineStatusUI() {
    if (!els.pwaOfflineBadge) return;
    var count = state.history.length;
    var proto = (root.location && root.location.protocol) || '';
    if (state.swReady) {
      els.pwaOfflineBadge.textContent = '✓ 本机离线已就绪 · 本地记录 ' + count + ' 条';
      els.pwaOfflineBadge.classList.add('is-ready');
    } else if (proto === 'file:') {
      els.pwaOfflineBadge.textContent = '单文件离线模式 · 本地记录 ' + count + ' 条';
      els.pwaOfflineBadge.classList.remove('is-ready');
    } else {
      els.pwaOfflineBadge.textContent = '正在缓存到本机… · 记录 ' + count + ' 条';
      els.pwaOfflineBadge.classList.remove('is-ready');
    }
    if (els.pwaInstallGuide) {
      els.pwaInstallGuide.hidden = !state.guideOpen;
    }
    if (els.btnTogglePwaGuide) {
      els.btnTogglePwaGuide.textContent = state.guideOpen ? '收起装法' : 'iPhone 离线装法';
    }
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
    var sliced = state.history.slice(0, MAX_HISTORY);
    safeStorageSet(STORAGE_KEY_HISTORY, JSON.stringify(sliced));
    idbSet(IDB_HISTORY_KEY, sliced);
    updateOfflineStatusUI();
  }

  function hydrateHistoryFromIDB() {
    if (state.isDemo) return;
    idbGet(IDB_HISTORY_KEY).then(function (idbList) {
      if (!Array.isArray(idbList) || idbList.length === 0) {
        if (state.history.length > 0) {
          idbSet(IDB_HISTORY_KEY, state.history.slice(0, MAX_HISTORY));
        }
        return;
      }
      var merged = mergeHistoryRecords(state.history, idbList, deletedHistoryIds);
      var changed = merged.length !== state.history.length;
      if (!changed) {
        for (var i = 0; i < merged.length; i++) {
          if (merged[i].id !== state.history[i].id || (merged[i].note || '') !== (state.history[i].note || '')) {
            changed = true;
            break;
          }
        }
      }
      state.history = merged;
      if (changed) {
        safeStorageSet(STORAGE_KEY_HISTORY, JSON.stringify(merged));
        idbSet(IDB_HISTORY_KEY, merged);
        if (els.drawerHistory && !els.drawerHistory.hidden) {
          renderHistoryList();
        }
        updateOfflineStatusUI();
      }
    });
  }

  function recordReading(reading) {
    if (state.isDemo) return;
    reading.updatedAt = reading.updatedAt || new Date().toISOString();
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
      els.shuffleMeta.textContent = '已洗牌 · 78 张猫猫就绪';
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
      intentPreset: state.intentPreset,
      allowReversed: state.allowReversed,
      cards: draw.cards,
      audit: draw.audit,
      note: ''
    };

    state.currentReading = reading;
    state.view = 'reveal';
    state.selectedCardIndex = 2; // 默认选中最关键的「建议走向 / 结论」牌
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
    if (viewName === 'setup' || viewName === 'reveal') {
      root.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function renderVerdictHero(analysis, allFlipped, flippedCount) {
    var cardEl = els.verdictHeroCard;
    if (!cardEl) return;

    cardEl.classList.remove('tone-positive', 'tone-caution', 'tone-negative');

    if (!allFlipped) {
      cardEl.innerHTML =
        '<div class="verdict-pending">' +
          '<p class="verdict-pending-title">已翻开 ' + flippedCount + ' / 3 张牌</p>' +
          '<p class="verdict-pending-sub">翻满 3 张立刻揭晓猫猫的最终拍板结论！</p>' +
          '<button type="button" class="btn btn-primary btn-block" id="btn-verdict-flip-rest">🐾 直接翻开剩下的牌</button>' +
        '</div>';
      var quickBtn = document.getElementById('btn-verdict-flip-rest');
      if (quickBtn) {
        quickBtn.addEventListener('click', handleRevealAll);
      }
      return;
    }

    var v = analysis.verdict;
    cardEl.classList.add('tone-' + (v.tone || 'caution'));

    var stickerSrc = v.tone === 'positive'
      ? (CatAssets.verdictYes || CatAssets.mascotHero || '')
      : (CatAssets.verdictCaution || CatAssets.mascotHero || '');

    var actionsHtml = (v.actions || []).map(function (act) {
      return '<li>' + escapeHtml(act) + '</li>';
    }).join('');

    var matrixHtml = (v.quickMatrix || []).map(function (item) {
      return '<div class="quick-pill">' +
        '<span class="quick-pill-label">' + escapeHtml(item.label) + '</span>' +
        '<span class="quick-pill-val">' + escapeHtml(item.value) + '</span>' +
      '</div>';
    }).join('');

    cardEl.innerHTML =
      '<div class="verdict-top">' +
        '<div class="verdict-head-copy">' +
          '<div class="verdict-badge-row">' +
            '<span class="verdict-badge">' + escapeHtml(v.badge) + '</span>' +
            '<span class="mono-meta">' + escapeHtml(v.intentLabel) + '</span>' +
          '</div>' +
          '<h2 class="verdict-headline">' + escapeHtml(v.headline) + '</h2>' +
        '</div>' +
        (stickerSrc
          ? '<div class="verdict-sticker-box" aria-hidden="true"><img class="verdict-sticker-img" src="' + stickerSrc + '" alt="" width="88" height="88"></div>'
          : '') +
      '</div>' +
      '<div class="meter-block">' +
        '<div class="meter-labels"><span>顺风指数</span><span class="mono">' + v.meterPct + '%</span></div>' +
        '<div class="meter-track"><div class="meter-fill" style="width:' + v.meterPct + '%"></div></div>' +
      '</div>' +
      '<p class="verdict-summary">' + escapeHtml(v.summary) + '</p>' +
      '<div class="verdict-actions-box">' +
        '<div class="verdict-actions-title">接下来直接这么做</div>' +
        '<ol class="verdict-action-list">' + actionsHtml + '</ol>' +
      '</div>' +
      '<div class="quick-matrix">' + matrixHtml + '</div>';
  }

  function renderRevealView() {
    var r = state.currentReading;
    if (!r) return;
    var spread = Spreads.getSpread(r.spreadId);
    var detected = Spreads.detectQuestionIntent(r.question || '', r.spreadId, r.intentPreset || 'auto');

    if (els.revealIntentBadge) {
      els.revealIntentBadge.textContent = detected.label;
    }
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
    var analysis = Spreads.analyzeReading(
      r.spreadId,
      r.cards,
      CARDS,
      r.question || '',
      r.intentPreset || 'auto'
    );

    var flippedCount = state.flipped.filter(Boolean).length;
    var allFlipped = flippedCount === 3;
    renderVerdictHero(analysis, allFlipped, flippedCount);

    els.tabFocusSingle.classList.toggle('is-active', state.focusMode === 'single');
    els.tabFocusSingle.setAttribute('aria-selected', state.focusMode === 'single' ? 'true' : 'false');
    els.tabFocusAll.classList.toggle('is-active', state.focusMode === 'all');
    els.tabFocusAll.setAttribute('aria-selected', state.focusMode === 'all' ? 'true' : 'false');
    els.interpHint.textContent = state.focusMode === 'single' ? '点上方牌面切换' : '已展开全部牌位';

    var indices = state.focusMode === 'all'
      ? [0, 1, 2].filter(function (i) { return state.flipped[i]; })
      : [state.flipped[state.selectedCardIndex] ? state.selectedCardIndex : state.flipped.indexOf(true)];

    els.cardDetailContainer.innerHTML = indices.filter(function (i) { return i >= 0; }).map(function (idx) {
      var entry = r.cards[idx];
      var card = CARDS[entry.cardId];
      var pos = spread.positions[idx];
      var rev = entry.reversed;
      var kws = rev ? card.reversedKeywords : card.uprightKeywords;
      var plain = (rev ? card.revPlain : card.upPlain) || (rev ? card.reversedMeaning : card.uprightMeaning);
      var action = (rev ? card.revAction : card.upAction) || (rev ? card.reversedDecision : card.uprightDecision);
      var yesNo = (rev ? card.revYesNo : card.upYesNo) || (rev ? '偏否' : '偏是');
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
            '<span class="chip ' + (rev ? 'chip-reversed' : 'chip-upright') + '">' + (rev ? '逆位' : '正位') + ' · ' + escapeHtml(yesNo) + '</span>' +
            '<span class="chip chip-element">' + escapeHtml(card.element + (card.arcana === 'major' ? ' · 大牌' : ' · 小牌')) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="plain-callout">' +
          '<div class="plain-callout-label">猫猫说人话</div>' +
          '<p>' + escapeHtml(plain) + '</p>' +
        '</div>' +
        '<div class="decision-callout' + (rev ? ' is-reversed' : '') + '">' +
          '<div class="decision-callout-label">明确行动指示</div>' +
          '<p>' + escapeHtml(action) + '</p>' +
        '</div>' +
        '<div class="food-badge-line">' +
          (card.foodPick ? '<span class="food-pill">🍜 对应美食：' + escapeHtml(card.foodPick) + '</span>' : '') +
        '</div>' +
        '<div class="keyword-line">' +
          kws.map(function (kw) {
            return '<span class="kw-item">' + escapeHtml(kw) + '</span>';
          }).join('') +
        '</div>' +
        '<details class="lore-details">' +
          '<summary>查看传统塔罗牌义与猫猫牌面小剧场</summary>' +
          '<div class="lore-body">' +
            (card.catScene ? '<p><strong>猫猫小剧场：</strong>' + escapeHtml(card.catScene) + '</p>' : '') +
            '<p><strong>传统牌义：</strong>' + escapeHtml(meaning) + '</p>' +
            '<p><strong>进阶决策：</strong>' + escapeHtml(decision) + '</p>' +
            '<p><strong>经典画面：</strong>' + escapeHtml(card.imagery) + '</p>' +
          '</div>' +
        '</details>' +
      '</article>';
    }).join('');

    // 格局与元素统计（位于折叠区）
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
    state.selectedCardIndex = 2;
    renderRevealView();
  }

  function handleCopyReading() {
    if (!state.currentReading) return;
    var text = Spreads.formatReadingText(state.currentReading, CARDS);

    function markCopied() {
      els.copyBtnLabel.textContent = '已复制';
      setTimeout(function () {
        els.copyBtnLabel.textContent = '复制结论';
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
    var nowIso = new Date().toISOString();
    state.currentReading.note = els.inputNote.value;
    state.currentReading.updatedAt = nowIso;
    var target = state.history.find(function (item) {
      return item.id === state.currentReading.id;
    });
    if (target) {
      target.note = state.currentReading.note;
      target.updatedAt = nowIso;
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
      var verdict = Spreads.buildDirectVerdict({
        spreadId: item.spreadId,
        drawnCards: item.cards,
        allCards: CARDS,
        question: item.question || '',
        intentPreset: item.intentPreset || 'auto'
      });
      var title = item.question && item.question.trim() ? item.question.trim() : verdict.headline;
      var hasNote = Boolean(item.note && item.note.trim());

      return '<div class="history-item">' +
        '<button type="button" class="history-main" data-id="' + escapeHtml(item.id) + '">' +
          '<div class="history-top">' +
            '<span class="history-spread">' + escapeHtml(verdict.badge) + '</span>' +
            '<span class="history-date">' + escapeHtml(formatDateTime(item.createdAt)) + '</span>' +
            (hasNote ? '<span class="history-note-flag">已记笔记</span>' : '') +
          '</div>' +
          '<div class="history-q">' + escapeHtml(title) + '</div>' +
          '<div class="history-cards-line">' + escapeHtml(spread.shortName + ' · ' + cardSummary) + '</div>' +
        '</button>' +
        '<button type="button" class="history-del" data-del="' + escapeHtml(item.id) + '" aria-label="删除此条记录">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"></line><line x1="18" y1="6" x2="6" y2="18"></line></svg>' +
        '</button>' +
      '</div>';
    }).join('');
  }

  function handleImportHistory(file) {
    if (!file || typeof FileReader !== 'function') return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        var incoming = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.records) ? parsed.records : null);
        if (!incoming) throw new Error('格式无效');
        var valid = incoming.filter(function (rec) {
          return rec && rec.id && Array.isArray(rec.cards) && rec.cards.length === 3;
        });
        if (valid.length === 0) {
          els.historyCountLabel.textContent = '导入失败 · 未找到有效记录';
          return;
        }
        state.history = mergeHistoryRecords(state.history, valid, deletedHistoryIds);
        saveHistory();
        renderHistoryList();
        els.historyCountLabel.textContent = '已导入合并 · 共 ' + state.history.length + ' 条';
      } catch (e) {
        els.historyCountLabel.textContent = '导入失败 · JSON 格式有误';
      }
    };
    reader.onerror = function () {
      els.historyCountLabel.textContent = '导入失败 · 无法读取文件';
    };
    reader.readAsText(file, 'utf-8');
  }

  function handleExportHistory() {
    if (state.history.length === 0) return;
    var payload = JSON.stringify({
      exportedAt: new Date().toISOString(),
      app: 'TaroTaste (韦特三牌 · 猫猫直断)',
      count: state.history.length,
      records: state.history
    }, null, 2);
    var fileName = 'tarotaste-history-' + new Date().toISOString().slice(0, 10) + '.json';

    function triggerDownload() {
      var blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    if (isIOSDevice() && typeof File === 'function' && root.navigator && typeof root.navigator.canShare === 'function' && typeof root.navigator.share === 'function') {
      try {
        var shareFile = new File([payload], fileName, { type: 'application/json' });
        if (root.navigator.canShare({ files: [shareFile] })) {
          root.navigator.share({
            files: [shareFile],
            title: '韦特三牌记录备份'
          }).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            triggerDownload();
          });
          return;
        }
      } catch (e) {
        // 回退至常规下载
      }
    }

    triggerDownload();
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

    if (els.btnTogglePwaGuide) {
      els.btnTogglePwaGuide.addEventListener('click', function () {
        state.guideOpen = !state.guideOpen;
        updateOfflineStatusUI();
      });
    }

    if (els.btnDismissPwaGuide) {
      els.btnDismissPwaGuide.addEventListener('click', function () {
        state.guideOpen = false;
        safeStorageSet(STORAGE_KEY_PWA_GUIDE_DISMISSED, '1');
        updateOfflineStatusUI();
      });
    }

    if (els.btnImportHistory && els.inputImportHistory) {
      els.btnImportHistory.addEventListener('click', function () {
        els.inputImportHistory.value = '';
        els.inputImportHistory.click();
      });
      els.inputImportHistory.addEventListener('change', function () {
        var file = els.inputImportHistory.files && els.inputImportHistory.files[0];
        if (file) handleImportHistory(file);
      });
    }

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

    els.intentChips.addEventListener('click', function (e) {
      var chip = e.target.closest('.intent-chip');
      if (!chip) return;
      setIntentPreset(chip.getAttribute('data-intent'));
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

    els.btnFlipAll.addEventListener('click', handleRevealAll);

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
        deletedHistoryIds[delId] = true;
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

    var customQ = params.get('q');
    var customIntent = params.get('intent') || 'auto';

    var sampleReading = {
      id: 'demo_1',
      createdAt: '2026-12-31T01:40:00.000Z',
      question: customQ || '这件粉色毛衣买还是不买？',
      spreadId: 'decision',
      intentPreset: customIntent,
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
        timestamp: '2026-12-31T01:40:00.000Z',
        allowReversed: true,
        uniqueCheck: true,
        entropyBits: 21.8
      },
      note: ''
    };

    if (demo === 'setup') {
      state.question = customQ || '今天晚上吃什么好？';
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

    if (demo === 'caution') {
      sampleReading.question = customQ || '这支贵价口红买还是不买？';
      sampleReading.cards = [
        { cardId: 52, reversed: false, slotIndex: 6 },   // 宝剑三 正位
        { cardId: 16, reversed: false, slotIndex: 28 },  // 高塔 正位
        { cardId: 68, reversed: false, slotIndex: 51 }   // 星币五 正位
      ];
      openReadingFromDraw(null, false, sampleReading);
      return;
    }

    if (demo === 'eat') {
      sampleReading.question = customQ || '今天晚上吃什么？';
      sampleReading.intentPreset = 'eat';
      sampleReading.cards = [
        { cardId: 37, reversed: false, slotIndex: 11 },
        { cardId: 64, reversed: false, slotIndex: 22 },
        { cardId: 36, reversed: false, slotIndex: 49 }
      ];
      openReadingFromDraw(null, false, sampleReading);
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
          question: '吃火锅还是日料？',
          spreadId: 'choice',
          intentPreset: 'either_or',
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
          question: '今天晚上吃什么？',
          spreadId: 'timeline',
          intentPreset: 'eat',
          allowReversed: true,
          cards: [
            { cardId: 12, reversed: false, slotIndex: 9 },
            { cardId: 53, reversed: false, slotIndex: 41 },
            { cardId: 22, reversed: false, slotIndex: 70 }
          ],
          audit: sampleReading.audit,
          note: '真的去吃了，超级好吃！'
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
    var hadController = !!navigator.serviceWorker.controller;
    if (hadController) {
      state.swReady = true;
      updateOfflineStatusUI();
    }
    // 旧版本缓存升级后，新 SW 接管时自动刷新一次拿到新首页
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) return;
      hadController = false;
      root.location.reload();
    });
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(function () {
      // 离线打开或本地文件环境静默跳过
    });
    if (navigator.serviceWorker.ready && typeof navigator.serviceWorker.ready.then === 'function') {
      navigator.serviceWorker.ready.then(function () {
        state.swReady = true;
        updateOfflineStatusUI();
      }).catch(function () {});
    }
  }

  function init() {
    cacheElements();
    var savedTheme = safeStorageGet(STORAGE_KEY_THEME);
    applyTheme(savedTheme || 'light');

    initMascotImages();

    var savedRev = safeStorageGet(STORAGE_KEY_REVERSED);
    if (savedRev !== null) {
      setReversed(savedRev !== '0');
    } else {
      setReversed(true);
    }

    state.history = loadHistory();
    state.guideOpen = !(isStandaloneMode() || safeStorageGet(STORAGE_KEY_PWA_GUIDE_DISMISSED) === '1');
    updateOfflineStatusUI();
    renderIntentChips();
    setSpread('decision');
    shuffleDeck(false);
    bindEvents();
    applyDemoModeIfRequested();
    requestPersistentStorage();
    hydrateHistoryFromIDB();
    registerServiceWorkerIfSupported();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
