(function (root) {
  'use strict';

  var SUIT_COLORS = {
    wands: { main: '#9E472A', soft: '#DFBEAF' },
    cups: { main: '#28546C', soft: '#B7CED9' },
    swords: { main: '#424D59', soft: '#C5CDD5' },
    pentacles: { main: '#53643E', soft: '#C4CEB5' },
    major: { main: '#9A6B2F', sec: '#1E3A4C', soft: '#E2D2B4' }
  };

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * 精密几何版画牌背（深普鲁士墨蓝 + 古铜烫金星盘）
   */
  function renderCardBackSVG() {
    var rays = [];
    for (var i = 0; i < 16; i++) {
      var angle = (i * 22.5) * Math.PI / 180;
      var r1 = 22;
      var r2 = (i % 2 === 0) ? 58 : 42;
      var x1 = (100 + Math.cos(angle) * r1).toFixed(1);
      var y1 = (170 + Math.sin(angle) * r1).toFixed(1);
      var x2 = (100 + Math.cos(angle) * r2).toFixed(1);
      var y2 = (170 + Math.sin(angle) * r2).toFixed(1);
      rays.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#C79A5B" stroke-width="' + (i % 2 === 0 ? '1.2' : '0.8') + '" opacity="0.9"/>');
    }

    var cornerMarks = [
      [26, 26], [174, 26], [26, 314], [174, 314]
    ].map(function (pt) {
      return '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="3.5" fill="none" stroke="#C79A5B" stroke-width="1"/>' +
        '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="1.2" fill="#C79A5B"/>';
    }).join('');

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 340" class="tarot-svg tarot-svg-back" role="img" aria-label="塔罗牌背">' +
      '<rect x="0" y="0" width="200" height="340" rx="10" fill="#18252E"/>' +
      '<rect x="8" y="8" width="184" height="324" rx="7" fill="none" stroke="#C79A5B" stroke-width="1.4" opacity="0.88"/>' +
      '<rect x="14" y="14" width="172" height="312" rx="4" fill="none" stroke="#C79A5B" stroke-width="0.7" opacity="0.55"/>' +
      cornerMarks +
      // 上下对称星辰拱线
      '<path d="M28 96 Q100 38 172 96" fill="none" stroke="#C79A5B" stroke-width="0.8" opacity="0.45"/>' +
      '<path d="M28 244 Q100 302 172 244" fill="none" stroke="#C79A5B" stroke-width="0.8" opacity="0.45"/>' +
      '<polygon points="100,48 158,170 100,292 42,170" fill="none" stroke="#C79A5B" stroke-width="1" opacity="0.65"/>' +
      '<polygon points="100,64 146,170 100,276 54,170" fill="none" stroke="#C79A5B" stroke-width="0.6" opacity="0.35"/>' +
      // 中心星盘与玫瑰罗盘
      '<circle cx="100" cy="170" r="60" fill="none" stroke="#C79A5B" stroke-width="1" opacity="0.55"/>' +
      '<circle cx="100" cy="170" r="46" fill="none" stroke="#C79A5B" stroke-width="0.6" stroke-dasharray="3 3" opacity="0.55"/>' +
      rays.join('') +
      '<circle cx="100" cy="170" r="20" fill="#18252E" stroke="#C79A5B" stroke-width="1.2"/>' +
      '<path d="M100 153 L104.5 165.5 L117 170 L104.5 174.5 L100 187 L95.5 174.5 L83 170 L95.5 165.5 Z" fill="#C79A5B" opacity="0.95"/>' +
      '<circle cx="100" cy="170" r="2.8" fill="#18252E"/>' +
      // 上下装饰新月与菱星
      '<path d="M100 58 A10 10 0 1 0 100 78 A7 7 0 1 1 100 58 Z" fill="#C79A5B" opacity="0.82"/>' +
      '<path d="M100 262 A10 10 0 1 1 100 282 A7 7 0 1 0 100 262 Z" fill="#C79A5B" opacity="0.82"/>' +
      '<circle cx="100" cy="96" r="2.2" fill="#C79A5B" opacity="0.7"/>' +
      '<circle cx="100" cy="244" r="2.2" fill="#C79A5B" opacity="0.7"/>' +
      '</svg>';
  }

  /**
   * 单枚小阿卡纳花色矢量符号（以 0,0 为中心，半径约 16）
   */
  function drawSuitSymbol(suit, x, y, scale, rotDeg) {
    var s = scale || 1;
    var r = rotDeg || 0;
    var t = 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')' +
      (r ? ' rotate(' + r + ')' : '') +
      ' scale(' + s.toFixed(3) + ')';
    var c = SUIT_COLORS[suit];

    if (suit === 'wands') {
      return '<g transform="' + t + '">' +
        '<line x1="0" y1="-19" x2="0" y2="19" stroke="' + c.main + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M0 -8 C-9 -12 -10 -20 -2 -18" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.3"/>' +
        '<path d="M0 3 C9 -1 11 -9 3 -7" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.3"/>' +
        '<path d="M0 11 C-8 8 -9 2 -2 4" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.3"/>' +
        '<circle cx="0" cy="-19" r="2.2" fill="' + c.main + '"/>' +
        '</g>';
    }

    if (suit === 'cups') {
      return '<g transform="' + t + '">' +
        '<path d="M-12 -15 L12 -15 C12 -2 7 5 0 6 C-7 5 -12 -2 -12 -15 Z" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<line x1="-12" y1="-11" x2="12" y2="-11" stroke="' + c.main + '" stroke-width="0.9" opacity="0.65"/>' +
        '<line x1="0" y1="6" x2="0" y2="15" stroke="' + c.main + '" stroke-width="2.4"/>' +
        '<path d="M-8 16 L8 16 C6 13 -6 13 -8 16 Z" fill="' + c.main + '"/>' +
        '</g>';
    }

    if (suit === 'swords') {
      return '<g transform="' + t + '">' +
        '<polygon points="0,-21 4,-11 3.2,8 -3.2,8 -4,-11" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<line x1="0" y1="-19" x2="0" y2="8" stroke="' + c.main + '" stroke-width="0.8" opacity="0.7"/>' +
        '<rect x="-11" y="7" width="22" height="3" rx="1.2" fill="' + c.main + '"/>' +
        '<rect x="-2.1" y="10" width="4.2" height="8" rx="1" fill="' + c.main + '"/>' +
        '<circle cx="0" cy="19.5" r="2.7" fill="' + c.main + '"/>' +
        '</g>';
    }

    // pentacles
    return '<g transform="' + t + '">' +
      '<circle cx="0" cy="0" r="15" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.8"/>' +
      '<circle cx="0" cy="0" r="11.8" fill="none" stroke="' + c.main + '" stroke-width="0.7" opacity="0.75"/>' +
      '<polygon points="0,-11.2 2.8,-3.6 10.6,-3.4 4.4,1.4 6.6,9.2 0,4.5 -6.6,9.2 -4.4,1.4 -10.6,-3.4 -2.8,-3.6" fill="none" stroke="' + c.main + '" stroke-width="1.25" stroke-linejoin="round"/>' +
      '</g>';
  }

  /**
   * 经典点数排布表（中心坐标区 x: 46..154, y: 74..242）
   */
  var PIP_LAYOUTS = {
    1: [[100, 158, 1.85]],
    2: [[100, 114, 1.15], [100, 202, 1.15]],
    3: [[100, 96, 1.02], [100, 158, 1.02], [100, 220, 1.02]],
    4: [[72, 112, 0.96], [128, 112, 0.96], [72, 204, 0.96], [128, 204, 0.96]],
    5: [[70, 102, 0.9], [130, 102, 0.9], [100, 158, 0.94], [70, 214, 0.9], [130, 214, 0.9]],
    6: [[70, 98, 0.88], [130, 98, 0.88], [70, 158, 0.88], [130, 158, 0.88], [70, 218, 0.88], [130, 218, 0.88]],
    7: [[70, 96, 0.82], [130, 96, 0.82], [100, 128, 0.82], [70, 162, 0.82], [130, 162, 0.82], [70, 218, 0.82], [130, 218, 0.82]],
    8: [[70, 92, 0.78], [130, 92, 0.78], [70, 136, 0.78], [130, 136, 0.78], [70, 180, 0.78], [130, 180, 0.78], [70, 224, 0.78], [130, 224, 0.78]],
    9: [[66, 92, 0.72], [134, 92, 0.72], [66, 136, 0.72], [134, 136, 0.72], [100, 158, 0.76], [66, 180, 0.72], [134, 180, 0.72], [66, 224, 0.72], [134, 224, 0.72]],
    10: [[66, 88, 0.68], [134, 88, 0.68], [100, 114, 0.68], [66, 140, 0.68], [134, 140, 0.68], [66, 178, 0.68], [134, 178, 0.68], [100, 204, 0.68], [66, 230, 0.68], [134, 230, 0.68]]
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

    if (rank === 1) {
      // Ace：放射光芒 + 宏伟单枚主徽章
      var sunRays = [];
      for (var i = 0; i < 16; i++) {
        var a = (i * 22.5) * Math.PI / 180;
        var x1 = (100 + Math.cos(a) * 44).toFixed(1);
        var y1 = (158 + Math.sin(a) * 44).toFixed(1);
        var x2 = (100 + Math.cos(a) * (i % 2 === 0 ? 64 : 55)).toFixed(1);
        var y2 = (158 + Math.sin(a) * (i % 2 === 0 ? 64 : 55)).toFixed(1);
        sunRays.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c.main + '" stroke-width="0.9" opacity="0.48"/>');
      }
      return '<circle cx="100" cy="158" r="46" fill="none" stroke="' + c.main + '" stroke-width="0.8" stroke-dasharray="2 3" opacity="0.6"/>' +
        sunRays.join('') +
        drawSuitSymbol(suit, 100, 158, 2.05, 0) +
        '<path d="M58 228 Q100 218 142 228" fill="none" stroke="' + c.main + '" stroke-width="0.9" opacity="0.45"/>';
    }

    if (rank && rank >= 2 && rank <= 10) {
      // 背景极淡纹章框 + 严格按点数对称排布花色符号
      var pts = PIP_LAYOUTS[rank];
      var frame = '<rect x="36" y="64" width="128" height="188" rx="4" fill="none" stroke="' + c.main + '" stroke-width="0.6" opacity="0.22"/>';
      var symbols = pts.map(function (pt) {
        return drawSuitSymbol(suit, pt[0], pt[1], pt[2], 0);
      }).join('');
      return frame + symbols;
    }

    // 宫廷牌（Page / Knight / Queen / King）
    var crest = '';
    if (card.num === 'PAGE') {
      crest = '<path d="M100 94 C118 82 134 90 124 112 C116 106 108 106 100 112 C92 106 84 106 76 112 C66 90 82 82 100 94 Z" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.4"/>' +
        '<line x1="100" y1="86" x2="100" y2="112" stroke="' + c.main + '" stroke-width="1.2"/>' +
        '<circle cx="100" cy="83" r="3" fill="' + c.main + '"/>';
    } else if (card.num === 'KNIGHT') {
      crest = '<path d="M72 86 L128 86 L128 118 C128 136 100 148 100 148 C100 148 72 136 72 118 Z" fill="none" stroke="' + c.main + '" stroke-width="1.4" opacity="0.8"/>' +
        '<path d="M84 82 L100 66 L116 82" fill="none" stroke="' + c.main + '" stroke-width="1.4"/>' +
        '<line x1="100" y1="66" x2="100" y2="86" stroke="' + c.main + '" stroke-width="1.2"/>' +
        '<circle cx="100" cy="64" r="2.6" fill="' + c.main + '"/>';
    } else if (card.num === 'QUEEN') {
      crest = '<path d="M68 104 L76 80 L88 94 L100 72 L112 94 L124 80 L132 104 Z" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="70" r="3" fill="' + c.main + '"/>' +
        '<circle cx="76" cy="78" r="2.2" fill="' + c.main + '"/>' +
        '<circle cx="124" cy="78" r="2.2" fill="' + c.main + '"/>' +
        '<path d="M56 176 Q46 142 64 114" fill="none" stroke="' + c.main + '" stroke-width="1.1" opacity="0.65"/>' +
        '<path d="M144 176 Q154 142 136 114" fill="none" stroke="' + c.main + '" stroke-width="1.1" opacity="0.65"/>';
    } else {
      // KING
      crest = '<path d="M62 104 L68 74 L84 90 L100 66 L116 90 L132 74 L138 104 Z" fill="' + c.main + '" opacity="0.92"/>' +
        '<rect x="62" y="101" width="76" height="6" rx="1" fill="' + c.soft + '" stroke="' + c.main + '" stroke-width="1.2"/>' +
        '<rect x="44" y="122" width="112" height="104" rx="52" fill="none" stroke="' + c.main + '" stroke-width="1" stroke-dasharray="3 2" opacity="0.55"/>';
    }

    var rankLabel = { PAGE: '侍从 · PAGE', KNIGHT: '骑士 · KNIGHT', QUEEN: '王后 · QUEEN', KING: '国王 · KING' }[card.num] || card.num;

    return '<rect x="34" y="60" width="132" height="196" rx="6" fill="none" stroke="' + c.main + '" stroke-width="0.9" opacity="0.4"/>' +
      '<circle cx="100" cy="176" r="46" fill="' + c.soft + '" opacity="0.28"/>' +
      '<circle cx="100" cy="176" r="46" fill="none" stroke="' + c.main + '" stroke-width="1" opacity="0.65"/>' +
      crest +
      drawSuitSymbol(suit, 100, 176, 1.55, 0) +
      '<text x="100" y="242" text-anchor="middle" font-family="ui-monospace, SF Mono, monospace" font-size="7.5" letter-spacing="1.2" fill="' + c.main + '" opacity="0.85">' + rankLabel + '</text>';
  }

  /**
   * 22 张大阿卡纳独立版画象征徽章（每张均有专属标志性矢量构图）
   */
  function renderMajorIllustration(id) {
    var G = SUIT_COLORS.major.main; // 古金
    var B = SUIT_COLORS.major.sec;  // 墨青
    var S = SUIT_COLORS.major.soft; // 浅金底
    var I = '#1C1A17';              // 炭墨

    var inner;
    switch (id) {
      case 0: // 愚者：太阳、悬崖、旅杖与白玫瑰
        inner =
          '<circle cx="136" cy="96" r="20" fill="' + S + '" stroke="' + G + '" stroke-width="1.4"/>' +
          '<path d="M136 68 L136 73 M136 119 L136 124 M108 96 L113 96 M159 96 L164 96 M116 76 L120 80 M152 112 L156 116 M156 76 L152 80 M120 112 L116 116" stroke="' + G + '" stroke-width="1.1"/>' +
          '<path d="M36 186 L92 186 L116 202 L126 244 L36 244 Z" fill="' + B + '" opacity="0.16"/>' +
          '<path d="M36 186 L92 186 L116 202 L126 244" fill="none" stroke="' + I + '" stroke-width="1.5"/>' +
          '<line x1="74" y1="126" x2="112" y2="162" stroke="' + I + '" stroke-width="1.8"/>' +
          '<circle cx="72" cy="124" r="6" fill="' + S + '" stroke="' + I + '" stroke-width="1.2"/>' +
          '<path d="M84 186 L84 148 M84 148 L96 142" stroke="' + I + '" stroke-width="2" stroke-linecap="round"/>' +
          '<circle cx="84" cy="138" r="7" fill="none" stroke="' + I + '" stroke-width="1.6"/>' +
          '<path d="M126 170 Q138 156 146 172" fill="none" stroke="' + G + '" stroke-width="1.4"/>' +
          '<circle cx="146" cy="176" r="3" fill="' + G + '"/>' +
          '<path d="M148 214 L158 206 L162 216" fill="none" stroke="' + B + '" stroke-width="1.1" opacity="0.6"/>';
        break;
      case 1: // 魔术师：无限符号、四元素祭坛与上下指引
        inner =
          '<path d="M78 88 C78 78 92 78 100 88 C108 98 122 98 122 88 C122 78 108 78 100 88 C92 98 78 98 78 88 Z" fill="none" stroke="' + G + '" stroke-width="2"/>' +
          '<line x1="100" y1="104" x2="100" y2="148" stroke="' + I + '" stroke-width="1.8"/>' +
          '<polygon points="100,100 94,114 106,114" fill="' + G + '"/>' +
          '<rect x="48" y="168" width="104" height="10" rx="1" fill="' + S + '" stroke="' + I + '" stroke-width="1.4"/>' +
          '<line x1="60" y1="178" x2="60" y2="232" stroke="' + I + '" stroke-width="1.6"/>' +
          '<line x1="140" y1="178" x2="140" y2="232" stroke="' + I + '" stroke-width="1.6"/>' +
          '<line x1="68" y1="168" x2="68" y2="144" stroke="#9E472A" stroke-width="2.4"/>' +
          '<path d="M84 152 L96 152 C96 160 92 164 90 168 C88 164 84 160 84 152 Z" fill="#B7CED9" stroke="#28546C" stroke-width="1.2"/>' +
          '<line x1="112" y1="168" x2="112" y2="143" stroke="#424D59" stroke-width="1.8"/>' +
          '<line x1="107" y1="158" x2="117" y2="158" stroke="#424D59" stroke-width="1.6"/>' +
          '<circle cx="132" cy="158" r="8" fill="#C4CEB5" stroke="#53643E" stroke-width="1.4"/>' +
          '<line x1="100" y1="188" x2="100" y2="232" stroke="' + G + '" stroke-width="1.2" stroke-dasharray="3 3"/>' +
          '<polygon points="100,236 94,222 106,222" fill="' + B + '"/>';
        break;
      case 2: // 女祭司：黑白双柱与新月
        inner =
          '<rect x="44" y="76" width="24" height="164" fill="' + I + '"/>' +
          '<rect x="132" y="76" width="24" height="164" fill="' + S + '" stroke="' + I + '" stroke-width="1.5"/>' +
          '<text x="56" y="106" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#F4EFE2">B</text>' +
          '<text x="144" y="106" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="' + I + '">J</text>' +
          '<line x1="68" y1="98" x2="132" y2="98" stroke="' + G + '" stroke-width="1.2"/>' +
          '<circle cx="100" cy="144" r="18" fill="none" stroke="' + B + '" stroke-width="1.3"/>' +
          '<path d="M100 120 A22 22 0 1 0 100 168 A16 16 0 1 1 100 120 Z" fill="' + B + '" opacity="0.22"/>' +
          '<rect x="86" y="138" width="28" height="32" rx="2" fill="#F4EFE2" stroke="' + G + '" stroke-width="1.2"/>' +
          '<line x1="92" y1="148" x2="108" y2="148" stroke="' + I + '" stroke-width="0.9"/>' +
          '<line x1="92" y1="155" x2="108" y2="155" stroke="' + I + '" stroke-width="0.9"/>' +
          '<line x1="92" y1="162" x2="104" y2="162" stroke="' + I + '" stroke-width="0.9"/>' +
          '<path d="M80 202 A24 24 0 0 0 120 202 A18 18 0 0 1 80 202 Z" fill="' + G + '"/>';
        break;
      case 3: // 皇后：十二星冠、麦穗与金星盾牌
        inner =
          '<path d="M62 114 L138 114 L130 92 L114 102 L100 80 L86 102 L70 92 Z" fill="' + S + '" stroke="' + G + '" stroke-width="1.4"/>' +
          '<circle cx="100" cy="76" r="3" fill="' + G + '"/>' +
          '<circle cx="100" cy="154" r="24" fill="none" stroke="' + G + '" stroke-width="1.8"/>' +
          '<line x1="100" y1="178" x2="100" y2="220" stroke="' + G + '" stroke-width="2"/>' +
          '<line x1="82" y1="202" x2="118" y2="202" stroke="' + G + '" stroke-width="2"/>' +
          '<path d="M48 228 Q62 190 54 152 M56 228 Q70 198 66 168 M152 228 Q138 190 146 152 M144 228 Q130 198 134 168" fill="none" stroke="#53643E" stroke-width="1.4"/>' +
          '<circle cx="100" cy="154" r="10" fill="' + S + '" stroke="' + G + '" stroke-width="1.1"/>';
        break;
      case 4: // 皇帝：方正石座、安卡权杖与金球
        inner =
          '<rect x="46" y="106" width="108" height="130" rx="2" fill="none" stroke="' + I + '" stroke-width="1.5"/>' +
          '<rect x="54" y="114" width="92" height="114" fill="' + S + '" opacity="0.35"/>' +
          '<path d="M58 106 C50 92 66 86 68 106 M142 106 C150 92 134 86 132 106" fill="none" stroke="#9E472A" stroke-width="1.6"/>' +
          '<ellipse cx="86" cy="144" rx="10" ry="13" fill="none" stroke="' + G + '" stroke-width="2"/>' +
          '<line x1="86" y1="157" x2="86" y2="208" stroke="' + G + '" stroke-width="2.4"/>' +
          '<line x1="72" y1="170" x2="100" y2="170" stroke="' + G + '" stroke-width="2.2"/>' +
          '<circle cx="122" cy="184" r="14" fill="#9E472A" opacity="0.2" stroke="#9E472A" stroke-width="1.6"/>' +
          '<line x1="122" y1="170" x2="122" y2="198" stroke="#9E472A" stroke-width="1.2"/>' +
          '<line x1="108" y1="184" x2="136" y2="184" stroke="#9E472A" stroke-width="1.2"/>';
        break;
      case 5: // 教皇：三重冠与交叉双钥匙
        inner =
          '<path d="M84 128 L88 86 L100 72 L112 86 L116 128 Z" fill="' + S + '" stroke="' + G + '" stroke-width="1.5"/>' +
          '<line x1="85" y1="104" x2="115" y2="104" stroke="' + G + '" stroke-width="1.6"/>' +
          '<line x1="86" y1="116" x2="114" y2="116" stroke="' + G + '" stroke-width="1.6"/>' +
          '<line x1="100" y1="62" x2="100" y2="74" stroke="' + G + '" stroke-width="1.8"/>' +
          '<line x1="94" y1="67" x2="106" y2="67" stroke="' + G + '" stroke-width="1.8"/>' +
          '<line x1="68" y1="158" x2="132" y2="222" stroke="' + B + '" stroke-width="2.4" stroke-linecap="round"/>' +
          '<line x1="132" y1="158" x2="68" y2="222" stroke="' + G + '" stroke-width="2.4" stroke-linecap="round"/>' +
          '<circle cx="70" cy="220" r="10" fill="none" stroke="' + G + '" stroke-width="2"/>' +
          '<circle cx="130" cy="220" r="10" fill="none" stroke="' + B + '" stroke-width="2"/>';
        break;
      case 6: // 恋人：旭日、双峰与羽翼交汇
        inner =
          '<circle cx="100" cy="96" r="22" fill="' + S + '" stroke="' + G + '" stroke-width="1.4"/>' +
          '<path d="M100 118 C82 100 54 102 42 124 C56 124 72 132 82 146" fill="none" stroke="' + G + '" stroke-width="1.4"/>' +
          '<path d="M100 118 C118 100 146 102 158 124 C144 124 128 132 118 146" fill="none" stroke="' + G + '" stroke-width="1.4"/>' +
          '<path d="M40 232 L78 164 L108 214 L130 180 L160 232 Z" fill="' + B + '" opacity="0.16" stroke="' + B + '" stroke-width="1.4"/>' +
          '<path d="M100 226 C82 214 68 200 68 186 C68 175 82 172 90 182 L100 194 L110 182 C118 172 132 175 132 186 C132 200 118 214 100 226 Z" fill="#9E472A" opacity="0.22" stroke="#9E472A" stroke-width="1.4"/>';
        break;
      case 7: // 战车：星空华盖与双色狮身人面徽章
        inner =
          '<path d="M52 106 L52 78 Q100 64 148 78 L148 106 Z" fill="' + B + '" stroke="' + G + '" stroke-width="1.2"/>' +
          '<circle cx="78" cy="90" r="2" fill="#F4EFE2"/><circle cx="100" cy="84" r="2.4" fill="#F4EFE2"/><circle cx="122" cy="90" r="2" fill="#F4EFE2"/>' +
          '<line x1="56" y1="106" x2="56" y2="168" stroke="' + I + '" stroke-width="1.5"/>' +
          '<line x1="144" y1="106" x2="144" y2="168" stroke="' + I + '" stroke-width="1.5"/>' +
          '<rect x="52" y="168" width="96" height="58" fill="' + S + '" opacity="0.45" stroke="' + I + '" stroke-width="1.5"/>' +
          '<circle cx="100" cy="197" r="14" fill="none" stroke="' + G + '" stroke-width="1.6"/>' +
          '<path d="M74 197 L126 197" stroke="' + G + '" stroke-width="1.3"/>' +
          '<rect x="44" y="226" width="44" height="14" rx="2" fill="' + I + '"/>' +
          '<rect x="112" y="226" width="44" height="14" rx="2" fill="#F4EFE2" stroke="' + I + '" stroke-width="1.4"/>';
        break;
      case 8: // 力量：无限符号与太阳狮纹
        inner =
          '<path d="M74 96 C74 84 90 84 100 96 C110 108 126 108 126 96 C126 84 110 84 100 96 C90 108 74 108 74 96 Z" fill="none" stroke="' + G + '" stroke-width="2.2"/>' +
          '<circle cx="100" cy="166" r="44" fill="' + S + '" opacity="0.35" stroke="' + G + '" stroke-width="1.4"/>' +
          '<circle cx="100" cy="166" r="28" fill="none" stroke="#9E472A" stroke-width="1.3" stroke-dasharray="6 3"/>' +
          '<path d="M84 158 L100 144 L116 158 L108 184 L92 184 Z" fill="none" stroke="' + I + '" stroke-width="1.5"/>' +
          '<circle cx="93" cy="158" r="2" fill="' + I + '"/><circle cx="107" cy="158" r="2" fill="' + I + '"/>' +
          '<path d="M92 172 Q100 178 108 172" fill="none" stroke="' + I + '" stroke-width="1.3"/>' +
          '<path d="M52 224 Q100 212 148 224" fill="none" stroke="#53643E" stroke-width="1.4"/>';
        break;
      case 9: // 隐士：雪峰与六芒星提灯
        inner =
          '<polygon points="36,240 100,162 164,240" fill="' + B + '" opacity="0.16" stroke="' + B + '" stroke-width="1.4"/>' +
          '<line x1="68" y1="84" x2="68" y2="236" stroke="' + I + '" stroke-width="2.2" stroke-linecap="round"/>' +
          '<line x1="126" y1="90" x2="126" y2="112" stroke="' + G + '" stroke-width="1.8"/>' +
          '<polygon points="104,112 148,112 142,158 110,158" fill="' + S + '" stroke="' + G + '" stroke-width="1.5"/>' +
          '<polygon points="126,120 138,141 114,141" fill="none" stroke="' + G + '" stroke-width="1.3"/>' +
          '<polygon points="126,149 138,128 114,128" fill="none" stroke="' + G + '" stroke-width="1.3"/>' +
          '<circle cx="126" cy="134.5" r="2.8" fill="#9E472A"/>';
        break;
      case 10: // 命运之轮：八辐转轮与 TARO 四角
        inner =
          '<circle cx="100" cy="158" r="56" fill="' + S + '" opacity="0.28" stroke="' + G + '" stroke-width="1.8"/>' +
          '<circle cx="100" cy="158" r="40" fill="none" stroke="' + B + '" stroke-width="1.3"/>' +
          '<circle cx="100" cy="158" r="10" fill="#F4EFE2" stroke="' + G + '" stroke-width="1.5"/>' +
          '<line x1="100" y1="118" x2="100" y2="198" stroke="' + I + '" stroke-width="1.2"/>' +
          '<line x1="60" y1="158" x2="140" y2="158" stroke="' + I + '" stroke-width="1.2"/>' +
          '<line x1="72" y1="130" x2="128" y2="186" stroke="' + I + '" stroke-width="1"/>' +
          '<line x1="128" y1="130" x2="72" y2="186" stroke="' + I + '" stroke-width="1"/>' +
          '<text x="100" y="114" text-anchor="middle" font-family="Georgia, serif" font-size="9" font-weight="bold" fill="' + I + '">T</text>' +
          '<text x="148" y="161" text-anchor="middle" font-family="Georgia, serif" font-size="9" font-weight="bold" fill="' + I + '">A</text>' +
          '<text x="100" y="210" text-anchor="middle" font-family="Georgia, serif" font-size="9" font-weight="bold" fill="' + I + '">R</text>' +
          '<text x="52" y="161" text-anchor="middle" font-family="Georgia, serif" font-size="9" font-weight="bold" fill="' + I + '">O</text>' +
          '<circle cx="52" cy="86" r="6" fill="none" stroke="' + G + '" stroke-width="1.1"/>' +
          '<circle cx="148" cy="86" r="6" fill="none" stroke="' + G + '" stroke-width="1.1"/>' +
          '<circle cx="52" cy="230" r="6" fill="none" stroke="' + G + '" stroke-width="1.1"/>' +
          '<circle cx="148" cy="230" r="6" fill="none" stroke="' + G + '" stroke-width="1.1"/>';
        break;
      case 11: // 正义：笔直双刃剑与平衡天平
        inner =
          '<line x1="100" y1="74" x2="100" y2="230" stroke="' + I + '" stroke-width="2.2"/>' +
          '<polygon points="100,66 94,84 106,84" fill="' + B + '"/>' +
          '<rect x="86" y="206" width="28" height="4" rx="1" fill="' + G + '"/>' +
          '<circle cx="100" cy="228" r="4" fill="' + G + '"/>' +
          '<line x1="54" y1="126" x2="146" y2="126" stroke="' + G + '" stroke-width="2.2"/>' +
          '<line x1="60" y1="126" x2="46" y2="168" stroke="' + G + '" stroke-width="1.1"/>' +
          '<line x1="60" y1="126" x2="74" y2="168" stroke="' + G + '" stroke-width="1.1"/>' +
          '<path d="M44 168 L76 168 C73 179 47 179 44 168 Z" fill="' + S + '" stroke="' + G + '" stroke-width="1.3"/>' +
          '<line x1="140" y1="126" x2="126" y2="168" stroke="' + G + '" stroke-width="1.1"/>' +
          '<line x1="140" y1="126" x2="154" y2="168" stroke="' + G + '" stroke-width="1.1"/>' +
          '<path d="M124 168 L156 168 C153 179 127 179 124 168 Z" fill="' + S + '" stroke="' + G + '" stroke-width="1.3"/>';
        break;
      case 12: // 倒吊人：T 形木架与逆向金光环
        inner =
          '<rect x="44" y="76" width="112" height="12" rx="2" fill="#9E472A" opacity="0.25" stroke="' + I + '" stroke-width="1.5"/>' +
          '<line x1="58" y1="88" x2="58" y2="236" stroke="' + I + '" stroke-width="1.8"/>' +
          '<line x1="142" y1="88" x2="142" y2="236" stroke="' + I + '" stroke-width="1.8"/>' +
          '<line x1="100" y1="88" x2="100" y2="138" stroke="' + I + '" stroke-width="2.4"/>' +
          '<path d="M100 116 L124 134 L104 148" fill="none" stroke="' + B + '" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<polygon points="100,138 78,176 122,176" fill="' + B + '" opacity="0.18" stroke="' + B + '" stroke-width="1.6"/>' +
          '<circle cx="100" cy="198" r="20" fill="' + S + '" stroke="' + G + '" stroke-width="1.6"/>' +
          '<circle cx="100" cy="198" r="9" fill="#F4EFE2" stroke="' + I + '" stroke-width="1.4"/>';
        break;
      case 13: // 死神：白玫瑰旗帜与双塔朝阳
        inner =
          '<line x1="66" y1="74" x2="66" y2="238" stroke="' + I + '" stroke-width="2"/>' +
          '<rect x="66" y="78" width="76" height="58" fill="' + I + '"/>' +
          '<circle cx="104" cy="107" r="16" fill="#F4EFE2"/>' +
          '<circle cx="104" cy="107" r="10" fill="none" stroke="' + I + '" stroke-width="1.2"/>' +
          '<path d="M104 97 L104 117 M94 107 L114 107" stroke="' + I + '" stroke-width="1.2"/>' +
          '<rect x="66" y="180" width="22" height="52" fill="' + B + '" opacity="0.22" stroke="' + I + '" stroke-width="1.2"/>' +
          '<rect x="116" y="180" width="22" height="52" fill="' + B + '" opacity="0.22" stroke="' + I + '" stroke-width="1.2"/>' +
          '<path d="M88 214 A14 14 0 0 1 116 214" fill="' + G + '" opacity="0.85"/>' +
          '<line x1="36" y1="214" x2="164" y2="214" stroke="' + I + '" stroke-width="1.4"/>';
        break;
      case 14: // 节制：双杯倾流与太阳远山
        inner =
          '<path d="M52 104 L76 104 C76 122 69 130 64 134 C59 130 52 122 52 104 Z" fill="' + S + '" stroke="' + G + '" stroke-width="1.5"/>' +
          '<path d="M124 176 L148 176 C148 194 141 202 136 206 C131 202 124 194 124 176 Z" fill="' + S + '" stroke="' + G + '" stroke-width="1.5"/>' +
          '<path d="M74 116 C98 118 106 144 128 182" fill="none" stroke="' + B + '" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path d="M72 122 C90 128 96 154 122 188" fill="none" stroke="#B7CED9" stroke-width="1.8" stroke-linecap="round"/>' +
          '<polygon points="100,136 112,158 88,158" fill="none" stroke="' + G + '" stroke-width="1.5"/>' +
          '<circle cx="100" cy="84" r="14" fill="none" stroke="' + G + '" stroke-width="1.3"/>' +
          '<path d="M36 232 Q100 218 164 232" fill="none" stroke="' + B + '" stroke-width="1.4"/>';
        break;
      case 15: // 恶魔：倒五芒星与松弛双环锁链
        inner =
          '<polygon points="100,118 91,92 114,108 86,108 109,92" fill="none" stroke="#9E472A" stroke-width="1.8"/>' +
          '<path d="M62 84 Q100 104 138 84" fill="none" stroke="' + I + '" stroke-width="2"/>' +
          '<rect x="66" y="138" width="68" height="36" fill="' + I + '"/>' +
          '<circle cx="100" cy="156" r="6" fill="none" stroke="' + G + '" stroke-width="1.5"/>' +
          '<path d="M84 174 L68 206 M116 174 L132 206" stroke="' + I + '" stroke-width="1.6" stroke-dasharray="4 3"/>' +
          '<ellipse cx="64" cy="218" rx="14" ry="11" fill="none" stroke="' + G + '" stroke-width="1.8"/>' +
          '<ellipse cx="136" cy="218" rx="14" ry="11" fill="none" stroke="' + G + '" stroke-width="1.8"/>';
        break;
      case 16: // 高塔：闪电击落金冠与断塔
        inner =
          '<polygon points="146,66 112,102 126,108 92,144" fill="' + G + '" stroke="' + I + '" stroke-width="0.9"/>' +
          '<path d="M74 114 L126 114 L134 236 L66 236 Z" fill="' + B + '" opacity="0.22" stroke="' + I + '" stroke-width="1.6"/>' +
          '<path d="M62 94 L72 78 L84 88 L94 74 L106 90 L66 102 Z" fill="' + G + '" stroke="' + I + '" stroke-width="1.2"/>' +
          '<rect x="82" y="142" width="12" height="22" fill="' + I + '"/>' +
          '<rect x="108" y="168" width="12" height="22" fill="' + I + '"/>' +
          '<path d="M74 128 L126 146" stroke="#9E472A" stroke-width="1.6"/>' +
          '<circle cx="48" cy="148" r="3" fill="#9E472A"/><circle cx="152" cy="158" r="3" fill="#9E472A"/><circle cx="144" cy="196" r="2.5" fill="' + G + '"/>';
        break;
      case 17: // 星星：八芒主星、七颗小星与水波
        inner =
          '<path d="M100 72 L106 98 L130 82 L114 106 L140 112 L114 118 L130 142 L106 126 L100 152 L94 126 L70 142 L86 118 L60 112 L86 106 L70 82 L94 98 Z" fill="' + S + '" stroke="' + G + '" stroke-width="1.4"/>' +
          '<circle cx="100" cy="112" r="5" fill="' + G + '"/>' +
          [[52, 84], [148, 84], [46, 128], [154, 128], [62, 166], [138, 166], [100, 174]].map(function (pt) {
            return '<path d="M' + pt[0] + ' ' + (pt[1] - 7) + ' L' + (pt[0] + 2) + ' ' + (pt[1] - 2) + ' L' + (pt[0] + 7) + ' ' + pt[1] + ' L' + (pt[0] + 2) + ' ' + (pt[1] + 2) + ' L' + pt[0] + ' ' + (pt[1] + 7) + ' L' + (pt[0] - 2) + ' ' + (pt[1] + 2) + ' L' + (pt[0] - 7) + ' ' + pt[1] + ' L' + (pt[0] - 2) + ' ' + (pt[1] - 2) + ' Z" fill="' + B + '" opacity="0.8"/>';
          }).join('') +
          '<path d="M40 206 Q70 198 100 206 T160 206" fill="none" stroke="' + B + '" stroke-width="1.4"/>' +
          '<path d="M48 222 Q74 214 100 222 T152 222" fill="none" stroke="' + B + '" stroke-width="1.1" opacity="0.7"/>';
        break;
      case 18: // 月亮：满月残月与双塔小径
        inner =
          '<circle cx="100" cy="108" r="28" fill="' + S + '" stroke="' + G + '" stroke-width="1.5"/>' +
          '<path d="M100 84 A22 22 0 1 1 82 126 A16 16 0 1 0 100 84 Z" fill="' + G + '" opacity="0.45"/>' +
          '<rect x="44" y="152" width="26" height="66" fill="' + B + '" opacity="0.22" stroke="' + I + '" stroke-width="1.4"/>' +
          '<rect x="130" y="152" width="26" height="66" fill="' + B + '" opacity="0.22" stroke="' + I + '" stroke-width="1.4"/>' +
          '<path d="M84 240 C92 212 108 196 100 172" fill="none" stroke="' + I + '" stroke-width="1.6"/>' +
          '<path d="M116 240 C112 214 106 196 100 172" fill="none" stroke="' + I + '" stroke-width="1.2" opacity="0.6"/>' +
          '<path d="M40 224 Q100 212 160 224" fill="none" stroke="' + B + '" stroke-width="1.3"/>';
        break;
      case 19: // 太阳：耀眼日轮与向日葵
        var sRays = [];
        for (var j = 0; j < 12; j++) {
          var ang = (j * 30) * Math.PI / 180;
          var rx1 = (100 + Math.cos(ang) * 34).toFixed(1);
          var ry1 = (128 + Math.sin(ang) * 34).toFixed(1);
          var rx2 = (100 + Math.cos(ang) * (j % 2 === 0 ? 56 : 48)).toFixed(1);
          var ry2 = (128 + Math.sin(ang) * (j % 2 === 0 ? 56 : 48)).toFixed(1);
          sRays.push('<line x1="' + rx1 + '" y1="' + ry1 + '" x2="' + rx2 + '" y2="' + ry2 + '" stroke="' + G + '" stroke-width="2" stroke-linecap="round"/>');
        }
        inner =
          sRays.join('') +
          '<circle cx="100" cy="128" r="28" fill="' + S + '" stroke="' + G + '" stroke-width="1.8"/>' +
          '<circle cx="91" cy="124" r="1.8" fill="' + I + '"/><circle cx="109" cy="124" r="1.8" fill="' + I + '"/>' +
          '<path d="M92 136 Q100 142 108 136" fill="none" stroke="' + I + '" stroke-width="1.3"/>' +
          '<line x1="36" y1="204" x2="164" y2="204" stroke="' + I + '" stroke-width="1.3"/>' +
          [60, 100, 140].map(function (fx) {
            return '<line x1="' + fx + '" y1="206" x2="' + fx + '" y2="236" stroke="#53643E" stroke-width="1.6"/>' +
              '<circle cx="' + fx + '" cy="204" r="8" fill="' + S + '" stroke="' + G + '" stroke-width="1.4"/>' +
              '<circle cx="' + fx + '" cy="204" r="3" fill="' + I + '"/>';
          }).join('');
        break;
      case 20: // 审判：金号角、十字旗与放射光
        inner =
          '<path d="M56 120 L146 84 L154 114 L60 128 Z" fill="' + S + '" stroke="' + G + '" stroke-width="1.5"/>' +
          '<ellipse cx="150" cy="99" rx="6" ry="15" fill="' + G + '" opacity="0.5" stroke="' + I + '" stroke-width="1.1"/>' +
          '<rect x="76" y="132" width="48" height="44" fill="#F4EFE2" stroke="#9E472A" stroke-width="1.4"/>' +
          '<line x1="100" y1="138" x2="100" y2="170" stroke="#9E472A" stroke-width="4.5"/>' +
          '<line x1="84" y1="154" x2="116" y2="154" stroke="#9E472A" stroke-width="4.5"/>' +
          '<rect x="52" y="210" width="96" height="24" fill="none" stroke="' + I + '" stroke-width="1.4"/>' +
          '<path d="M74 210 L74 190 M100 210 L100 184 M126 210 L126 190" stroke="' + B + '" stroke-width="1.6"/>';
        break;
      default: // 21 世界：月桂花环与四角元素
        inner =
          '<ellipse cx="100" cy="158" rx="46" ry="62" fill="none" stroke="#53643E" stroke-width="8" stroke-dasharray="10 5" opacity="0.45"/>' +
          '<ellipse cx="100" cy="158" rx="46" ry="62" fill="none" stroke="#53643E" stroke-width="1.4"/>' +
          '<path d="M88 94 L112 94 M88 222 L112 222" stroke="#9E472A" stroke-width="3" stroke-linecap="round"/>' +
          '<line x1="78" y1="136" x2="122" y2="180" stroke="' + G + '" stroke-width="2" stroke-linecap="round"/>' +
          '<line x1="122" y1="136" x2="78" y2="180" stroke="' + G + '" stroke-width="2" stroke-linecap="round"/>' +
          '<circle cx="100" cy="158" r="14" fill="' + S + '" stroke="' + G + '" stroke-width="1.5"/>' +
          '<circle cx="48" cy="84" r="9" fill="none" stroke="' + B + '" stroke-width="1.2"/>' +
          '<circle cx="152" cy="84" r="9" fill="none" stroke="' + G + '" stroke-width="1.2"/>' +
          '<circle cx="48" cy="232" r="9" fill="none" stroke="#9E472A" stroke-width="1.2"/>' +
          '<circle cx="152" cy="232" r="9" fill="none" stroke="#53643E" stroke-width="1.2"/>';
        break;
    }

    return '<rect x="34" y="58" width="132" height="198" rx="64" fill="none" stroke="' + G + '" stroke-width="0.9" opacity="0.5"/>' +
      inner;
  }

  /**
   * 完整版画风塔罗牌面（支持逆位真实 180° 旋转）
   */
  function renderCardFaceSVG(card, options) {
    var opts = options || {};
    var reversed = Boolean(opts.reversed);
    var borderCol = card.arcana === 'major' ? SUIT_COLORS.major.main : SUIT_COLORS[card.suit].main;
    var illustration = card.arcana === 'major'
      ? renderMajorIllustration(card.id)
      : renderMinorIllustration(card);

    var zhSize = card.zhName.length >= 4 ? 15.5 : 17;
    var enSize = card.enName.length >= 16 ? 6.8 : 7.8;

    var innerGroup =
      // 暖羊皮纸底色 + 双层雕版边框
      '<rect x="0" y="0" width="200" height="340" rx="10" fill="#F4EFE2"/>' +
      '<rect x="8" y="8" width="184" height="324" rx="6" fill="none" stroke="' + borderCol + '" stroke-width="1.4" opacity="0.88"/>' +
      '<rect x="13" y="13" width="174" height="314" rx="3" fill="none" stroke="#1C1A17" stroke-width="0.6" opacity="0.36"/>' +
      // 四角雕版圆点
      '<circle cx="20" cy="20" r="1.8" fill="' + borderCol + '"/>' +
      '<circle cx="180" cy="20" r="1.8" fill="' + borderCol + '"/>' +
      '<circle cx="20" cy="320" r="1.8" fill="' + borderCol + '"/>' +
      '<circle cx="180" cy="320" r="1.8" fill="' + borderCol + '"/>' +
      // 顶部罗马数字 / 牌阶
      '<text x="100" y="38" text-anchor="middle" font-family="New York, Songti SC, Georgia, serif" font-size="14" font-weight="600" letter-spacing="2.2" fill="#1C1A17">' + escapeXml(card.num) + '</text>' +
      '<line x1="68" y1="47" x2="132" y2="47" stroke="' + borderCol + '" stroke-width="0.7" opacity="0.7"/>' +
      // 中央版画区
      illustration +
      // 底部铭牌区
      '<line x1="28" y1="268" x2="172" y2="268" stroke="' + borderCol + '" stroke-width="0.9" opacity="0.72"/>' +
      '<text x="100" y="294" text-anchor="middle" font-family="Songti SC, STSong, New York, Georgia, serif" font-size="' + zhSize + '" font-weight="700" letter-spacing="2" fill="#1C1A17">' + escapeXml(card.zhName) + '</text>' +
      '<text x="100" y="312" text-anchor="middle" font-family="ui-monospace, SF Mono, Menlo, monospace" font-size="' + enSize + '" letter-spacing="1.1" fill="#5A5346">' + escapeXml(card.enName) + '</text>';

    var transformAttr = reversed ? ' transform="rotate(180 100 170)"' : '';

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 340" class="tarot-svg tarot-svg-face" role="img" aria-label="' + escapeXml(card.zhName + (reversed ? ' 逆位' : ' 正位')) + '">' +
      '<g' + transformAttr + '>' + innerGroup + '</g>' +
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
