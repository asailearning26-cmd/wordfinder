// ------------------------------------------------------------
// SCENES
// One animated background per hero. Each is plain HTML + inline SVG that is
// swapped into #scene by hero.js. Styling and animation live in scenes.css.
//
// Layout idea: the sky and the flying things are positioned with percentages
// and viewport units so they adapt to any screen; the ground is one SVG that
// sits along the bottom and is cropped (not squashed) on narrow screens.
// ------------------------------------------------------------
(function (root) {

  // Small seeded random generator so star/ember positions are the same every time.
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function stars(count, seed, maxTop) {
    const r = rng(seed);
    let out = '';
    for (let i = 0; i < count; i++) {
      const size = (1 + r() * 2.2).toFixed(1);
      out += `<i class="star" style="left:${(r() * 100).toFixed(1)}%;top:${(r() * maxTop).toFixed(1)}%;` +
             `width:${size}px;height:${size}px;animation-delay:-${(r() * 6).toFixed(1)}s;animation-duration:${(2 + r() * 4).toFixed(1)}s"></i>`;
    }
    return out;
  }

  function embers(count, seed) {
    const r = rng(seed);
    let out = '';
    for (let i = 0; i < count; i++) {
      const size = (2 + r() * 4).toFixed(1);
      out += `<i class="ember" style="left:${(r() * 100).toFixed(1)}%;width:${size}px;height:${size}px;` +
             `animation-duration:${(7 + r() * 9).toFixed(1)}s;animation-delay:-${(r() * 14).toFixed(1)}s;--sway:${((r() - 0.5) * 120).toFixed(0)}px"></i>`;
    }
    return out;
  }

  const CLOUD = `<svg viewBox="0 0 200 80"><g fill="currentColor"><ellipse cx="58" cy="52" rx="50" ry="24"/><ellipse cx="108" cy="38" rx="46" ry="30"/><ellipse cx="150" cy="54" rx="44" ry="22"/></g></svg>`;

  // ---------- A horse (side view, facing right) ----------
  function horse(coat, dark, pose) {
    const legs = pose === 'gallop'
      ? `<path d="M128 90 L142 88 L182 110 L176 120 L138 104 Z" fill="${dark}"/>
         <path d="M108 92 L120 94 L152 124 L144 130 L112 108 Z" fill="${dark}" opacity="0.85"/>
         <path d="M58 88 L72 92 L30 120 L22 112 Z" fill="${dark}"/>
         <path d="M70 94 L84 96 L56 134 L46 128 Z" fill="${dark}" opacity="0.85"/>`
      : `<path d="M126 90 L140 90 L136 138 L127 138 Z" fill="${dark}"/>
         <path d="M109 92 L121 92 L117 138 L108 138 Z" fill="${dark}" opacity="0.8"/>
         <path d="M56 88 L74 90 L68 124 L72 138 L62 138 L58 122 Z" fill="${dark}"/>
         <path d="M76 92 L90 92 L84 138 L75 138 Z" fill="${dark}" opacity="0.8"/>
         <path d="M126 136 H138 L139 146 H125 Z M108 136 H119 L120 146 H107 Z M62 136 H73 L74 146 H61 Z M75 136 H86 L87 146 H74 Z" fill="#2a1a10"/>`;
    return `<svg viewBox="0 0 220 160" class="horse-svg">
      <path d="M44 62 C22 58 6 78 14 108 C20 94 30 90 42 84 Z" fill="${dark}"/>
      ${legs}
      <path d="M44 66 C44 50 70 46 100 48 C128 50 150 52 154 66 C158 84 146 96 124 98 C96 100 62 100 50 92 C44 86 44 76 44 66 Z" fill="${coat}"/>
      <path d="M130 56 C138 36 150 22 160 12 L180 20 C178 42 172 64 160 82 L140 90 Z" fill="${coat}"/>
      <path d="M156 14 C168 4 184 6 196 16 L214 40 C216 46 212 52 205 52 L192 50 C184 48 176 40 170 34 C166 30 160 22 156 14 Z" fill="${coat}"/>
      <path d="M158 12 L163 -2 L172 10 Z" fill="${coat}"/>
      <path d="M156 12 C148 26 138 42 128 56 L137 60 C146 48 155 34 163 20 Z" fill="${dark}"/>
      <circle cx="180" cy="24" r="2.8" fill="#1b110a"/>
      <ellipse cx="206" cy="44" rx="2" ry="2.6" fill="#1b110a"/>
    </svg>`;
  }

  // ---------- GHOST: dark and spooky ----------
  function ghostScene() {
    const bat = (top, dur, delay, scale) => `
      <div class="fly" style="--top:${top}%;--dur:${dur}s;--delay:${delay}s;--scale:${scale}">
        <svg class="bat" viewBox="0 0 60 30"><g fill="#0a0618">
          <g class="wing wing-l"><path d="M26 14 Q14 1 1 8 Q8 10 8 16 Q14 13 16 20 Q22 16 26 20 Z"/></g>
          <g class="wing wing-r"><path d="M34 14 Q46 1 59 8 Q52 10 52 16 Q46 13 44 20 Q38 16 34 20 Z"/></g>
          <ellipse cx="30" cy="16" rx="4.5" ry="7"/><circle cx="30" cy="9" r="4"/>
          <path d="M26.5 6.5 L25 1 L29 5 Z M33.5 6.5 L35 1 L31 5 Z"/></g>
          <circle cx="28.4" cy="9" r="0.9" fill="#ff5a5a"/><circle cx="31.6" cy="9" r="0.9" fill="#ff5a5a"/>
        </svg></div>`;
    const wisp = (left, dur, delay, size) => `
      <svg class="wisp" viewBox="0 0 50 46" style="left:${left}%;--dur:${dur}s;--delay:${delay}s;width:${size}px">
        <path d="M8 42 V20 C8 8 16 2 25 2 C34 2 42 8 42 20 V42 L36.5 37 L31 42 L25 37 L19 42 L13.5 37 Z" fill="#e8e4ff"/>
        <ellipse cx="19" cy="20" rx="2.6" ry="3.6" fill="#2a2347"/><ellipse cx="31" cy="20" rx="2.6" ry="3.6" fill="#2a2347"/>
        <ellipse cx="25" cy="29" rx="2.6" ry="3" fill="#2a2347"/></svg>`;
    return `
    <div class="scene scene-ghost">
      <div class="sky"></div>
      ${stars(80, 11, 62)}
      <svg class="moon" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#F6F1D3"/>
        <g fill="#d8d0a6" opacity="0.7"><circle cx="34" cy="38" r="9"/><circle cx="62" cy="30" r="5"/><circle cx="64" cy="60" r="11"/><circle cx="36" cy="68" r="5"/></g></svg>
      ${bat(14, 26, -4, 1)}${bat(26, 34, -18, 0.7)}${bat(9, 30, -11, 0.55)}
      ${wisp(12, 16, -3, 54)}${wisp(70, 20, -9, 44)}${wisp(88, 14, -6, 36)}
      <svg class="ground" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice">
        <path d="M0 360 Q220 280 460 350 T900 330 T1300 360 T1600 320 L1600 600 L0 600 Z" fill="#1a1038"/>
        <g transform="translate(600 200)" fill="#0c0722">
          <rect x="0" y="70" width="170" height="130"/>
          <polygon points="-12,74 85,16 182,74"/>
          <rect x="124" y="-10" width="44" height="90"/>
          <polygon points="116,-6 146,-52 176,-6"/>
          <rect x="26" y="30" width="16" height="44"/>
          <g fill="#ffb347" class="windows">
            <rect x="22" y="100" width="24" height="32"/><rect x="72" y="100" width="24" height="32"/>
            <rect x="130" y="100" width="24" height="32"/><rect x="134" y="14" width="20" height="28"/>
            <rect x="72" y="42" width="26" height="22" opacity="0.9"/>
          </g>
          <g stroke="#0c0722" stroke-width="3"><path d="M34 100 V132 M22 116 H46 M84 100 V132 M72 116 H96 M142 100 V132 M130 116 H154 M144 14 V42 M134 28 H154"/></g>
          <path d="M70 200 V172 Q85 156 100 172 V200 Z" fill="#05030f"/>
        </g>
        <path d="M0 430 Q300 360 620 420 T1200 410 T1600 390 L1600 600 L0 600 Z" fill="#120a2a"/>
        <g stroke="#07041a" fill="none" stroke-linecap="round">
          <path d="M90 600 C84 520 104 470 92 410" stroke-width="24"/><path d="M94 440 C70 410 40 402 14 366" stroke-width="12"/>
          <path d="M94 416 C122 386 152 378 180 344" stroke-width="12"/><path d="M92 390 C82 350 98 322 84 276" stroke-width="10"/>
          <path d="M180 344 C196 332 206 316 214 296" stroke-width="5"/><path d="M14 366 C10 350 18 336 14 318" stroke-width="5"/>
          <path d="M1500 600 C1510 520 1486 470 1500 410" stroke-width="24"/><path d="M1498 440 C1524 410 1560 402 1590 364" stroke-width="12"/>
          <path d="M1498 416 C1470 386 1438 378 1410 340" stroke-width="12"/><path d="M1500 390 C1512 350 1494 322 1510 276" stroke-width="10"/>
          <path d="M1410 340 C1396 328 1388 312 1380 292" stroke-width="5"/>
        </g>
        <g fill="#0a0618">
          <path d="M520 560 V520 Q520 500 538 500 Q556 500 556 520 V560 Z"/><path d="M590 560 V498 H606 V470 H622 V498 H638 V514 H622 V560 Z"/>
          <path d="M700 570 V530 Q700 512 716 512 Q732 512 732 530 V570 Z"/><path d="M820 566 V512 H834 V486 H850 V512 H864 V526 H850 V566 Z"/>
          <path d="M1180 566 V522 Q1180 502 1200 502 Q1220 502 1220 522 V566 Z"/><path d="M1290 570 V526 Q1290 508 1306 508 Q1322 508 1322 526 V570 Z"/>
        </g>
        <g fill="#0a0618"><path d="M0 556 H300 V560 H0 Z"/>
          <path d="M20 556 V520 L28 512 L36 520 V556 Z M70 556 V524 L78 516 L86 524 V556 Z M120 556 V520 L128 512 L136 520 V556 Z M170 556 V524 L178 516 L186 524 V556 Z M220 556 V520 L228 512 L236 520 V556 Z"/></g>
        <path d="M0 550 Q300 515 700 545 T1300 535 T1600 552 L1600 600 L0 600 Z" fill="#06030f"/>
        <g class="pumpkin"><ellipse cx="1000" cy="546" rx="34" ry="28" fill="#d9621f"/><ellipse cx="1000" cy="546" rx="14" ry="28" fill="#e8742a"/>
          <path d="M998 518 L1002 506 L1010 508 L1005 520 Z" fill="#4b6b2a"/>
          <path d="M982 540 L992 534 L994 546 Z M1018 540 L1008 534 L1006 546 Z M988 558 L994 552 L1000 558 L1006 552 L1012 558 L1012 562 L988 562 Z" fill="#ffd36b"/></g>
        <g class="pumpkin small"><ellipse cx="1070" cy="560" rx="24" ry="19" fill="#d9621f"/><ellipse cx="1070" cy="560" rx="10" ry="19" fill="#e8742a"/>
          <path d="M1058 556 L1065 551 L1066 559 Z M1082 556 L1075 551 L1074 559 Z M1060 568 L1066 564 L1070 568 L1074 564 L1080 568 L1080 571 L1060 571 Z" fill="#ffd36b"/></g>
      </svg>
      <div class="fog fog-a"></div><div class="fog fog-b"></div>
    </div>`;
  }

  // ---------- COWBOY: sunny prairie with barn and windmill ----------
  function cowboyScene() {
    const blades = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]
      .map(a => `<rect x="-3" y="-64" width="6" height="64" transform="rotate(${a})"/>`).join('');
    return `
    <div class="scene scene-cowboy">
      <div class="sky"></div>
      <div class="sun"></div>
      <div class="cloud" style="--top:9%;--w:22vw;--dur:150s;--delay:-40s;opacity:.95">${CLOUD}</div>
      <div class="cloud" style="--top:20%;--w:15vw;--dur:200s;--delay:-120s;opacity:.85">${CLOUD}</div>
      <div class="cloud" style="--top:5%;--w:12vw;--dur:240s;--delay:-190s;opacity:.8">${CLOUD}</div>
      <svg class="ground" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice">
        <path d="M0 340 H70 L90 296 H210 L232 340 H380 L402 284 H530 L556 340 H1000 L1022 304 H1130 L1150 340 H1600 V600 H0 Z" fill="#c97b4f"/>
        <path d="M0 360 H120 L140 330 H240 L262 360 H1200 L1222 322 H1330 L1352 360 H1600 V600 H0 Z" fill="#d99362"/>
        <path d="M0 400 Q250 340 520 392 T1060 372 T1600 400 L1600 600 L0 600 Z" fill="#b9c26b"/>
        <path d="M0 450 Q300 390 650 440 T1300 430 T1600 450 L1600 600 L0 600 Z" fill="#8fae4c"/>
        <g transform="translate(860 290)">
          <rect x="0" y="70" width="168" height="124" fill="#b83b2e"/>
          <polygon points="-12,72 24,24 84,2 144,24 180,72" fill="#8c2a20"/>
          <rect x="68" y="38" width="32" height="24" fill="#2c1410"/>
          <rect x="56" y="112" width="56" height="82" fill="#9e3024" stroke="#fff" stroke-width="5"/>
          <path d="M56 112 L112 194 M112 112 L56 194" stroke="#fff" stroke-width="5"/>
          <rect x="184" y="40" width="44" height="154" fill="#cfd2d8"/><ellipse cx="206" cy="40" rx="24" ry="16" fill="#b4b8c1"/>
          <g stroke="#a3a7b1" stroke-width="3"><path d="M184 80 H228 M184 120 H228 M184 160 H228"/></g>
        </g>
        <g transform="translate(660 252)">
          <polygon points="-24,206 24,206 12,50 -12,50" fill="#6b4a2b"/>
          <g stroke="#4f351d" stroke-width="3"><path d="M-18,170 L18,170 M-14,130 L14,130 M-12,90 L12,90 M-24,206 L12,50 M24,206 L-12,50"/></g>
          <g transform="translate(0 40)"><g class="blades" fill="#e9e2d0" stroke="#6b4a2b" stroke-width="2">${blades}<circle r="9" fill="#6b4a2b"/></g></g>
        </g>
        <path d="M0 520 Q400 470 900 515 T1600 500 L1600 600 L0 600 Z" fill="#6f9a3d"/>
        <g fill="#6b4a2b"><rect x="0" y="508" width="1600" height="7" transform="rotate(-1.2 0 508)"/><rect x="0" y="534" width="1600" height="7" transform="rotate(-1.2 0 534)"/>
          ${Array.from({ length: 21 }, (_, i) => `<rect x="${i * 80 + 10}" y="${486 - i * 0.8 + 12}" width="12" height="70"/>`).join('')}</g>
        <g fill="#4d8a3c"><rect x="1390" y="420" width="26" height="110" rx="13"/><rect x="1352" y="454" width="16" height="48" rx="8"/><rect x="1352" y="486" width="48" height="16" rx="8"/>
          <rect x="1438" y="440" width="16" height="44" rx="8"/><rect x="1406" y="470" width="48" height="16" rx="8"/></g>
        <path d="M0 560 Q500 530 1000 556 T1600 548 L1600 600 L0 600 Z" fill="#567f2f"/>
      </svg>
      <svg class="tumbleweed" viewBox="0 0 60 60"><g fill="none" stroke="#9b7440" stroke-width="2.4" stroke-linecap="round">
        <circle cx="30" cy="30" r="24"/><path d="M8 24 Q30 40 52 24 M10 40 Q30 20 50 40 M30 6 Q18 30 30 54 M30 6 Q42 30 30 54 M12 14 L48 46 M48 14 L12 46"/></g></svg>
    </div>`;
  }

  // ---------- KNIGHT: castles and horses ----------
  function knightScene() {
    const tower = (x, y, h, roof) => `
      <rect x="${x}" y="${y}" width="46" height="${h}" fill="#98a4bd"/>
      <rect x="${x - 4}" y="${y - 6}" width="54" height="10" fill="#8794b0"/>
      <polygon points="${x - 6},${y - 6} ${x + 23},${y - 62} ${x + 52},${y - 6}" fill="${roof}"/>
      <rect x="${x + 16}" y="${y + 28}" width="14" height="24" rx="7" fill="#2b3350"/>
      <path d="M${x + 23} ${y - 62} V${y - 92}" stroke="#4b3b2a" stroke-width="3"/>
      <path class="flag" d="M${x + 23} ${y - 92} L${x + 56} ${y - 82} L${x + 23} ${y - 72} Z" fill="#d64545"/>`;
    return `
    <div class="scene scene-knight">
      <div class="sky"></div>
      <div class="cloud" style="--top:8%;--w:24vw;--dur:170s;--delay:-60s;color:#fff;opacity:.95">${CLOUD}</div>
      <div class="cloud" style="--top:19%;--w:15vw;--dur:220s;--delay:-150s;color:#fff;opacity:.85">${CLOUD}</div>
      <div class="cloud" style="--top:3%;--w:12vw;--dur:260s;--delay:-20s;color:#fff;opacity:.8">${CLOUD}</div>
      <svg class="ground" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice">
        <path d="M0 330 L160 250 L300 320 L460 230 L620 330 L760 270 L920 340 L1100 250 L1260 330 L1420 260 L1600 330 V600 H0 Z" fill="#8fa3c8"/>
        <path d="M0 380 L200 310 L380 370 L560 300 L760 380 L1000 320 L1240 380 L1420 330 L1600 380 V600 H0 Z" fill="#7a8fb8"/>
        <g transform="translate(120 250)" opacity="0.85"><rect x="0" y="40" width="130" height="90" fill="#a8b4cf"/>
          <rect x="-10" y="20" width="36" height="110" fill="#a8b4cf"/><polygon points="-14,20 8,-26 30,20" fill="#c05a5a"/>
          <rect x="104" y="14" width="36" height="116" fill="#a8b4cf"/><polygon points="100,14 122,-34 144,14" fill="#c05a5a"/>
          <path d="M50 130 V92 Q65 76 80 92 V130 Z" fill="#4a5578"/></g>
        <path d="M0 430 Q300 380 640 424 T1200 410 T1600 430 L1600 600 L0 600 Z" fill="#6aa357"/>
        <g transform="translate(740 160)">
          <rect x="40" y="112" width="300" height="168" fill="#a6b2cb"/>
          ${Array.from({ length: 10 }, (_, i) => `<rect x="${40 + i * 31}" y="100" width="20" height="16" fill="#a6b2cb"/>`).join('')}
          ${tower(0, 80, 200, '#c05a5a')}${tower(334, 80, 200, '#c05a5a')}
          <rect x="130" y="30" width="120" height="250" fill="#b4bfd6"/>
          ${Array.from({ length: 5 }, (_, i) => `<rect x="${130 + i * 26}" y="18" width="18" height="16" fill="#b4bfd6"/>`).join('')}
          <polygon points="122,30 190,-50 258,30" fill="#3f5aa8"/>
          <path d="M190 -50 V-92" stroke="#4b3b2a" stroke-width="3"/><path class="flag" d="M190 -92 L226 -80 L190 -68 Z" fill="#f4c542"/>
          <rect x="164" y="64" width="12" height="26" rx="6" fill="#2b3350"/><rect x="204" y="64" width="12" height="26" rx="6" fill="#2b3350"/>
          <path d="M148 280 V214 Q190 168 232 214 V280 Z" fill="#3a2f26"/>
          <g stroke="#6b5844" stroke-width="3"><path d="M148 230 H232 M148 250 H232 M168 200 V280 M190 188 V280 M212 200 V280"/></g>
        </g>
        <path d="M0 480 Q360 430 760 476 T1300 462 T1600 480 L1600 600 L0 600 Z" fill="#4f9144"/>
        <path d="M640 600 Q780 520 905 440 L955 440 Q920 530 820 600 Z" fill="#c9b27f" opacity="0.8"/>
        <g><rect x="64" y="400" width="14" height="70" fill="#5b3b22"/><circle cx="71" cy="384" r="46" fill="#3d7a3a"/>
           <rect x="1480" y="410" width="14" height="70" fill="#5b3b22"/><circle cx="1487" cy="392" r="44" fill="#3d7a3a"/></g>
        <path d="M0 540 Q420 500 880 534 T1600 520 L1600 600 L0 600 Z" fill="#3f7d3a"/>
        <g transform="translate(440 392) scale(0.82)">${horse('#8a5a35', '#4a2d18').replace('<svg viewBox="0 0 220 160" class="horse-svg">', '<g>').replace('</svg>', '</g>')}</g>
        <g transform="translate(560 412) scale(0.7)">${horse('#f1ece2', '#8a8579').replace('<svg viewBox="0 0 220 160" class="horse-svg">', '<g>').replace('</svg>', '</g>')}</g>
      </svg>
      <div class="fly horse-fly" style="--top:auto;--dur:26s;--delay:-8s;--scale:1">${horse('#6e4326', '#3b2314', 'gallop')}</div>
    </div>`;
  }

  // ---------- DRAGON: red sky, fire-breathing dragons ----------
  function dragonSvg() {
    return `<svg class="dragon" viewBox="0 0 640 240">
      <g class="dragon-body">
        <g class="dwing"><path d="M214 100 Q196 40 120 8 Q132 38 118 50 Q150 52 158 76 Q178 70 196 96 Z" fill="#5e0d0f" stroke="#2a0406" stroke-width="3" stroke-linejoin="round"/>
          <path d="M214 100 Q170 60 120 8" stroke="#2a0406" stroke-width="5" fill="none" stroke-linecap="round"/></g>
        <path d="M300 92 C270 80 240 84 215 98 C180 114 140 120 105 140 C80 154 55 168 28 160 L14 148 L8 172 L34 180 C60 186 90 174 118 160 C150 144 185 150 215 142 C245 134 275 128 300 122 Z" fill="#2b0507"/>
        <g fill="#2b0507"><path d="M240 86 L246 70 L254 88 Z M214 98 L218 82 L228 98 Z M186 108 L188 92 L200 108 Z M158 118 L158 103 L172 118 Z M128 128 L126 113 L142 128 Z"/></g>
        <path d="M296 88 C310 76 340 76 362 92 C372 98 372 108 362 112 L338 114 C322 128 308 126 296 120 Z" fill="#2b0507"/>
        <path d="M312 82 L296 58 L328 78 Z" fill="#3b0709"/>
        <path d="M348 116 L372 126 L344 128 Z" fill="#2b0507"/>
        <circle cx="332" cy="94" r="4.2" fill="#ffd43b"/>
        <g fill="#2b0507"><path d="M200 140 L214 160 L226 140 Z M236 134 L250 154 L260 132 Z"/></g>
        <g class="fire"><path d="M368 108 C410 70 470 58 560 78 C524 88 544 98 628 108 C544 118 522 130 562 148 C470 150 410 142 368 118 Z" fill="#e8260c"/>
          <path d="M370 109 C410 82 464 74 530 88 C510 96 524 104 580 108 C524 114 510 124 532 132 C464 138 410 130 370 117 Z" fill="#ff8a1f"/>
          <path d="M372 110 C404 94 442 90 486 98 C474 104 482 108 520 110 C480 114 472 120 484 124 C440 126 404 122 372 115 Z" fill="#ffe27a"/></g>
      </g></svg>`;
  }

  function dragonScene() {
    return `
    <div class="scene scene-dragon">
      <div class="sky"></div>
      <div class="heat"></div>
      ${embers(34, 7)}
      <div class="fly dragon-fly dragon-a" style="--top:9%;--dur:30s;--delay:-6s;--w:46vw">${dragonSvg()}</div>
      <div class="fly dragon-fly dragon-b" style="--top:34%;--dur:42s;--delay:-24s;--w:30vw">${dragonSvg()}</div>
      <svg class="ground" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice">
        <path d="M0 400 L180 300 L340 380 L520 260 L700 370 L880 290 L1060 380 L1240 280 L1420 360 L1600 300 V600 H0 Z" fill="#2a0508"/>
        <g><path d="M560 600 L700 250 Q760 230 820 250 L980 600 Z" fill="#1c0306"/>
          <path d="M696 256 Q760 236 824 256 Q800 270 780 262 Q760 280 740 264 Q716 272 696 256 Z" fill="#ff7a18"/>
          <path d="M752 262 Q748 330 700 440 L740 440 Q760 360 764 262 Z M790 262 Q800 340 850 470 L890 470 Q836 360 800 262 Z" fill="#ff5a14" opacity="0.9"/></g>
        <path d="M0 470 Q300 410 640 460 T1200 450 T1600 470 L1600 600 L0 600 Z" fill="#180204"/>
        <path d="M120 600 Q220 540 360 570 Q520 600 640 560" stroke="#ff7a18" stroke-width="16" fill="none" stroke-linecap="round" class="lava"/>
        <path d="M1000 600 Q1120 530 1280 560 Q1440 590 1600 540" stroke="#ff7a18" stroke-width="18" fill="none" stroke-linecap="round" class="lava"/>
        <path d="M0 540 Q400 500 860 534 T1600 520 L1600 600 L0 600 Z" fill="#0f0103"/>
        <g fill="#ffb347" class="lava-dots"><circle cx="300" cy="580" r="5"/><circle cx="470" cy="574" r="4"/><circle cx="1160" cy="566" r="5"/><circle cx="1360" cy="582" r="4"/></g>
      </svg>
    </div>`;
  }

  // ---------- ASTRONAUT: outer space ----------
  function astronautScene() {
    const crater = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#7a8097"/><ellipse cx="${x}" cy="${y - ry * 0.18}" rx="${rx * 0.9}" ry="${ry * 0.8}" fill="#868ca3"/>`;
    return `
    <div class="scene scene-space">
      <div class="sky"></div>
      <div class="nebula nebula-a"></div><div class="nebula nebula-b"></div>
      ${stars(110, 23, 80)}
      <div class="shooting-star" style="--top:12%;--delay:2s"></div><div class="shooting-star" style="--top:28%;--delay:9s"></div>
      <svg class="planet ringed" viewBox="-90 -60 180 120"><defs><clipPath id="pclip"><circle r="40"/></clipPath></defs>
        <path d="M-82 0 A82 20 0 0 1 82 0" stroke="#ffd6a5" stroke-width="7" fill="none" opacity="0.9"/>
        <circle r="40" fill="#f4a261"/>
        <g clip-path="url(#pclip)"><rect x="-40" y="-22" width="80" height="9" fill="#e76f51"/><rect x="-40" y="-4" width="80" height="12" fill="#e9c46a"/><rect x="-40" y="16" width="80" height="9" fill="#e76f51"/><circle cx="-14" cy="-16" r="22" fill="#fff" opacity="0.12"/></g>
        <path d="M-82 0 A82 20 0 0 0 82 0" stroke="#ffd6a5" stroke-width="7" fill="none"/></svg>
      <svg class="planet blue" viewBox="-30 -30 60 60"><circle r="26" fill="#4cc9f0"/><circle cx="-8" cy="-8" r="6" fill="#3aa8d1"/><circle cx="10" cy="8" r="9" fill="#3aa8d1"/><circle cx="-12" cy="12" r="3.5" fill="#3aa8d1"/></svg>
      <div class="fly rocket-fly" style="--top:30%;--dur:48s;--delay:-14s;--scale:1">
        <svg class="rocket" viewBox="0 0 90 40"><path d="M10 14 L0 6 L0 34 L10 26 Z" fill="#e5484d"/><ellipse cx="42" cy="20" rx="34" ry="13" fill="#f3f5f9"/>
          <path d="M70 8 Q90 20 70 32 Q80 20 70 8 Z" fill="#e5484d"/><circle cx="48" cy="20" r="6" fill="#4cc9f0" stroke="#b9c0ce" stroke-width="2"/>
          <path d="M30 8 L22 -2 L40 7 Z M30 32 L22 42 L40 33 Z" fill="#e5484d"/>
          <path class="rocket-flame" d="M10 14 Q-14 20 10 26 Z" fill="#ff8a1f"/></svg></div>
      <svg class="ground" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice">
        <g transform="translate(1180 330)"><circle r="96" fill="#2f6fdb"/><circle r="96" fill="none" stroke="#7fb3ff" stroke-width="5" opacity="0.5"/>
          <path d="M-60 -40 Q-30 -70 0 -52 Q8 -30 -22 -18 Q-50 -10 -60 -40 Z M20 10 Q56 -6 70 28 Q50 60 24 44 Z" fill="#4caf6a"/>
          <path d="M-70 20 Q-30 6 -20 40 Q-50 60 -70 20 Z" fill="#fff" opacity="0.55"/></g>
        <path d="M0 400 Q300 360 640 396 T1200 384 T1600 400 L1600 600 L0 600 Z" fill="#a1a7bf"/>
        ${crater(260, 450, 80, 16)}${crater(720, 428, 56, 11)}${crater(1010, 462, 96, 18)}${crater(1420, 436, 60, 12)}
        <path d="M0 500 Q420 462 900 494 T1600 482 L1600 600 L0 600 Z" fill="#8f95ad"/>
        ${crater(520, 540, 104, 20)}${crater(1240, 556, 84, 16)}${crater(90, 560, 60, 12)}
        <g fill="#6f7590"><ellipse cx="860" cy="520" rx="22" ry="10"/><ellipse cx="884" cy="526" rx="12" ry="6"/><ellipse cx="380" cy="504" rx="16" ry="8"/></g>
        <g transform="translate(760 396)"><rect x="0" y="-70" width="3.5" height="70" fill="#dfe3ee"/><path class="flag" d="M3.5 -70 H46 V-44 H3.5 Z" fill="#e5484d"/><rect x="18" y="-70" width="6" height="26" fill="#fff" opacity="0.8"/></g>
      </svg>
    </div>`;
  }

  const BUILDERS = {
    ghost: ghostScene,
    cowboy: cowboyScene,
    knight: knightScene,
    dragon: dragonScene,
    astronaut: astronautScene
  };

  root.Scenes = {
    html(id) { return BUILDERS[id] ? BUILDERS[id]() : ''; }
  };

})(window);
