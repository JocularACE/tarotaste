(function (root) {
  'use strict';

  var CatAssets = (root.TaroTaste && root.TaroTaste.CatAssets) || null;
  if (!CatAssets && typeof require === 'function') {
    try {
      CatAssets = require('./cat-assets.js');
    } catch (e) {
      CatAssets = null;
    }
  }

  var OUTLINE = '#6D4150';
  var INK = '#3B232A';
  var INK_SOFT = '#7A5260';

  var SUIT_COLORS = {
    wands: { main: '#DF5A72', sec: '#F29AB0', soft: '#FFE2E8', sky: '#FFF4F6', accent: '#FFB36B' },
    cups: { main: '#CC5595', sec: '#EC9EC8', soft: '#FCE2F1', sky: '#FFF3FA', accent: '#FF8AB8' },
    swords: { main: '#7E60B8', sec: '#BBA4E4', soft: '#EAE2FA', sky: '#F7F4FF', accent: '#9CC6F5' },
    pentacles: { main: '#C4744A', sec: '#E8B388', soft: '#FCEAD9', sky: '#FFF8F2', accent: '#F2B84B' },
    major: { main: '#C84678', sec: '#8C4A7E', soft: '#FFE4EE', sky: '#FFF2F7', accent: '#E8A55A' }
  };

  var FUR = {
    white: { body: '#FFFDFB', patch: '#FDE8EE', ear: '#F8B6C8' },
    cream: { body: '#FFF2E1', patch: '#F6D3B3', ear: '#F8B6C8' },
    ginger: { body: '#F8BE8C', patch: '#E9955B', ear: '#F8B6C8', belly: '#FFF6EB' },
    calico: { body: '#FFF9F4', patch: '#F3AD76', patch2: '#9E7878', ear: '#F8B6C8' },
    pink: { body: '#FCE4EC', patch: '#F4B8CC', ear: '#F28FB0', belly: '#FFF9FB' },
    lilac: { body: '#ECE3F8', patch: '#C8B4E8', ear: '#F2A9CA', belly: '#FCF9FF' },
    black: { body: '#533B48', patch: '#6D4F5F', ear: '#E9A2BA', belly: '#7E6070' },
    cocoa: { body: '#BC8C74', patch: '#9A6C58', ear: '#F2A9B8', belly: '#FFF2E8' },
    grey: { body: '#C6BCC8', patch: '#A496A8', ear: '#F4AEC2', belly: '#FAF6FB' }
  };

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sparkle(x, y, r, color, opacity) {
    var op = opacity === undefined ? 0.9 : opacity;
    var k = r * 0.28;
    var fmt = function (n) { return Number(n).toFixed(1); };
    return '<path d="M' + fmt(x) + ' ' + fmt(y - r) +
      ' Q' + fmt(x) + ' ' + fmt(y - k) + ' ' + fmt(x + r) + ' ' + fmt(y) +
      ' Q' + fmt(x) + ' ' + fmt(y + k) + ' ' + fmt(x) + ' ' + fmt(y + r) +
      ' Q' + fmt(x) + ' ' + fmt(y + k) + ' ' + fmt(x - r) + ' ' + fmt(y) +
      ' Q' + fmt(x) + ' ' + fmt(y - k) + ' ' + fmt(x) + ' ' + fmt(y - r) + ' Z"' +
      ' fill="' + (color || '#F4C571') + '" opacity="' + op + '"/>';
  }

  function heart(x, y, s, fill, stroke) {
    var st = stroke ? ' stroke="' + stroke + '" stroke-width="1.2"' : '';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M0 7 C-8 1 -11 -4 -6.5 -7.5 C-3.2 -10 0 -7 0 -4 C0 -7 3.2 -10 6.5 -7.5 C11 -4 8 1 0 7 Z" fill="' + (fill || '#F0759D') + '"' + st + '/>' +
      '</g>';
  }

  function petal(x, y, r, rot, fill, opacity) {
    var op = opacity === undefined ? 0.85 : opacity;
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ')" opacity="' + op + '">' +
      '<path d="M0 ' + (-r) + ' C' + (r * 0.85) + ' ' + (-r * 0.4) + ' ' + (r * 0.7) + ' ' + (r * 0.8) + ' 0 ' + r + ' C' + (-r * 0.7) + ' ' + (r * 0.8) + ' ' + (-r * 0.85) + ' ' + (-r * 0.4) + ' 0 ' + (-r) + ' Z" fill="' + (fill || '#F9BDD0') + '"/>' +
      '</g>';
  }

  function pawPrint(x, y, s, color, opacity) {
    var c = color || '#E88FB0';
    var op = opacity === undefined ? 0.75 : opacity;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')" fill="' + c + '" opacity="' + op + '">' +
      '<ellipse cx="0" cy="3" rx="5.2" ry="4.2"/>' +
      '<circle cx="-5.5" cy="-3.2" r="2.2"/>' +
      '<circle cx="-2" cy="-5.8" r="2.3"/>' +
      '<circle cx="2" cy="-5.8" r="2.3"/>' +
      '<circle cx="5.5" cy="-3.2" r="2.2"/>' +
      '</g>';
  }

  function cloud(x, y, s, fill) {
    var c = fill || '#FFFFFF';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')" opacity="0.88">' +
      '<path d="M-20 6 Q-24 0 -17 -3 Q-14 -12 -4 -10 Q3 -18 12 -10 Q22 -10 22 -1 Q26 4 20 8 Z" fill="' + c + '" stroke="' + OUTLINE + '" stroke-width="0.9" stroke-opacity="0.22"/>' +
      '</g>';
  }

  function flower(x, y, s, petalColor, centerColor) {
    var pc = petalColor || '#FFC2D6';
    var cc = centerColor || '#FFD978';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<circle cx="0" cy="-5.2" r="3.6" fill="' + pc + '"/>' +
      '<circle cx="5" cy="-1.6" r="3.6" fill="' + pc + '"/>' +
      '<circle cx="3.1" cy="4.2" r="3.6" fill="' + pc + '"/>' +
      '<circle cx="-3.1" cy="4.2" r="3.6" fill="' + pc + '"/>' +
      '<circle cx="-5" cy="-1.6" r="3.6" fill="' + pc + '"/>' +
      '<circle cx="0" cy="0" r="2.7" fill="' + cc + '"/>' +
      '</g>';
  }

  function drawSun(x, y, r, color) {
    var rays = [];
    for (var i = 0; i < 12; i++) {
      var a = (i * 30) * Math.PI / 180;
      var x1 = (x + Math.cos(a) * (r + 3)).toFixed(1);
      var y1 = (y + Math.sin(a) * (r + 3)).toFixed(1);
      var x2 = (x + Math.cos(a) * (r + (i % 2 === 0 ? 11 : 7))).toFixed(1);
      var y2 = (y + Math.sin(a) * (r + (i % 2 === 0 ? 11 : 7))).toFixed(1);
      rays.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (color || '#F2B25C') + '" stroke-width="2" stroke-linecap="round"/>');
    }
    return rays.join('') + '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#FFE39E" stroke="' + (color || '#E89B46') + '" stroke-width="1.6"/>';
  }

  /**
   * 樱花粉月眠小猫牌背（内嵌离线绘本插画 + 柔和金粉双框与四角小肉垫）
   */
  function renderCardBackSVG() {
    var imgTag = '';
    if (CatAssets && CatAssets.cardBackArt) {
      imgTag = '<image href="' + CatAssets.cardBackArt + '" x="10" y="10" width="180" height="320" preserveAspectRatio="xMidYMid slice"/>';
    } else {
      // 无图环境下的矢量弯月睡猫兜底
      imgTag =
        '<rect x="10" y="10" width="180" height="320" rx="10" fill="#FAD4E2"/>' +
        cloud(55, 222, 0.9, '#FFF7FA') +
        cloud(145, 238, 0.85, '#FFF7FA') +
        '<path d="M108 110 A50 50 0 1 0 108 210 A36 36 0 1 1 108 110 Z" fill="#FBE5D8" stroke="#D5869C" stroke-width="2"/>' +
        drawKawaiiCat({ cx: 108, cy: 178, scale: 0.72, fur: 'white', eyes: 'sleep', tail: true, belly: false, noBody: false, bow: '#F29AB8' }) +
        sparkle(60, 96, 6, '#F4C571', 0.95) +
        sparkle(146, 114, 5, '#FFF5F8', 0.95) +
        petal(48, 178, 5, 25, '#F6A8C4', 0.85) +
        petal(152, 186, 4.5, -20, '#F6A8C4', 0.85);
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 340" class="tarot-svg tarot-svg-back" role="img" aria-label="猫猫塔罗牌背">' +
      '<rect x="0" y="0" width="200" height="340" rx="14" fill="#FAD4E2"/>' +
      imgTag +
      // 用柔和奶油粉遮角边框确保与外圆角严丝合缝，不依赖 clipPath ID
      '<rect x="3" y="3" width="194" height="334" rx="12" fill="none" stroke="#FAD4E2" stroke-width="7"/>' +
      '<rect x="8" y="8" width="184" height="324" rx="10" fill="none" stroke="#D85A8A" stroke-width="2"/>' +
      '<rect x="14" y="14" width="172" height="312" rx="7" fill="none" stroke="#FFFBFD" stroke-width="1.4" opacity="0.9"/>' +
      '<rect x="19" y="19" width="162" height="302" rx="5" fill="none" stroke="#E7A6BC" stroke-width="0.8" stroke-dasharray="3 3"/>' +
      pawPrint(30, 30, 0.72, '#D85A8A', 0.62) +
      pawPrint(170, 30, 0.72, '#D85A8A', 0.62) +
      pawPrint(30, 310, 0.72, '#D85A8A', 0.62) +
      pawPrint(170, 310, 0.72, '#D85A8A', 0.62) +
      sparkle(100, 30, 5, '#E2A65A', 0.9) +
      sparkle(100, 310, 5, '#E2A65A', 0.9) +
      '</svg>';
  }

  /**
   * 统一 Q 版团子小猫绘制器（圆脸+粉内耳+腮红+亮眼/开心弯眼+小爪+可选配饰）
   */
  function drawKawaiiCat(opts) {
    var o = opts || {};
    var cx = o.cx !== undefined ? o.cx : 100;
    var cy = o.cy !== undefined ? o.cy : 170;
    var s = o.scale !== undefined ? o.scale : 1;
    var fur = FUR[o.fur] || FUR.white;
    var eyeColor = o.fur === 'black' ? '#FFE8A3' : '#432830';
    var noseColor = '#EB8EA9';
    var flip = o.flipX ? ' scale(-1,1)' : '';
    var rot = o.rot ? ' rotate(' + o.rot + ')' : '';
    var parts = [];

    parts.push('<g transform="translate(' + cx.toFixed(1) + ',' + cy.toFixed(1) + ')' + rot + flip + ' scale(' + s.toFixed(3) + ')">');

    // 尾巴
    if (o.tail !== false && !o.bustOnly) {
      parts.push('<path d="M22 36 C44 36 48 16 39 10 C35 8 33 14 35 19 C38 25 32 29 20 29 Z" fill="' + fur.body + '" stroke="' + OUTLINE + '" stroke-width="2" stroke-linejoin="round"/>');
      if (o.fur === 'ginger' || o.fur === 'calico') {
        parts.push('<path d="M37 16 Q42 18 40 22" fill="none" stroke="' + fur.patch + '" stroke-width="2.2" stroke-linecap="round"/>');
      }
    }

    // 小身体
    if (!o.noBody) {
      if (o.cape) {
        parts.push('<path d="M-24 12 C-34 26 -36 44 -28 50 L28 50 C36 44 34 26 24 12 Z" fill="' + o.cape + '" stroke="' + OUTLINE + '" stroke-width="2" stroke-linejoin="round"/>');
      }
      parts.push('<path d="M-24 12 C-30 28 -28 48 -14 52 L14 52 C28 48 30 28 24 12 Z" fill="' + fur.body + '" stroke="' + OUTLINE + '" stroke-width="2.1" stroke-linejoin="round"/>');
      if (!o.cape) {
        parts.push('<ellipse cx="0" cy="34" rx="14" ry="13" fill="' + (fur.belly || '#FFFDFB') + '" opacity="0.88"/>');
      }
      if (o.cloak) {
        parts.push('<path d="M-26 11 C-32 28 -30 48 -20 52 L-8 52 C-10 34 -8 22 0 18 C8 22 10 34 8 52 L20 52 C30 48 32 28 26 11 Q0 24 -26 11 Z" fill="' + o.cloak + '" stroke="' + OUTLINE + '" stroke-width="1.8" stroke-linejoin="round"/>');
      }
      if (o.scarf) {
        parts.push('<path d="M-22 13 Q0 21 22 13 L20 21 Q0 28 -20 21 Z" fill="' + o.scarf + '" stroke="' + OUTLINE + '" stroke-width="1.5"/>');
        parts.push('<path d="M6 19 L14 34 L4 32 L1 21 Z" fill="' + o.scarf + '" stroke="' + OUTLINE + '" stroke-width="1.4" stroke-linejoin="round"/>');
      }
      // 小脚掌
      if (!o.bustOnly) {
        parts.push('<ellipse cx="-12" cy="51" rx="8.5" ry="5.5" fill="' + fur.body + '" stroke="' + OUTLINE + '" stroke-width="1.9"/>');
        parts.push('<ellipse cx="12" cy="51" rx="8.5" ry="5.5" fill="' + fur.body + '" stroke="' + OUTLINE + '" stroke-width="1.9"/>');
      }
      // 手爪
      if (o.paws === 'up') {
        parts.push('<ellipse cx="-26" cy="14" rx="7.5" ry="9" transform="rotate(-24 -26 14)" fill="' + fur.body + '" stroke="' + OUTLINE + '" stroke-width="1.9"/>');
        parts.push('<circle cx="-26" cy="15" r="2.8" fill="#F9A8BF"/>');
        parts.push('<ellipse cx="26" cy="14" rx="7.5" ry="9" transform="rotate(24 26 14)" fill="' + fur.body + '" stroke="' + OUTLINE + '" stroke-width="1.9"/>');
        parts.push('<circle cx="26" cy="15" r="2.8" fill="#F9A8BF"/>');
      } else if (o.paws !== 'none') {
        parts.push('<ellipse cx="-14" cy="28" rx="6.5" ry="5.5" fill="' + fur.body + '" stroke="' + OUTLINE + '" stroke-width="1.7"/>');
        parts.push('<ellipse cx="14" cy="28" rx="6.5" ry="5.5" fill="' + fur.body + '" stroke="' + OUTLINE + '" stroke-width="1.7"/>');
      }
      // 胸前蝴蝶结 / 铃铛
      if (o.bow) {
        parts.push('<g transform="translate(0,17)">' +
          '<path d="M0 0 L-9 -5 C-11 -2 -11 3 -8 5 Z" fill="' + o.bow + '" stroke="' + OUTLINE + '" stroke-width="1.3" stroke-linejoin="round"/>' +
          '<path d="M0 0 L9 -5 C11 -2 11 3 8 5 Z" fill="' + o.bow + '" stroke="' + OUTLINE + '" stroke-width="1.3" stroke-linejoin="round"/>' +
          '<circle cx="0" cy="0" r="2.8" fill="#FFE08B" stroke="' + OUTLINE + '" stroke-width="1.2"/>' +
          '</g>');
      } else if (o.bell) {
        parts.push('<path d="M-19 13 Q0 19 19 13" fill="none" stroke="' + (o.collar || '#E45D89') + '" stroke-width="3.2" stroke-linecap="round"/>');
        parts.push('<circle cx="0" cy="19" r="4.5" fill="#F8D270" stroke="' + OUTLINE + '" stroke-width="1.4"/>');
        parts.push('<line x1="-2.5" y1="20" x2="2.5" y2="20" stroke="' + OUTLINE + '" stroke-width="1"/>');
      }
    }

    // 耳朵
    parts.push('<path d="M-28 -16 L-31 -43 Q-27 -47 -19 -41 L-8 -30 Z" fill="' + fur.body + '" stroke="' + OUTLINE + '" stroke-width="2.2" stroke-linejoin="round"/>');
    parts.push('<path d="M-25 -21 L-27 -38 Q-24 -41 -19 -36 L-12 -28 Z" fill="' + fur.ear + '" opacity="0.88"/>');
    parts.push('<path d="M28 -16 L31 -43 Q27 -47 19 -41 L8 -30 Z" fill="' + fur.body + '" stroke="' + OUTLINE + '" stroke-width="2.2" stroke-linejoin="round"/>');
    parts.push('<path d="M25 -21 L27 -38 Q24 -41 19 -36 L12 -28 Z" fill="' + fur.ear + '" opacity="0.88"/>');

    // 圆脸蛋
    parts.push('<ellipse cx="0" cy="-12" rx="34" ry="27" fill="' + fur.body + '" stroke="' + OUTLINE + '" stroke-width="2.2"/>');

    // 花斑 / 虎斑
    if (o.fur === 'calico') {
      parts.push('<path d="M-29 -24 C-22 -36 -6 -37 -2 -28 C-10 -20 -18 -14 -31 -14 Z" fill="' + fur.patch + '" opacity="0.9"/>');
      parts.push('<path d="M29 -24 C22 -36 10 -37 7 -27 C14 -20 20 -15 31 -14 Z" fill="' + fur.patch2 + '" opacity="0.85"/>');
    } else if (o.fur === 'ginger') {
      parts.push('<path d="M-6 -36 L-5 -27 M0 -37 L0 -26 M6 -36 L5 -27" stroke="' + fur.patch + '" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>');
    } else if (o.fur === 'lilac' || o.fur === 'grey') {
      parts.push('<path d="M-5 -35 L-4 -29 M0 -36 L0 -28 M5 -35 L4 -29" stroke="' + fur.patch + '" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>');
    }

    // 腮红
    parts.push('<ellipse cx="-20" cy="-7" rx="7" ry="4.2" fill="#FBAEC3" opacity="0.65"/>');
    parts.push('<ellipse cx="20" cy="-7" rx="7" ry="4.2" fill="#FBAEC3" opacity="0.65"/>');

    // 眼睛
    var eyeMode = o.eyes || 'round';
    if (eyeMode === 'happy') {
      parts.push('<path d="M-18 -13 Q-12 -20 -6 -13" fill="none" stroke="' + eyeColor + '" stroke-width="2.6" stroke-linecap="round"/>');
      parts.push('<path d="M6 -13 Q12 -20 18 -13" fill="none" stroke="' + eyeColor + '" stroke-width="2.6" stroke-linecap="round"/>');
    } else if (eyeMode === 'sleep') {
      parts.push('<path d="M-18 -13 Q-12 -8 -6 -13" fill="none" stroke="' + eyeColor + '" stroke-width="2.4" stroke-linecap="round"/>');
      parts.push('<path d="M6 -13 Q12 -8 18 -13" fill="none" stroke="' + eyeColor + '" stroke-width="2.4" stroke-linecap="round"/>');
    } else if (eyeMode === 'wink') {
      parts.push('<circle cx="-12" cy="-13" r="4.6" fill="' + eyeColor + '"/>');
      parts.push('<circle cx="-10.5" cy="-14.6" r="1.8" fill="#FFFFFF"/>');
      parts.push('<circle cx="-13.6" cy="-11.4" r="0.9" fill="#FFFFFF"/>');
      parts.push('<path d="M6 -13 Q12 -19 18 -13" fill="none" stroke="' + eyeColor + '" stroke-width="2.5" stroke-linecap="round"/>');
    } else if (eyeMode === 'calm') {
      parts.push('<circle cx="-12" cy="-13" r="4.3" fill="' + eyeColor + '"/>');
      parts.push('<circle cx="-10.6" cy="-14.5" r="1.6" fill="#FFFFFF"/>');
      parts.push('<circle cx="12" cy="-13" r="4.3" fill="' + eyeColor + '"/>');
      parts.push('<circle cx="13.4" cy="-14.5" r="1.6" fill="#FFFFFF"/>');
    } else {
      parts.push('<circle cx="-12" cy="-13" r="5" fill="' + eyeColor + '"/>');
      parts.push('<circle cx="-10.2" cy="-14.8" r="2" fill="#FFFFFF"/>');
      parts.push('<circle cx="-13.8" cy="-11.2" r="1" fill="#FFFFFF"/>');
      parts.push('<circle cx="12" cy="-13" r="5" fill="' + eyeColor + '"/>');
      parts.push('<circle cx="13.8" cy="-14.8" r="2" fill="#FFFFFF"/>');
      parts.push('<circle cx="10.2" cy="-11.2" r="1" fill="#FFFFFF"/>');
    }

    // 鼻子和 ω 嘴
    parts.push('<path d="M-2.8 -8.2 Q0 -9.6 2.8 -8.2 Q0 -5 0 -5 Z" fill="' + noseColor + '"/>');
    if (eyeMode === 'happy' || o.mouth === 'open') {
      parts.push('<path d="M-6 -4 Q-3 0 0 -4 Q3 0 6 -4" fill="none" stroke="' + OUTLINE + '" stroke-width="1.8" stroke-linecap="round"/>');
      parts.push('<path d="M-3.5 -2.5 Q0 3.5 3.5 -2.5 Z" fill="#F294AF" stroke="' + OUTLINE + '" stroke-width="1"/>');
    } else {
      parts.push('<path d="M-5.5 -4 Q-2.8 0 0 -4 Q2.8 0 5.5 -4" fill="none" stroke="' + OUTLINE + '" stroke-width="1.7" stroke-linecap="round"/>');
    }

    // 短胡须
    parts.push('<line x1="-26" y1="-10" x2="-38" y2="-13" stroke="' + OUTLINE + '" stroke-width="1.2" stroke-linecap="round" opacity="0.68"/>');
    parts.push('<line x1="-26" y1="-5" x2="-39" y2="-4" stroke="' + OUTLINE + '" stroke-width="1.2" stroke-linecap="round" opacity="0.68"/>');
    parts.push('<line x1="26" y1="-10" x2="38" y2="-13" stroke="' + OUTLINE + '" stroke-width="1.2" stroke-linecap="round" opacity="0.68"/>');
    parts.push('<line x1="26" y1="-5" x2="39" y2="-4" stroke="' + OUTLINE + '" stroke-width="1.2" stroke-linecap="round" opacity="0.68"/>');

    // 头饰
    if (o.hat === 'wizard') {
      parts.push('<ellipse cx="0" cy="-35" rx="32" ry="7" fill="#9E76CA" stroke="' + OUTLINE + '" stroke-width="2"/>');
      parts.push('<path d="M-19 -35 Q-6 -64 4 -72 Q12 -52 19 -35 Z" fill="#8B62B8" stroke="' + OUTLINE + '" stroke-width="2" stroke-linejoin="round"/>');
      parts.push(sparkle(2, -52, 4.5, '#FFE08B', 1));
    } else if (o.hat === 'crown') {
      parts.push('<path d="M-16 -34 L-18 -51 L-7 -42 L0 -55 L7 -42 L18 -51 L16 -34 Z" fill="#F9CF6B" stroke="' + OUTLINE + '" stroke-width="1.8" stroke-linejoin="round"/>');
      parts.push('<circle cx="0" cy="-42" r="2.6" fill="#EB6C96"/>');
    } else if (o.hat === 'flowers') {
      parts.push(flower(-16, -34, 0.78, '#FFAEC7', '#FFE082'));
      parts.push(flower(0, -37, 0.92, '#FFF1F6', '#F8BC66'));
      parts.push(flower(16, -34, 0.78, '#FFCADC', '#FFE082'));
    } else if (o.hat === 'moon') {
      parts.push('<path d="M0 -55 A12 12 0 1 0 0 -33 A8 8 0 1 1 0 -55 Z" transform="rotate(-90 0 -44)" fill="#FBE08C" stroke="' + OUTLINE + '" stroke-width="1.4"/>');
      parts.push('<circle cx="0" cy="-44" r="3" fill="#FFF7FB"/>');
    } else if (o.hat === 'beret') {
      parts.push('<path d="M-24 -30 C-26 -46 6 -52 24 -38 C28 -33 20 -26 -24 -30 Z" fill="' + (o.hatColor || '#E57A9E') + '" stroke="' + OUTLINE + '" stroke-width="1.9"/>');
      parts.push('<circle cx="4" cy="-46" r="3" fill="' + (o.hatColor || '#E57A9E') + '" stroke="' + OUTLINE + '" stroke-width="1.4"/>');
    } else if (o.hat === 'hood') {
      parts.push('<path d="M-36 -8 C-40 -34 -22 -48 0 -48 C22 -48 40 -34 36 -8 C34 -24 22 -36 0 -36 C-22 -36 -34 -24 -36 -8 Z" fill="' + (o.hatColor || '#7E6584') + '" stroke="' + OUTLINE + '" stroke-width="2"/>');
    } else if (o.hat === 'horns') {
      parts.push('<path d="M-22 -35 L-28 -52 L-13 -40 Z" fill="#D85B82" stroke="' + OUTLINE + '" stroke-width="1.7" stroke-linejoin="round"/>');
      parts.push('<path d="M22 -35 L28 -52 L13 -40 Z" fill="#D85B82" stroke="' + OUTLINE + '" stroke-width="1.7" stroke-linejoin="round"/>');
    } else if (o.hat === 'mitre') {
      parts.push('<path d="M-15 -34 Q-16 -56 0 -64 Q16 -56 15 -34 Z" fill="#FFF9F6" stroke="' + OUTLINE + '" stroke-width="1.8"/>');
      parts.push('<path d="M0 -55 L0 -40 M-6 -47 L6 -47" stroke="#DF9658" stroke-width="2.2" stroke-linecap="round"/>');
    } else if (o.hat === 'earbow') {
      parts.push('<g transform="translate(-18,-36) rotate(-18)">' +
        '<path d="M0 0 L-8 -5 C-10 -1 -10 3 -7 5 Z" fill="' + (o.hatColor || '#D89DE8') + '" stroke="' + OUTLINE + '" stroke-width="1.3"/>' +
        '<path d="M0 0 L8 -5 C10 -1 10 3 7 5 Z" fill="' + (o.hatColor || '#D89DE8') + '" stroke="' + OUTLINE + '" stroke-width="1.3"/>' +
        '<circle cx="0" cy="0" r="2.5" fill="#FFE08B" stroke="' + OUTLINE + '" stroke-width="1.1"/>' +
        '</g>');
    } else if (o.hat === 'straw') {
      parts.push('<ellipse cx="0" cy="-35" rx="33" ry="6.5" fill="#F8DE9A" stroke="' + OUTLINE + '" stroke-width="1.8"/>');
      parts.push('<path d="M-17 -35 Q-16 -50 0 -50 Q16 -50 17 -35 Z" fill="#F8DE9A" stroke="' + OUTLINE + '" stroke-width="1.8"/>');
      parts.push('<rect x="-17" y="-40" width="34" height="5" rx="2" fill="#EC7E9E"/>');
    }

    // 翅膀
    if (o.wings) {
      parts.push('<g opacity="0.92">' +
        '<path d="M-24 16 C-50 4 -54 24 -36 30 C-48 34 -42 46 -22 38 Z" fill="#FFF9FC" stroke="' + OUTLINE + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M24 16 C50 4 54 24 36 30 C48 34 42 46 22 38 Z" fill="#FFF9FC" stroke="' + OUTLINE + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        '</g>');
    }

    parts.push('</g>');
    return parts.join('');
  }

  /**
   * 粉彩猫猫版画四花色符号（中心 0,0）
   */
  function drawSuitSymbol(suit, x, y, scale, rotDeg) {
    var s = scale || 1;
    var r = rotDeg || 0;
    var c = SUIT_COLORS[suit] || SUIT_COLORS.major;
    var t = 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')' +
      (r ? ' rotate(' + r + ')' : '') +
      ' scale(' + s.toFixed(3) + ')';

    if (suit === 'wands') {
      // 猫爪樱花魔法杖
      return '<g transform="' + t + '">' +
        '<line x1="0" y1="-6" x2="0" y2="20" stroke="' + c.main + '" stroke-width="3.6" stroke-linecap="round"/>' +
        '<path d="M0 10 C-8 6 -10 0 -3 2" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.3"/>' +
        '<path d="M0 4 C8 0 10 -6 3 -4" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.3"/>' +
        '<circle cx="0" cy="-11" r="8.2" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.7"/>' +
        '<path d="M0 -17 L2 -13 L6.5 -12.5 L3.2 -9.5 L4 -5 L0 -7.2 L-4 -5 L-3.2 -9.5 L-6.5 -12.5 L-2 -13 Z" fill="' + c.accent + '" stroke="' + c.main + '" stroke-width="0.8"/>' +
        '</g>';
    }

    if (suit === 'cups') {
      // 猫耳草莓爱心圣杯
      return '<g transform="' + t + '">' +
        '<path d="M-11 -14 L-8 -20 L-3 -14 M11 -14 L8 -20 L3 -14" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<path d="M-12 -14 L12 -14 C12 0 7 6 0 7 C-7 6 -12 0 -12 -14 Z" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.7" stroke-linejoin="round"/>' +
        heart(0, -4, 0.56, c.accent, c.main) +
        '<line x1="0" y1="7" x2="0" y2="16" stroke="' + c.main + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M-8 17 L8 17 C6 13.5 -6 13.5 -8 17 Z" fill="' + c.main + '"/>' +
        '</g>';
    }

    if (suit === 'swords') {
      // 星翼水晶爱心剑
      return '<g transform="' + t + '">' +
        '<polygon points="0,-21 4.2,-10 3.2,8 -3.2,8 -4.2,-10" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<line x1="0" y1="-19" x2="0" y2="6" stroke="#FFFFFF" stroke-width="1.2" opacity="0.85"/>' +
        '<path d="M-13 6 Q-6 2 -3 7 L-11 11 Z" fill="' + c.accent + '" stroke="' + c.main + '" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<path d="M13 6 Q6 2 3 7 L11 11 Z" fill="' + c.accent + '" stroke="' + c.main + '" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<rect x="-2.4" y="8" width="4.8" height="8" rx="1.5" fill="' + c.main + '"/>' +
        '<circle cx="0" cy="18.5" r="3" fill="' + c.accent + '" stroke="' + c.main + '" stroke-width="1.2"/>' +
        '</g>';
    }

    // pentacles: 猫肉垫星芒金币
    return '<g transform="' + t + '">' +
      '<circle cx="0" cy="0" r="15" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.9"/>' +
      '<circle cx="0" cy="0" r="11.5" fill="#FFF9E8" stroke="' + c.accent + '" stroke-width="1.2"/>' +
      pawPrint(0, 1, 1.05, c.main, 0.92) +
      '</g>';
  }

  /**
   * 拱窗上半区小阿卡纳点数阵列（留出下方空间给可爱互动小猫）
   */
  var PIP_LAYOUTS = {
    2: [[72, 118, 1.24], [128, 118, 1.24]],
    3: [[64, 130, 1.02], [100, 92, 1.06], [136, 130, 1.02]],
    4: [[72, 92, 0.82], [128, 92, 0.82], [72, 148, 0.82], [128, 148, 0.82]],
    5: [[66, 90, 0.76], [134, 90, 0.76], [100, 120, 0.80], [66, 150, 0.76], [134, 150, 0.76]],
    6: [[66, 88, 0.74], [100, 88, 0.74], [134, 88, 0.74], [66, 144, 0.74], [100, 144, 0.74], [134, 144, 0.74]],
    7: [[62, 86, 0.68], [100, 86, 0.68], [138, 86, 0.68], [100, 118, 0.68], [62, 150, 0.68], [100, 150, 0.68], [138, 150, 0.68]],
    8: [[58, 88, 0.64], [86, 88, 0.64], [114, 88, 0.64], [142, 88, 0.64], [58, 142, 0.64], [86, 142, 0.64], [114, 142, 0.64], [142, 142, 0.64]],
    9: [[62, 82, 0.58], [100, 82, 0.58], [138, 82, 0.58], [62, 118, 0.58], [100, 118, 0.58], [138, 118, 0.58], [62, 154, 0.58], [100, 154, 0.58], [138, 154, 0.58]],
    10: [[56, 82, 0.54], [85, 82, 0.54], [115, 82, 0.54], [144, 82, 0.54], [76, 118, 0.54], [124, 118, 0.54], [56, 154, 0.54], [85, 154, 0.54], [115, 154, 0.54], [144, 154, 0.54]]
  };

  function getMinorRank(num) {
    var map = {
      ACE: 1, II: 2, III: 3, IV: 4, V: 5,
      VI: 6, VII: 7, VIII: 8, IX: 9, X: 10
    };
    return map[num] || null;
  }

  function renderMinorIllustration(card) {
    var suit = card.suit;
    var c = SUIT_COLORS[suit];
    var rank = getMinorRank(card.num);
    var suitFur = { wands: 'ginger', cups: 'white', swords: 'lilac', pentacles: 'cream' }[suit] || 'pink';
    var suitBow = { wands: '#F29AB0', cups: '#F59AC3', swords: '#BBA4E4', pentacles: '#E8B388' }[suit] || '#F29AB0';

    if (rank === 1) {
      // ACE：两只毛茸茸小猫爪托起发光大徽章
      return '<circle cx="100" cy="134" r="52" fill="' + c.soft + '" opacity="0.65"/>' +
        '<circle cx="100" cy="134" r="38" fill="none" stroke="' + c.main + '" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.6"/>' +
        sparkle(48, 86, 6, c.accent, 0.95) +
        sparkle(154, 92, 5.5, c.accent, 0.95) +
        petal(46, 168, 5, 22, c.sec, 0.85) +
        petal(152, 164, 5, -24, c.sec, 0.85) +
        drawSuitSymbol(suit, 100, 128, 2.05) +
        // 底部两只捧着圣物的小猫爪
        '<g>' +
        '<ellipse cx="74" cy="212" rx="18" ry="26" transform="rotate(-18 74 212)" fill="#FFFDFB" stroke="' + OUTLINE + '" stroke-width="2.2"/>' +
        '<ellipse cx="126" cy="212" rx="18" ry="26" transform="rotate(18 126 212)" fill="#FFFDFB" stroke="' + OUTLINE + '" stroke-width="2.2"/>' +
        '<circle cx="72" cy="198" r="5" fill="#F9B4C6"/>' +
        '<circle cx="128" cy="198" r="5" fill="#F9B4C6"/>' +
        '<circle cx="62" cy="204" r="3.5" fill="#F9B4C6"/>' +
        '<circle cx="138" cy="204" r="3.5" fill="#F9B4C6"/>' +
        '<rect x="34" y="232" width="132" height="32" rx="10" fill="' + c.soft + '" opacity="0.85"/>' +
        heart(100, 248, 0.85, c.main) +
        '</g>';
    }

    if (rank >= 2 && rank <= 10) {
      var pts = PIP_LAYOUTS[rank];
      var pips = pts.map(function (p) {
        return drawSuitSymbol(suit, p[0], p[1], p[2]);
      }).join('');
      var eyeType = rank === 3 || rank === 5 || rank === 9 ? 'calm' : (rank % 2 === 0 ? 'happy' : 'round');
      var bgDecor = '';
      if (suit === 'wands') bgDecor = petal(42, 72, 4, 20, '#FFAEC2', 0.7) + petal(158, 168, 4.5, -20, '#FFD1A6', 0.7);
      if (suit === 'cups') bgDecor = cloud(52, 232, 0.72, '#FFFFFF') + cloud(150, 228, 0.65, '#FFFFFF');
      if (suit === 'swords') bgDecor = sparkle(42, 70, 4.5, '#F4C571', 0.9) + sparkle(158, 72, 4, '#BBA4E4', 0.9);
      if (suit === 'pentacles') bgDecor = flower(44, 238, 0.78, '#FFD9E6', '#F8C466') + flower(156, 238, 0.78, '#FFE7C2', '#F0A46A');

      return bgDecor +
        '<rect x="32" y="58" width="136" height="118" rx="14" fill="#FFFFFF" opacity="0.55"/>' +
        pips +
        '<path d="M22 238 Q100 218 178 238 L178 268 L22 268 Z" fill="' + c.soft + '"/>' +
        drawKawaiiCat({
          cx: 100,
          cy: 224,
          scale: 0.76,
          fur: suitFur,
          eyes: eyeType,
          bow: suitBow,
          bustOnly: true,
          tail: false,
          paws: rank % 2 === 1 ? 'up' : 'rest'
        }) +
        sparkle(58, 204, 4, c.accent, 0.85) +
        sparkle(144, 202, 4.5, c.accent, 0.85);
    }

    // 宫廷牌 PAGE / KNIGHT / QUEEN / KING
    var courtConfig = {
      PAGE: { label: '侍从', fur: 'calico', hat: 'beret', hatColor: c.main, eyes: 'round', cape: c.soft, symScale: 0.95, symPos: [142, 184] },
      KNIGHT: { label: '骑士', fur: 'ginger', hat: 'straw', eyes: 'wink', scarf: c.main, wings: true, symScale: 1.0, symPos: [144, 178] },
      QUEEN: { label: '王后', fur: 'white', hat: 'flowers', eyes: 'happy', cape: c.soft, bow: c.main, symScale: 1.02, symPos: [142, 186] },
      KING: { label: '国王', fur: 'cream', hat: 'crown', eyes: 'calm', cloak: c.main, bell: true, collar: c.accent, symScale: 1.08, symPos: [144, 180] }
    }[card.num] || { label: card.num, fur: 'white', hat: 'crown', eyes: 'round', cape: c.soft, symScale: 1, symPos: [142, 182] };

    return '<circle cx="100" cy="148" r="64" fill="#FFFFFF" opacity="0.72"/>' +
      '<circle cx="100" cy="148" r="56" fill="none" stroke="' + c.sec + '" stroke-width="1.4" stroke-dasharray="4 4"/>' +
      sparkle(42, 82, 5.5, '#F4C571', 0.9) +
      sparkle(158, 86, 5, c.main, 0.75) +
      drawKawaiiCat({
        cx: 94,
        cy: 162,
        scale: 1.18,
        fur: courtConfig.fur,
        hat: courtConfig.hat,
        hatColor: courtConfig.hatColor,
        eyes: courtConfig.eyes,
        cape: courtConfig.cape,
        cloak: courtConfig.cloak,
        scarf: courtConfig.scarf,
        bow: courtConfig.bow,
        bell: courtConfig.bell,
        collar: courtConfig.collar,
        wings: courtConfig.wings,
        tail: false,
        paws: 'rest'
      }) +
      drawSuitSymbol(suit, courtConfig.symPos[0], courtConfig.symPos[1], courtConfig.symScale, -8) +
      '<rect x="64" y="232" width="72" height="22" rx="11" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.1"/>' +
      '<text x="100" y="247" text-anchor="middle" font-size="11" font-weight="600" fill="' + INK + '">' + courtConfig.label + ' · ' + escapeXml(card.element) + '</text>';
  }

  /**
   * 22 张大阿卡纳专属可爱猫猫插画（每张构图、毛色、道具与背景 100% 独立）
   */
  function renderMajorIllustration(id) {
    var inner = '';
    switch (id) {
      case 0: // 愚者：追蝴蝶的背包三花猫
        inner =
          '<path d="M22 222 Q70 198 124 214 T178 206 L178 268 L22 268 Z" fill="#FBE5EC"/>' +
          drawSun(146, 86, 15, '#F2AE5A') +
          cloud(56, 86, 0.72, '#FFFFFF') +
          // 蝴蝶
          '<g transform="translate(144,140) rotate(-15)">' +
            '<ellipse cx="-6" cy="-4" rx="6" ry="4.5" fill="#FFC5DC" stroke="' + OUTLINE + '" stroke-width="1.2"/>' +
            '<ellipse cx="6" cy="-4" rx="6" ry="4.5" fill="#C7E4FA" stroke="' + OUTLINE + '" stroke-width="1.2"/>' +
            '<line x1="0" y1="-6" x2="0" y2="5" stroke="' + OUTLINE + '" stroke-width="1.5"/>' +
          '</g>' +
          drawKawaiiCat({ cx: 92, cy: 174, scale: 1.05, fur: 'calico', eyes: 'happy', scarf: '#EC7E9E', paws: 'up', rot: -6 }) +
          flower(46, 240, 0.9, '#FFC6D9', '#FFE082') +
          petal(62, 122, 4.5, 25, '#FFAEC7');
        break;
      case 1: // 魔术师：巫师帽+桌上四圣物
        inner =
          sparkle(48, 86, 6, '#F4C571') +
          sparkle(154, 92, 5.5, '#C89EEB') +
          '<path d="M68 74 C76 62 92 62 100 74 C108 86 124 86 132 74 C124 62 108 62 100 74 C92 86 76 86 68 74 Z" fill="none" stroke="#DF89B0" stroke-width="2.2"/>' +
          drawKawaiiCat({ cx: 100, cy: 158, scale: 1.0, fur: 'white', hat: 'wizard', eyes: 'wink', bow: '#E87EA4', bustOnly: true, tail: false }) +
          '<rect x="34" y="210" width="132" height="16" rx="6" fill="#FDE6EE" stroke="' + OUTLINE + '" stroke-width="1.8"/>' +
          drawSuitSymbol('wands', 54, 200, 0.52) +
          drawSuitSymbol('cups', 84, 202, 0.52) +
          drawSuitSymbol('swords', 116, 200, 0.52) +
          drawSuitSymbol('pentacles', 146, 204, 0.52) +
          heart(100, 246, 0.85, '#F27EA4');
        break;
      case 2: // 女祭司：月冠卷轴白猫与双柱
        inner =
          '<rect x="32" y="64" width="20" height="198" rx="6" fill="#EAE2FA" stroke="' + OUTLINE + '" stroke-width="1.5"/>' +
          '<rect x="148" y="64" width="20" height="198" rx="6" fill="#FFE0EC" stroke="' + OUTLINE + '" stroke-width="1.5"/>' +
          '<circle cx="100" cy="146" r="44" fill="#FFF9FE" opacity="0.8"/>' +
          drawKawaiiCat({ cx: 100, cy: 170, scale: 1.02, fur: 'lilac', hat: 'moon', eyes: 'calm', cloak: '#8C62B0', tail: false }) +
          '<rect x="78" y="196" width="44" height="16" rx="5" fill="#FFF5E6" stroke="' + OUTLINE + '" stroke-width="1.5"/>' +
          '<line x1="86" y1="204" x2="114" y2="204" stroke="#CE9D6D" stroke-width="1.4" stroke-linecap="round"/>' +
          sparkle(100, 86, 6, '#F4C571');
        break;
      case 3: // 皇后：花冠爱心抱枕粉白猫
        inner =
          '<circle cx="100" cy="142" r="56" fill="#FFE3EE" opacity="0.8"/>' +
          flower(46, 98, 0.9, '#FFB7CF') + flower(154, 102, 0.9, '#FFD0E0') +
          flower(44, 224, 1.05, '#FFB7CF') + flower(156, 222, 1.0, '#FFC6D9') +
          drawKawaiiCat({ cx: 100, cy: 168, scale: 1.08, fur: 'cream', hat: 'flowers', eyes: 'happy', cape: '#F9B8CE', tail: true }) +
          heart(100, 198, 1.35, '#EC6E99', OUTLINE);
        break;
      case 4: // 皇帝：金皇冠稳重橘猫与靠椅
        inner =
          '<rect x="44" y="88" width="112" height="158" rx="18" fill="#FDE4DC" stroke="' + OUTLINE + '" stroke-width="1.8"/>' +
          '<circle cx="100" cy="126" r="36" fill="#FFF3E0" opacity="0.8"/>' +
          drawKawaiiCat({ cx: 98, cy: 170, scale: 1.1, fur: 'ginger', hat: 'crown', eyes: 'calm', cloak: '#D85A74', bell: true, collar: '#F4C571', tail: false }) +
          '<line x1="146" y1="116" x2="146" y2="240" stroke="#A65E44" stroke-width="4" stroke-linecap="round"/>' +
          '<circle cx="146" cy="112" r="8" fill="#F9CF6B" stroke="' + OUTLINE + '" stroke-width="1.5"/>' +
          sparkle(56, 78, 5, '#F2AE5A');
        break;
      case 5: // 教皇：礼帽祝福三花猫
        inner =
          '<path d="M40 248 L40 112 Q100 54 160 112 L160 248 Z" fill="#FFF8F0" stroke="' + OUTLINE + '" stroke-width="1.4" opacity="0.85"/>' +
          drawKawaiiCat({ cx: 100, cy: 170, scale: 1.05, fur: 'calico', hat: 'mitre', eyes: 'calm', cape: '#F6BACD', paws: 'up', tail: false }) +
          pawPrint(54, 224, 0.9, '#E489A8', 0.8) +
          pawPrint(146, 224, 0.9, '#E489A8', 0.8) +
          sparkle(100, 74, 5.5, '#E9B15E');
        break;
      case 6: // 恋人：爱心日轮下碰鼻双猫
        inner =
          drawSun(100, 88, 16, '#F2AE5A') +
          heart(100, 128, 1.45, '#F0759D', OUTLINE) +
          '<path d="M22 232 Q100 212 178 232 L178 268 L22 268 Z" fill="#FFE0EC"/>' +
          drawKawaiiCat({ cx: 68, cy: 190, scale: 0.78, fur: 'ginger', eyes: 'happy', bow: '#F29AB0', tail: true }) +
          drawKawaiiCat({ cx: 132, cy: 190, scale: 0.78, fur: 'white', eyes: 'happy', bow: '#9BBBF0', flipX: true, tail: true }) +
          petal(42, 118, 4.5, 25, '#FFAEC7') + petal(158, 124, 4.5, -25, '#FFAEC7');
        break;
      case 7: // 战车：星空车厢+黑白双小猫
        inner =
          '<path d="M36 74 Q100 50 164 74 L164 118 L36 118 Z" fill="#EDE4FB"/>' +
          sparkle(56, 84, 5, '#F4C571') + sparkle(100, 74, 6, '#F4C571') + sparkle(144, 84, 5, '#F4C571') +
          '<rect x="52" y="138" width="96" height="72" rx="14" fill="#FCE2EC" stroke="' + OUTLINE + '" stroke-width="2"/>' +
          drawKawaiiCat({ cx: 100, cy: 158, scale: 0.85, fur: 'ginger', hat: 'crown', eyes: 'happy', bustOnly: true, tail: false }) +
          '<circle cx="62" cy="212" r="14" fill="#F9CF6B" stroke="' + OUTLINE + '" stroke-width="2"/>' +
          '<circle cx="138" cy="212" r="14" fill="#F9CF6B" stroke="' + OUTLINE + '" stroke-width="2"/>' +
          drawKawaiiCat({ cx: 62, cy: 238, scale: 0.45, fur: 'white', eyes: 'calm', tail: false }) +
          drawKawaiiCat({ cx: 138, cy: 238, scale: 0.45, fur: 'black', eyes: 'calm', tail: false });
        break;
      case 8: // 力量：无限光环抚摸小狮子猫
        inner =
          '<path d="M72 86 C80 74 94 74 100 86 C106 98 120 98 128 86 C120 74 106 74 100 86 C94 98 80 98 72 86 Z" fill="none" stroke="#EFA658" stroke-width="2.4"/>' +
          flower(42, 224, 0.9, '#FFC6D9') + flower(158, 220, 0.85, '#FFE0AE') +
          // 蓬松狮子鬃毛圈
          '<circle cx="100" cy="166" r="46" fill="#F9C982" stroke="' + OUTLINE + '" stroke-width="2" stroke-dasharray="10 4"/>' +
          drawKawaiiCat({ cx: 100, cy: 174, scale: 0.96, fur: 'cream', eyes: 'happy', bow: '#E5749B', tail: true }) +
          heart(144, 118, 0.9, '#F0759D');
        break;
      case 9: // 隐士：兜帽星灯紫猫
        inner =
          '<rect x="22" y="46" width="156" height="222" rx="18" fill="#3D2B4C" opacity="0.16"/>' +
          sparkle(50, 82, 5, '#F9D876') + sparkle(152, 74, 4.5, '#FFF5E0') + sparkle(138, 120, 3.5, '#F9D876') +
          drawKawaiiCat({ cx: 88, cy: 176, scale: 1.0, fur: 'grey', hat: 'hood', hatColor: '#7A5B8E', cloak: '#7A5B8E', eyes: 'calm', tail: false }) +
          '<line x1="138" y1="126" x2="138" y2="238" stroke="#8C6258" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="138" cy="146" r="18" fill="#FFE8A6" opacity="0.55"/>' +
          '<rect x="128" y="136" width="20" height="22" rx="6" fill="#FFF2B8" stroke="' + OUTLINE + '" stroke-width="1.6"/>' +
          sparkle(138, 147, 5, '#E89B42');
        break;
      case 10: // 命运之轮：猫爪幸运粉金轮盘
        inner =
          '<circle cx="100" cy="150" r="56" fill="#FFE8F0" stroke="#D85A8A" stroke-width="2.5"/>' +
          '<circle cx="100" cy="150" r="42" fill="#FFF9FC" stroke="#E8B364" stroke-width="1.8" stroke-dasharray="6 4"/>' +
          '<line x1="44" y1="150" x2="156" y2="150" stroke="#E8A2BE" stroke-width="1.4"/>' +
          '<line x1="100" y1="94" x2="100" y2="206" stroke="#E8A2BE" stroke-width="1.4"/>' +
          pawPrint(100, 108, 0.72, '#DF5A72') +
          pawPrint(100, 192, 0.72, '#7E60B8') +
          pawPrint(58, 150, 0.72, '#C4744A') +
          pawPrint(142, 150, 0.72, '#CC5595') +
          drawKawaiiCat({ cx: 100, cy: 152, scale: 0.72, fur: 'white', eyes: 'happy', bow: '#F4C571', noBody: true, tail: false }) +
          sparkle(48, 84, 5, '#F4C571') + sparkle(152, 224, 6, '#F4C571') +
          cloud(56, 232, 0.7, '#FFFFFF') + cloud(146, 86, 0.65, '#FFFFFF');
        break;
      case 11: // 正义：天平领结稳重猫
        inner =
          '<rect x="38" y="88" width="124" height="148" rx="16" fill="#FCE6EE" opacity="0.7"/>' +
          // 平衡天平横梁
          '<line x1="48" y1="112" x2="152" y2="112" stroke="#C98A4B" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M52 112 L42 138 L62 138 Z M148 112 L138 138 L158 138 Z" fill="none" stroke="#C98A4B" stroke-width="1.6"/>' +
          '<ellipse cx="52" cy="140" rx="14" ry="5" fill="#F9CF6B" stroke="' + OUTLINE + '" stroke-width="1.3"/>' +
          '<ellipse cx="148" cy="140" rx="14" ry="5" fill="#F9CF6B" stroke="' + OUTLINE + '" stroke-width="1.3"/>' +
          drawKawaiiCat({ cx: 100, cy: 178, scale: 1.0, fur: 'cocoa', eyes: 'calm', bow: '#D85A8A', crown: false, tail: false }) +
          sparkle(100, 82, 6, '#E8A55A');
        break;
      case 12: // 倒吊人：樱花枝倒挂微笑猫
        inner =
          '<path d="M22 96 Q90 80 178 102" fill="none" stroke="#8C5E58" stroke-width="6" stroke-linecap="round"/>' +
          flower(46, 92, 0.85, '#FFC2D6') + flower(150, 96, 0.9, '#FFB0CC') +
          flower(124, 82, 0.72, '#FFE0EA') +
          '<line x1="100" y1="90" x2="100" y2="128" stroke="#E88BA8" stroke-width="2.4" stroke-dasharray="3 2"/>' +
          '<circle cx="100" cy="196" r="32" fill="#FFF3B8" opacity="0.6"/>' +
          drawKawaiiCat({ cx: 100, cy: 172, scale: 0.96, fur: 'pink', eyes: 'happy', rot: 180, scarf: '#9CC6F5', tail: true }) +
          petal(52, 168, 5, 30, '#FFAEC7') + petal(148, 198, 4.5, -20, '#FFAEC7');
        break;
      case 13: // 死神：破晓樱花迎新黑猫
        inner =
          '<path d="M22 184 Q100 132 178 184 L178 268 L22 268 Z" fill="#FFE8DC"/>' +
          drawSun(100, 148, 22, '#F2A466') +
          petal(48, 92, 5, 18, '#F9B2C8') + petal(152, 108, 5.5, -30, '#F9B2C8') +
          petal(136, 212, 5, 42, '#FFC2D6') + petal(60, 226, 4.5, -18, '#FFC2D6') +
          drawKawaiiCat({ cx: 100, cy: 182, scale: 1.0, fur: 'black', cloak: '#432D3B', eyes: 'calm', bow: '#F29AB8', tail: true }) +
          flower(100, 240, 0.95, '#FFF8FA', '#F9B4C6');
        break;
      case 14: // 节制：小翅膀双杯调奶猫
        inner =
          '<path d="M22 230 Q100 214 178 230 L178 268 L22 268 Z" fill="#E3F2FA"/>' +
          drawSun(100, 82, 13, '#F2B25C') +
          drawKawaiiCat({ cx: 100, cy: 168, scale: 1.0, fur: 'white', wings: true, eyes: 'calm', scarf: '#9AD0EE', tail: false }) +
          // 左右双杯与水流弧线
          drawSuitSymbol('cups', 52, 184, 0.72, 24) +
          drawSuitSymbol('cups', 148, 200, 0.72, -12) +
          '<path d="M62 182 Q100 226 138 192" fill="none" stroke="#8CCAE8" stroke-width="3.5" stroke-linecap="round"/>';
        break;
      case 15: // 恶魔：小角逗猫棒调皮黑猫
        inner =
          '<rect x="22" y="46" width="156" height="222" rx="18" fill="#5D3549" opacity="0.14"/>' +
          sparkle(50, 84, 4.5, '#F088AA') + sparkle(152, 92, 5, '#F4C571') +
          drawKawaiiCat({ cx: 96, cy: 174, scale: 1.05, fur: 'black', hat: 'horns', eyes: 'wink', bow: '#E25A86', tail: true }) +
          // 逗猫棒
          '<line x1="142" y1="224" x2="156" y2="108" stroke="#A66B5E" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="156" cy="108" r="7" fill="#F29AB0" stroke="' + OUTLINE + '" stroke-width="1.3"/>' +
          heart(48, 210, 0.9, '#E25A86');
        break;
      case 16: // 高塔：抱星星安全伞跳出的小猫
        inner =
          // 小塔楼
          '<rect x="116" y="136" width="44" height="122" rx="4" fill="#E8D4DE" stroke="' + OUTLINE + '" stroke-width="1.8"/>' +
          '<path d="M110 136 L138 106 L166 136 Z" fill="#E589A6" stroke="' + OUTLINE + '" stroke-width="1.8"/>' +
          '<rect x="130" y="160" width="16" height="22" rx="8" fill="#FFF8FB"/>' +
          // 小降落伞
          '<path d="M40 122 Q74 72 108 122 Z" fill="#FFD1E1" stroke="' + OUTLINE + '" stroke-width="2"/>' +
          '<line x1="46" y1="122" x2="68" y2="152" stroke="' + OUTLINE + '" stroke-width="1.2"/>' +
          '<line x1="102" y1="122" x2="80" y2="152" stroke="' + OUTLINE + '" stroke-width="1.2"/>' +
          drawKawaiiCat({ cx: 74, cy: 176, scale: 0.72, fur: 'cream', eyes: 'round', paws: 'up', tail: true }) +
          sparkle(48, 224, 6, '#F4C571') + sparkle(96, 232, 5, '#F4C571');
        break;
      case 17: // 星星：池塘洒星光仙女猫
        inner =
          '<path d="M22 222 Q100 206 178 222 L178 268 L22 268 Z" fill="#DCECF9"/>' +
          sparkle(100, 82, 12, '#F9D672') +
          sparkle(56, 98, 6, '#FFE39E') + sparkle(144, 96, 6, '#FFE39E') +
          sparkle(66, 126, 4.5, '#FFF5D0') + sparkle(136, 128, 4.5, '#FFF5D0') +
          drawKawaiiCat({ cx: 100, cy: 178, scale: 0.96, fur: 'white', hat: 'earbow', hatColor: '#A6CBF2', eyes: 'happy', tail: true }) +
          '<ellipse cx="64" cy="244" rx="18" ry="4" fill="#FFFFFF" opacity="0.7"/>' +
          '<ellipse cx="136" cy="248" rx="14" ry="3.5" fill="#FFFFFF" opacity="0.7"/>';
        break;
      case 18: // 月亮：满月波光双猫仰望
        inner =
          '<rect x="22" y="46" width="156" height="176" rx="18" fill="#544472" opacity="0.14"/>' +
          '<circle cx="100" cy="112" r="32" fill="#FFF3C4" stroke="#E5BE78" stroke-width="2"/>' +
          '<path d="M100 84 A24 24 0 1 0 100 132 A18 18 0 1 1 100 84 Z" fill="#FBE192" opacity="0.5"/>' +
          '<path d="M22 220 Q60 208 100 220 T178 220 L178 268 L22 268 Z" fill="#E3DAF2"/>' +
          drawKawaiiCat({ cx: 66, cy: 196, scale: 0.72, fur: 'lilac', eyes: 'round', tail: true }) +
          drawKawaiiCat({ cx: 134, cy: 196, scale: 0.72, fur: 'cream', eyes: 'round', flipX: true, tail: true }) +
          sparkle(48, 86, 5, '#F9D672') + sparkle(152, 82, 4.5, '#F9D672');
        break;
      case 19: // 太阳：大笑脸太阳+向日葵翻肚皮橘猫
        inner =
          drawSun(100, 96, 23, '#EE9E44') +
          '<path d="M89 94 Q92 90 95 94 M105 94 Q108 90 111 94 M93 102 Q100 108 107 102" fill="none" stroke="' + OUTLINE + '" stroke-width="1.8" stroke-linecap="round"/>' +
          '<path d="M22 228 Q100 212 178 228 L178 268 L22 268 Z" fill="#FFF1D0"/>' +
          flower(46, 178, 1.35, '#FFD358', '#8C5438') +
          flower(154, 184, 1.2, '#FFD358', '#8C5438') +
          drawKawaiiCat({ cx: 100, cy: 196, scale: 1.02, fur: 'ginger', hat: 'straw', eyes: 'happy', paws: 'up', tail: true });
        break;
      case 20: // 审判：云端吹小号角天使猫
        inner =
          cloud(56, 224, 1.15, '#FFFFFF') + cloud(144, 224, 1.15, '#FFFFFF') +
          cloud(100, 238, 1.25, '#FFF8FB') +
          sparkle(52, 82, 5.5, '#F4C571') + sparkle(148, 78, 5, '#F4C571') +
          drawKawaiiCat({ cx: 92, cy: 168, scale: 1.02, fur: 'white', wings: true, eyes: 'happy', bow: '#E884AA', tail: false }) +
          // 小金号角
          '<g transform="translate(136,154) rotate(-20)">' +
            '<path d="M-20 0 L8 -10 L8 10 Z" fill="#F9CF6B" stroke="' + OUTLINE + '" stroke-width="1.6" stroke-linejoin="round"/>' +
            '<rect x="-24" y="-2" width="10" height="4" rx="2" fill="#E8A944"/>' +
          '</g>' +
          heart(154, 118, 0.72, '#F0759D');
        break;
      case 21: // 世界：樱花花环中央起舞猫
      default:
        inner =
          '<circle cx="100" cy="158" r="64" fill="none" stroke="#A6C892" stroke-width="9" opacity="0.8"/>' +
          '<circle cx="100" cy="158" r="64" fill="none" stroke="#F8BDD0" stroke-width="2" stroke-dasharray="10 8"/>' +
          flower(100, 94, 0.95, '#FFAEC7') +
          flower(100, 222, 0.95, '#FFAEC7') +
          flower(38, 158, 0.85, '#FFD1DF') +
          flower(162, 158, 0.85, '#FFD1DF') +
          drawKawaiiCat({ cx: 100, cy: 164, scale: 0.98, fur: 'calico', hat: 'flowers', eyes: 'happy', paws: 'up', bow: '#E87EA4', tail: true }) +
          sparkle(48, 86, 5.5, '#F4C571') + sparkle(152, 86, 5.5, '#F4C571') +
          sparkle(48, 228, 5, '#E87EA4') + sparkle(152, 228, 5, '#E87EA4');
        break;
    }
    return inner;
  }

  /**
   * 渲染完整可爱猫猫粉彩卡面 SVG（viewBox 200×340，逆位严格 rotate(180 100 170)）
   */
  function renderCardFaceSVG(card, options) {
    var reversed = Boolean(options && options.reversed);
    var c = card.arcana === 'major' ? SUIT_COLORS.major : (SUIT_COLORS[card.suit] || SUIT_COLORS.major);
    var art = card.arcana === 'major' ? renderMajorIllustration(card.id) : renderMinorIllustration(card);

    var zhSize = card.zhName.length >= 5 ? 15.5 : (card.zhName.length >= 4 ? 17 : 18.5);
    var enSize = card.enName.length >= 16 ? 7.8 : 8.8;

    var inner =
      '<rect x="0" y="0" width="200" height="340" rx="14" fill="#FFFBFD"/>' +
      '<rect x="6" y="6" width="188" height="328" rx="11" fill="none" stroke="' + c.main + '" stroke-width="2" opacity="0.88"/>' +
      '<rect x="11" y="11" width="178" height="318" rx="8" fill="none" stroke="' + c.soft + '" stroke-width="1.4"/>' +
      // 四角迷你猫肉垫
      pawPrint(21, 21, 0.56, c.main, 0.45) +
      pawPrint(179, 21, 0.56, c.main, 0.45) +
      pawPrint(21, 319, 0.56, c.main, 0.45) +
      pawPrint(179, 319, 0.56, c.main, 0.45) +
      // 顶部胶囊编号
      '<rect x="68" y="17" width="64" height="20" rx="10" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.1"/>' +
      '<text x="100" y="31" text-anchor="middle" font-size="11.5" font-weight="700" letter-spacing="0.8" fill="' + c.main + '">' + escapeXml(card.num) + '</text>' +
      // 中央圆拱插画窗
      '<rect x="22" y="46" width="156" height="222" rx="18" fill="' + c.sky + '" stroke="' + c.main + '" stroke-width="1.6" opacity="0.95"/>' +
      art +
      // 底部干净高对比铭牌
      '<rect x="22" y="276" width="156" height="46" rx="12" fill="#FFFFFF" stroke="' + c.soft + '" stroke-width="1.4"/>' +
      '<text x="100" y="297" text-anchor="middle" font-size="' + zhSize + '" font-weight="700" letter-spacing="1.2" fill="' + INK + '">' + escapeXml(card.zhName) + '</text>' +
      '<text x="100" y="313" text-anchor="middle" font-size="' + enSize + '" font-weight="600" letter-spacing="0.6" fill="' + INK_SOFT + '">' + escapeXml(card.enName) + '</text>';

    var body = reversed ? '<g transform="rotate(180 100 170)">' + inner + '</g>' : inner;

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 340" class="tarot-svg tarot-svg-face" role="img" aria-label="' +
      escapeXml(card.zhName + (reversed ? ' 逆位' : ' 正位')) + '">' +
      body +
      '</svg>';
  }

  var api = {
    SUIT_COLORS: SUIT_COLORS,
    renderCardBackSVG: renderCardBackSVG,
    renderCardFaceSVG: renderCardFaceSVG
  };

  root.TaroTaste = root.TaroTaste || {};
  root.TaroTaste.CardArt = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
