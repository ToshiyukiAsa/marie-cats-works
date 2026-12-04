/* Scene and item artwork (original SVG, drawn in code). */
(function () {
  'use strict';

  function cat(x, y, s, look) {
    const eye = look === 'happy'
      ? '<path d="M-13 -77 q4 -5 8 0 M5 -77 q4 -5 8 0" stroke="#3b2f2f" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
      : '<ellipse cx="-9" cy="-76" rx="3.6" ry="5.2" fill="#3a7d5c"/><ellipse cx="9" cy="-76" rx="3.6" ry="5.2" fill="#3a7d5c"/><circle cx="-8" cy="-78" r="1.2" fill="#fff"/><circle cx="10" cy="-78" r="1.2" fill="#fff"/>';
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="2" rx="38" ry="6" fill="#000" opacity=".18"/>
      <path d="M26 -6 Q62 -8 54 -44" stroke="#f4efe6" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M50 -38 Q57 -46 54 -44" stroke="#e8a25c" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M-30 0 Q-40 -42 -16 -60 L16 -60 Q40 -42 30 0 Z" fill="#f4efe6"/>
      <ellipse cx="-12" cy="-30" rx="12" ry="16" fill="#e8a25c"/>
      <path d="M-16 0 v-14 M16 0 v-14" stroke="#e2dbcf" stroke-width="3"/>
      <path d="M-20 -86 L-23 -110 L-5 -95Z M20 -86 L23 -110 L5 -95Z" fill="#f4efe6"/>
      <path d="M-17 -91 L-19 -104 L-9 -95Z" fill="#e9a07a"/><path d="M17 -91 L19 -104 L9 -95Z" fill="#e9a07a"/>
      <circle cx="0" cy="-74" r="24" fill="#f4efe6"/>
      <path d="M3 -97 Q23 -94 23 -74 Q12 -80 3 -86Z" fill="#e8a25c"/>
      ${eye}
      <path d="M-3 -67 L3 -67 L0 -63.5Z" fill="#e58f8f"/>
      <path d="M0 -63.5 q-4 4 -8 2 M0 -63.5 q4 4 8 2" stroke="#8b6b6b" stroke-width="1.4" fill="none"/>
      <path d="M-12 -66 l-16 -3 M-12 -63 l-16 2 M12 -66 l16 -3 M12 -63 l16 2" stroke="#cfc6b8" stroke-width="1.2"/>
      <path d="M-15 -53 Q0 -47 15 -53" stroke="#c0392b" stroke-width="4" fill="none"/>
      <circle cx="0" cy="-49" r="4" fill="#e3b341"/>
    </g>`;
  }

  function clockFace(cx, cy, r, h, m) {
    const ha = ((h % 12) + m / 60) * 30 * Math.PI / 180;
    const ma = m * 6 * Math.PI / 180;
    let ticks = '';
    for (let i = 0; i < 12; i++) {
      const a = i * 30 * Math.PI / 180;
      const r1 = r * (i % 3 === 0 ? 0.74 : 0.82), r2 = r * 0.9;
      ticks += `<line x1="${cx + r1 * Math.sin(a)}" y1="${cy - r1 * Math.cos(a)}" x2="${cx + r2 * Math.sin(a)}" y2="${cy - r2 * Math.cos(a)}" stroke="#3b2f2f" stroke-width="${i % 3 === 0 ? r * 0.06 : r * 0.03}" stroke-linecap="round"/>`;
    }
    return `<circle cx="${cx}" cy="${cy}" r="${r * 1.08}" fill="#8a5a2b"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#f7f1e1"/>${ticks}
      <line x1="${cx}" y1="${cy}" x2="${cx + r * 0.5 * Math.sin(ha)}" y2="${cy - r * 0.5 * Math.cos(ha)}" stroke="#2b2222" stroke-width="${r * 0.08}" stroke-linecap="round"/>
      <line x1="${cx}" y1="${cy}" x2="${cx + r * 0.78 * Math.sin(ma)}" y2="${cy - r * 0.78 * Math.cos(ma)}" stroke="#2b2222" stroke-width="${r * 0.05}" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.06}" fill="#b0402f"/>`;
  }

  function sym(name, cx, cy, r, color) {
    const c = color || '#2f3b52';
    switch (name) {
      case 'paw':
        return `<g fill="${c}"><ellipse cx="${cx}" cy="${cy + r * 0.25}" rx="${r * 0.42}" ry="${r * 0.36}"/>
          <circle cx="${cx - r * 0.5}" cy="${cy - r * 0.2}" r="${r * 0.17}"/><circle cx="${cx - r * 0.18}" cy="${cy - r * 0.48}" r="${r * 0.17}"/>
          <circle cx="${cx + r * 0.18}" cy="${cy - r * 0.48}" r="${r * 0.17}"/><circle cx="${cx + r * 0.5}" cy="${cy - r * 0.2}" r="${r * 0.17}"/></g>`;
      case 'moon':
        return `<path d="M${cx + r * 0.25} ${cy - r * 0.7} A${r * 0.72} ${r * 0.72} 0 1 0 ${cx + r * 0.25} ${cy + r * 0.7} A${r * 0.55} ${r * 0.55} 0 1 1 ${cx + r * 0.25} ${cy - r * 0.7}Z" fill="${c}"/>`;
      case 'fish':
        return `<g fill="${c}"><ellipse cx="${cx - r * 0.12}" cy="${cy}" rx="${r * 0.52}" ry="${r * 0.32}"/>
          <path d="M${cx + r * 0.3} ${cy} L${cx + r * 0.72} ${cy - r * 0.32} L${cx + r * 0.72} ${cy + r * 0.32}Z"/></g>
          <circle cx="${cx - r * 0.38}" cy="${cy - r * 0.06}" r="${r * 0.06}" fill="#fff"/>`;
      case 'star': {
        let p = '';
        for (let i = 0; i < 10; i++) {
          const a = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? r * 0.3 : r * 0.7;
          p += `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)} `;
        }
        return `<polygon points="${p}" fill="${c}"/>`;
      }
    }
    return '';
  }

  /* ---------- Rooms ---------- */
  function study(f) {
    const books = [
      ['#7b5a3c', 18], ['#5c6b73', 14], ['#3f8a5a', 22], ['#6f4e37', 12], ['#c0473c', 22], ['#8d8d7a', 16],
      ['#e0b33c', 22], ['#5b4636', 12], ['#3d6fb6', 22], ['#7b5a3c', 16]
    ];
    let bx = 58, shelfBooks = '';
    books.forEach(([c, w]) => { shelfBooks += `<rect x="${bx}" y="${212 + (w < 16 ? 10 : 0)}" width="${w}" height="${78 - (w < 16 ? 10 : 0)}" fill="${c}" rx="2"/>`; bx += w + 3; });
    let row1 = '', row3 = '';
    for (let i = 0; i < 9; i++) { row1 += `<rect x="${60 + i * 23}" y="${126 + (i % 3) * 6}" width="19" height="${64 - (i % 3) * 6}" fill="${['#6f4e37', '#8d6e52', '#5c4a3d'][i % 3]}" rx="2"/>`; }
    for (let i = 0; i < 8; i++) { row3 += `<rect x="${62 + i * 26}" y="${318 + (i % 2) * 8}" width="22" height="${72 - (i % 2) * 8}" fill="${['#4f5d63', '#7a6a58'][i % 2]}" rx="2"/>`; }
    const drawer = f.drawerOpen
      ? '<rect x="420" y="402" width="140" height="44" fill="#3a2516"/><rect x="410" y="436" width="160" height="26" fill="#a06a3f"/>' + (!f.gotSmallKey ? '<circle cx="490" cy="430" r="6" fill="#e3b341"/>' : '')
      : '<rect x="420" y="402" width="140" height="44" rx="4" fill="#a06a3f" stroke="#6e4426" stroke-width="3"/><rect x="530" y="414" width="20" height="20" rx="3" fill="#2f3b52"/><circle cx="480" cy="424" r="5" fill="#e3b341"/>';
    const cabinet = f.cabinetOpen
      ? `<rect x="930" y="392" width="110" height="140" fill="#2a1a10"/><rect x="930" y="392" width="110" height="140" fill="none" stroke="#6e4426" stroke-width="6"/>${!f.gotToy ? '<line x1="960" y1="500" x2="1010" y2="470" stroke="#d9c27a" stroke-width="5"/><circle cx="1012" cy="468" r="10" fill="#e86fa0"/><rect x="950" y="510" width="34" height="14" rx="3" fill="#3f8a5a"/>' : ''}<path d="M930 392 L896 404 L896 544 L930 532Z" fill="#8f5d35"/>`
      : '<rect x="930" y="392" width="110" height="140" rx="6" fill="#8f5d35" stroke="#6e4426" stroke-width="5"/><rect x="944" y="406" width="82" height="112" rx="4" fill="none" stroke="#6e4426" stroke-width="3"/><circle cx="1012" cy="462" r="6" fill="#e3b341"/><rect x="1008" y="470" width="8" height="12" fill="#2b2222"/>';
    const door = f.kitchenOpen
      ? '<rect x="1090" y="150" width="150" height="390" fill="#1d1712"/><path d="M1090 150 L1060 170 L1060 556 L1090 540Z" fill="#7a4a2a"/><rect x="1100" y="380" width="130" height="160" fill="#3b3f2e" opacity=".55"/>'
      : '<rect x="1090" y="150" width="150" height="390" rx="4" fill="#7a4a2a" stroke="#5a341c" stroke-width="5"/><rect x="1110" y="175" width="110" height="140" fill="none" stroke="#5a341c" stroke-width="3"/><rect x="1110" y="335" width="110" height="180" fill="none" stroke="#5a341c" stroke-width="3"/><circle cx="1110" cy="350" r="8" fill="#e3b341"/><rect x="1106" y="362" width="8" height="14" fill="#2b2222"/>';
    return `
    <defs><radialGradient id="lamp" cx="40%" cy="45%" r="60%"><stop offset="0" stop-color="#ffd98a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    <pattern id="wp" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#4a4060"/><path d="M20 6 l4 8 l-4 8 l-4 -8z" fill="#544a6c"/></pattern></defs>
    <rect width="1280" height="540" fill="url(#wp)"/>
    <rect y="520" width="1280" height="200" fill="#6b4a35"/>
    ${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${540 + i * 22}" x2="1280" y2="${540 + i * 22}" stroke="#5b3e2c" stroke-width="2"/>`).join('')}
    <rect y="510" width="1280" height="14" fill="#3b2b20"/>
    <rect width="1280" height="720" fill="url(#lamp)"/>
    <g class="hs" data-hs="window"><rect x="720" y="96" width="180" height="190" rx="6" fill="#1b2340" stroke="#d8cfc0" stroke-width="8"/>
      <circle cx="850" cy="150" r="22" fill="#f3e7b5"/><circle cx="860" cy="144" r="20" fill="#1b2340"/>
      <circle cx="760" cy="130" r="2" fill="#fff"/><circle cx="790" cy="200" r="1.6" fill="#fff"/><circle cx="870" cy="240" r="2" fill="#fff"/>
      <line x1="810" y1="96" x2="810" y2="286" stroke="#d8cfc0" stroke-width="6"/><line x1="720" y1="190" x2="900" y2="190" stroke="#d8cfc0" stroke-width="6"/>
      <path d="M708 90 Q740 200 712 300 L700 300 L700 90Z M912 90 Q880 200 908 300 L920 300 L920 90Z" fill="#8c3b3b"/></g>
    <g class="hs" data-hs="shelf"><rect x="40" y="100" width="240" height="430" fill="#5a3a22"/><rect x="50" y="110" width="220" height="410" fill="#3a2516"/>
      ${row1}${shelfBooks}${row3}
      <rect x="50" y="190" width="220" height="10" fill="#6e4426"/><rect x="50" y="290" width="220" height="10" fill="#6e4426"/><rect x="50" y="390" width="220" height="10" fill="#6e4426"/>
      <rect x="70" y="420" width="70" height="90" rx="6" fill="#9b8a6e"/><circle cx="210" cy="470" r="34" fill="#6d7f67"/></g>
    <g class="hs" data-hs="clock"><g transform="rotate(22 480 226)"><rect x="477" y="226" width="6" height="46" fill="#8a5a2b"/><circle cx="480" cy="276" r="12" fill="#e3b341"/></g>${clockFace(480, 170, 52, 10, 25)}</g>
    <g class="hs" data-hs="desk"><rect x="330" y="372" width="320" height="30" rx="4" fill="#8f5d35"/><rect x="340" y="400" width="20" height="132" fill="#6e4426"/><rect x="620" y="400" width="20" height="132" fill="#6e4426"/>
      <path d="M590 372 L600 300 L640 300 L650 372Z" fill="#c9a96e"/><path d="M582 300 L658 300 L636 262 L604 262Z" fill="#e8c77a"/></g>
    <g class="hs" data-hs="drawer">${drawer}</g>
    <g class="hs" data-hs="note"><rect x="372" y="352" width="64" height="24" fill="#f4ecd8" transform="rotate(-6 404 364)"/><path d="M380 360 h44 M380 368 h34" stroke="#9b8b6e" stroke-width="2" transform="rotate(-6 404 364)"/></g>
    ${!f.gotFlash ? `<g class="hs" data-hs="flashlight"><rect x="470" y="352" width="70" height="18" rx="5" fill="#4a5a6a"/><path d="M540 348 L560 344 L560 378 L540 374Z" fill="#8fa3b5"/><rect x="490" y="356" width="10" height="10" rx="2" fill="#c0473c"/></g>` : ''}
    <g class="hs" data-hs="armchair">
      <rect x="690" y="500" width="200" height="40" fill="#120c08" opacity=".85"/>
      <path d="M690 400 Q690 340 740 340 L840 340 Q890 340 890 400 L890 500 L690 500Z" fill="#7d3c46"/>
      <rect x="676" y="410" width="40" height="100" rx="16" fill="#6a2f39"/><rect x="864" y="410" width="40" height="100" rx="16" fill="#6a2f39"/>
      <rect x="710" y="440" width="160" height="50" rx="10" fill="#8e4955"/>
      <rect x="700" y="500" width="12" height="36" fill="#3b2516"/><rect x="868" y="500" width="12" height="36" fill="#3b2516"/></g>
    <g class="hs" data-hs="cabinet">${cabinet}</g>
    <g class="hs" data-hs="doorK">${door}</g>`;
  }

  function kitchen(f) {
    let tiles = '';
    for (let y = 0; y < 9; y++) for (let x = 0; x < 32; x++) if ((x + y) % 2 === 0) tiles += `<rect x="${x * 40}" y="${540 + y * 22}" width="40" height="22" fill="#d8d2c4"/>`;
    const cupboard = f.cupboardOpen
      ? `<rect x="370" y="110" width="270" height="150" fill="#2c2a24"/><path d="M370 110 L340 124 L340 270 L370 260Z" fill="#c7b38a"/><path d="M640 110 L670 124 L670 270 L640 260Z" fill="#c7b38a"/>
         <rect x="390" y="160" width="40" height="60" rx="6" fill="#d9e2ea" opacity=".8"/><rect x="560" y="150" width="50" height="70" rx="4" fill="#b85c38"/>
         ${!f.gotMagnet ? sym('fish', 500, 214, 40, '#d0453a') : ''}`
      : `<rect x="370" y="110" width="270" height="150" rx="6" fill="#e7d6b0" stroke="#b49a6a" stroke-width="5"/><line x1="505" y1="110" x2="505" y2="260" stroke="#b49a6a" stroke-width="4"/>
         <rect x="465" y="160" width="80" height="44" rx="6" fill="#2f3b52"/>${['paw', 'moon', 'fish', 'star'].map((s, i) => sym(s, 478 + i * 18, 182, 14, '#e3b341')).join('')}`;
    const vent = false
      ? '<rect x="770" y="120" width="120" height="80" fill="#1a1a1a"/><rect x="800" y="140" width="50" height="34" fill="#f4ecd8" transform="rotate(4 825 157)"/><path d="M890 200 L930 230 L930 150 L890 120Z" fill="#b8bec4"/>'
      : `<rect x="770" y="120" width="120" height="80" rx="4" fill="#b8bec4" stroke="#8a9198" stroke-width="3"/>${[0, 1, 2, 3, 4].map(i => `<rect x="784" y="${132 + i * 12}" width="92" height="5" rx="2" fill="#6b7279"/>`).join('')}
         <circle cx="778" cy="128" r="3" fill="#6b7279"/><circle cx="882" cy="128" r="3" fill="#6b7279"/><circle cx="778" cy="192" r="3" fill="#6b7279"/><circle cx="882" cy="192" r="3" fill="#6b7279"/>`;
    return `
    <rect width="1280" height="540" fill="#6d8a7a"/>
    ${Array.from({ length: 14 }, (_, i) => `<line x1="0" y1="${i * 40}" x2="1280" y2="${i * 40}" stroke="#7d9a8a" stroke-width="2"/>`).join('')}
    <rect y="540" width="1280" height="180" fill="#b9b1a0"/>${tiles}
    <rect y="530" width="1280" height="12" fill="#4b5a52"/>
    <g class="hs" data-hs="fridge"><rect x="80" y="130" width="200" height="410" rx="14" fill="#e9edf0" stroke="#b8c0c6" stroke-width="4"/><line x1="80" y1="290" x2="280" y2="290" stroke="#b8c0c6" stroke-width="4"/>
      <rect x="250" y="170" width="10" height="80" rx="5" fill="#9aa3aa"/><rect x="250" y="320" width="10" height="110" rx="5" fill="#9aa3aa"/>
      <rect x="110" y="330" width="90" height="70" fill="#fff" transform="rotate(-4 155 365)"/><path d="M122 350 h60 M122 362 h50 M122 374 h56" stroke="#999" stroke-width="2" transform="rotate(-4 155 365)"/></g>
    ${!f.marieDown ? `<g class="hs" data-hs="marie">${cat(180, 130, 0.9)}</g>` : ''}
    <g class="hs" data-hs="stove"><rect x="330" y="360" width="350" height="180" fill="#d6c7a8"/><rect x="320" y="350" width="370" height="18" rx="4" fill="#8f7a5a"/>
      <rect x="360" y="390" width="140" height="110" rx="6" fill="#3b3b3b"/><rect x="372" y="402" width="116" height="70" rx="4" fill="#5a4a3a"/>
      <circle cx="560" cy="420" r="12" fill="#3b3b3b"/><circle cx="610" cy="420" r="12" fill="#3b3b3b"/>
      <path d="M560 330 q-8 -20 0 -34 M600 330 q-8 -20 0 -34" stroke="#fff" stroke-width="3" fill="none" opacity=".4"/>
      <rect x="540" y="320" width="90" height="34" rx="8" fill="#b4483c"/></g>
    <g class="hs" data-hs="cupboard">${cupboard}</g>
    <g class="hs" data-hs="vent">${vent}</g>
    <g class="hs" data-hs="kclock">${clockFace(975, 105, 30, 10, 14)}<line x1="975" y1="112" x2="975" y2="80" stroke="#c0473c" stroke-width="1.6"><animateTransform attributeName="transform" type="rotate" from="0 975 105" to="360 975 105" dur="60s" repeatCount="indefinite"/></line></g>
    <g class="hs" data-hs="table"><rect x="740" y="400" width="280" height="22" rx="6" fill="#a8743f"/><rect x="760" y="420" width="16" height="116" fill="#7c5430"/><rect x="984" y="420" width="16" height="116" fill="#7c5430"/>
      <ellipse cx="820" cy="396" rx="44" ry="10" fill="#f4f4f4"/>${sym('fish', 820, 390, 34, '#8fa3b5')}<rect x="910" y="352" width="40" height="46" rx="6" fill="#4a8fb1" opacity=".8"/></g>
    <g class="hs" data-hs="toHall"><rect x="1080" y="150" width="160" height="390" fill="#2b2a33"/><rect x="1070" y="140" width="180" height="14" fill="#4b5a52"/><rect x="1070" y="150" width="12" height="390" fill="#4b5a52"/><rect x="1238" y="150" width="12" height="390" fill="#4b5a52"/>
      <path d="M1110 520 L1210 520 L1190 470 L1130 470Z" fill="#3a3843"/></g>`;
  }

  function hall(f) {
    return `
    <rect width="1280" height="540" fill="#7a6a58"/>
    <rect y="300" width="1280" height="240" fill="#6a5a48"/><rect y="294" width="1280" height="10" fill="#4e4032"/>
    <rect y="540" width="1280" height="180" fill="#5b4334"/>
    <path d="M330 580 L950 580 L1010 700 L270 700Z" fill="#8c3b3b"/><path d="M350 592 L930 592 L978 688 L302 688Z" fill="none" stroke="#e3b341" stroke-width="3"/>
    <rect y="530" width="1280" height="12" fill="#3b2b20"/>
    <g class="hs" data-hs="coat"><rect x="170" y="120" width="12" height="410" fill="#5a341c"/><rect x="130" y="520" width="92" height="12" rx="4" fill="#5a341c"/>
      <path d="M150 140 L202 140" stroke="#5a341c" stroke-width="8" stroke-linecap="round"/>
      <path d="M150 150 Q120 260 130 380 L190 380 Q196 260 176 150Z" fill="#3d5a6b"/><path d="M182 148 Q230 220 220 300 L186 300Z" fill="#b8863b"/></g>
    <g class="hs" data-hs="hclock"><rect x="398" y="112" width="64" height="178" rx="10" fill="#6e4426" stroke="#4b2e1a" stroke-width="3"/><rect x="408" y="186" width="44" height="94" rx="4" fill="#2b1b10"/>
      <g><line x1="430" y1="186" x2="430" y2="256" stroke="#c9a96e" stroke-width="3"/><circle cx="430" cy="260" r="9" fill="#e3b341"/><animateTransform attributeName="transform" type="rotate" values="-12 430 186;12 430 186;-12 430 186" dur="2s" repeatCount="indefinite"/></g>
      ${clockFace(430, 150, 24, 10, 16)}</g>
    <g class="hs" data-hs="umbrella"><rect x="300" y="420" width="80" height="116" rx="8" fill="#4a6b5a"/><ellipse cx="340" cy="420" rx="40" ry="10" fill="#2a3b32"/>
      <line x1="320" y1="420" x2="306" y2="300" stroke="#2b2222" stroke-width="5"/><path d="M306 300 q-14 -4 -12 12" stroke="#2b2222" stroke-width="5" fill="none"/>
      <path d="M350 420 L370 330 L392 340 Z" fill="#c0473c"/><line x1="370" y1="330" x2="374" y2="314" stroke="#2b2222" stroke-width="4"/></g>
    <g class="hs" data-hs="door"><rect x="510" y="100" width="260" height="440" rx="6" fill="#4b2e1a" stroke="#2f1c10" stroke-width="6"/>
      <rect x="540" y="130" width="200" height="150" rx="4" fill="none" stroke="#2f1c10" stroke-width="4"/><rect x="540" y="300" width="200" height="200" rx="4" fill="none" stroke="#2f1c10" stroke-width="4"/>
      <defs><linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9dcef"/><stop offset="1" stop-color="#5d7690"/></linearGradient></defs>
      <rect x="580" y="150" width="120" height="100" rx="3" fill="url(#glass)" opacity=".75"/><path d="M640 150 v100 M580 200 h120" stroke="#2f1c10" stroke-width="5"/><circle cx="672" cy="172" r="9" fill="#f3e7b5" opacity=".7"/>
      <circle cx="736" cy="330" r="12" fill="#e3b341"/><rect x="730" y="350" width="12" height="22" rx="3" fill="${f.doorKey ? '#e3b341' : '#1a1a1a'}"/></g>
    <g class="hs" data-hs="keypad"><rect x="800" y="290" width="70" height="100" rx="8" fill="#2f3b52"/><rect x="810" y="300" width="50" height="16" rx="3" fill="${f.codeOk ? '#3f8a5a' : '#9ad1b8'}"/>
      ${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${812 + c * 16}" y="${324 + r * 20}" width="12" height="14" rx="2" fill="#c8d0dc"/>`).join('')).join('')}</g>
    <g class="hs" data-hs="photo"><rect x="930" y="150" width="160" height="120" rx="4" fill="#c9a96e"/><rect x="942" y="162" width="136" height="96" fill="#e9dfc9"/>
      <circle cx="975" cy="205" r="16" fill="#d9b48f"/><rect x="958" y="222" width="34" height="36" rx="8" fill="#5b6b7b"/><rect x="994" y="238" width="38" height="18" rx="3" fill="#f2c4cf"/>${['#3d6fb6', '#c0473c', '#3d6fb6', '#e0b33c', '#3d6fb6', '#c0473c', '#3d6fb6', '#3d6fb6'].map((c, i) => `<rect x="${996 + i * 4.4}" y="231" width="2.2" height="7" fill="${c}"/>`).join('')}${cat(1056, 258, 0.38)}</g>
    <g class="hs" data-hs="shoes">${f.shoesOpen
      ? '<rect x="920" y="420" width="260" height="116" rx="6" fill="#2a1a10"/><path d="M920 420 L890 432 L890 548 L920 536Z M1180 420 L1210 432 L1210 548 L1180 536Z" fill="#8f5d35"/><rect x="960" y="500" width="50" height="28" rx="6" fill="#4a3a2e"/><rect x="1080" y="500" width="54" height="28" rx="6" fill="#6b2f2f"/>'
      : '<rect x="920" y="420" width="260" height="116" rx="6" fill="#8f5d35"/><line x1="1050" y1="424" x2="1050" y2="532" stroke="#6e4426" stroke-width="3"/><rect x="1010" y="448" width="80" height="30" rx="6" fill="#4b2e1a"/><circle cx="1026" cy="463" r="9" fill="#c0473c"/><path d="M1018 460 h16 M1018 466 h16" stroke="#f4ecd8" stroke-width="2"/><circle cx="1050" cy="463" r="9" fill="#3d6fb6"/><circle cx="1074" cy="463" r="9" fill="#e0b33c"/><circle cx="1070" cy="460" r="1.6" fill="#6b4a10"/><circle cx="1078" cy="460" r="1.6" fill="#6b4a10"/><circle cx="1070" cy="467" r="1.6" fill="#6b4a10"/><circle cx="1078" cy="467" r="1.6" fill="#6b4a10"/>'}
      <rect x="960" y="380" width="50" height="40" rx="6" fill="#6d7f67"/><path d="M985 380 q-20 -40 0 -60 q20 20 0 60" fill="#5c8a5c"/></g>`;
  }

  /* ---------- Close-up views ---------- */
  function booksView() {
    const order = [['#7b5a3c', ''], ['#3f8a5a', '6'], ['#6f4e37', ''], ['#c0473c', '3'], ['#8d8d7a', ''], ['#e0b33c', '1'], ['#5b4636', ''], ['#3d6fb6', '8'], ['#7b5a3c', '']];
    let x = 70, out = '';
    order.forEach(([c, n]) => {
      const w = n ? 70 : 44;
      out += `<rect x="${x}" y="${n ? 70 : 110}" width="${w}" height="${n ? 330 : 290}" rx="4" fill="${c}"/>`;
      out += `<rect x="${x + 6}" y="${n ? 100 : 140}" width="${w - 12}" height="6" fill="#000" opacity=".2"/>`;
      if (n) out += `<circle cx="${x + w / 2}" cy="250" r="24" fill="#f4ecd8"/><text x="${x + w / 2}" y="262" text-anchor="middle" font-size="34" font-weight="700" fill="#2b2222">${n}</text>`;
      x += w + 8;
    });
    return `<svg viewBox="0 0 800 460"><rect width="800" height="460" fill="#3a2516"/><rect y="400" width="800" height="60" fill="#6e4426"/>${out}</svg>`;
  }

  function noteView(lines) {
    const colors = ['#c0473c', '#3d6fb6', '#e0b33c', '#3f8a5a'];
    return `<svg viewBox="0 0 800 460"><rect width="800" height="460" fill="#5a3a22"/>
      <rect x="150" y="40" width="500" height="380" fill="#f4ecd8" transform="rotate(-2 400 230)"/>
      <g transform="rotate(-2 400 230)">${colors.map((c, i) => `<rect x="${200 + i * 110}" y="170" width="70" height="90" rx="6" fill="${c}"/>${i < 3 ? `<path d="M${276 + i * 110} 215 l24 0 m-10 -10 l10 10 l-10 10" stroke="#2b2222" stroke-width="4" fill="none"/>` : ''}`).join('')}
      <text x="400" y="110" text-anchor="middle" font-size="30" fill="#3b2f2f">${lines[0]}</text>
      <text x="400" y="330" text-anchor="middle" font-size="24" fill="#5b4f4f">${lines[1]}</text></g></svg>`;
  }

  function clockView() {
    return `<svg viewBox="0 0 800 460"><rect width="800" height="460" fill="#4a4060"/>${clockFace(400, 230, 190, 10, 25)}</svg>`;
  }

  function medalView() {
    return `<svg viewBox="0 0 800 460"><rect width="800" height="460" fill="#6d8a7a"/>
      <path d="M330 20 L400 120 L470 20" stroke="#c0392b" stroke-width="26" fill="none"/>
      <circle cx="400" cy="250" r="170" fill="#e3b341"/><circle cx="400" cy="250" r="150" fill="#f0c95a" stroke="#b8862a" stroke-width="5"/>
      ${[['fish', 340, 196, -14], ['star', 462, 190, 10], ['paw', 336, 314, 8], ['moon', 470, 310, -18]].map(([n, x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">${sym(n, x, y, 50, '#5a3e10')}</g>`).join('')}</svg>`;
  }

  function paperView(lines, bg) {
    return `<svg viewBox="0 0 800 460"><rect width="800" height="460" fill="${bg || '#3b3f46'}"/>
      <rect x="120" y="50" width="560" height="360" fill="#f4ecd8" transform="rotate(1.5 400 230)"/>
      ${lines.map((l, i) => { const gap = lines.length > 3 ? 58 : 64, y0 = 236 - (lines.length - 1) * gap / 2; return `<text x="400" y="${y0 + i * gap}" text-anchor="middle" font-size="${lines.length > 3 && i === 0 ? 32 : lines.length > 3 ? 26 : 30}" font-weight="${lines.length > 3 && i === 0 ? 700 : 400}" fill="#3b2f2f" transform="rotate(1.5 400 230)">${l}</text>`; }).join('')}</svg>`;
  }

  function photoView(caption) {
    // Candles: red = horizontal stripes, blue = plain, yellow = dots (readable without color).
    const candles = ['b', 'r', 'b', 'y', 'b', 'r', 'b', 'b'];
    const fillOf = { r: 'url(#cR)', b: '#3d6fb6', y: 'url(#cY)' };
    const cs = candles.map((c, i) => { const x = 315 + i * 22; return `<rect x="${x}" y="230" width="12" height="40" rx="3" fill="${fillOf[c]}" stroke="#3b2f2f" stroke-width="1"/><path d="M${x + 6} 214 q-7 9 0 15 q7 -6 0 -15z" fill="#ffcc4d"/>`; }).join('');
    return `<svg viewBox="0 0 800 460"><rect width="800" height="460" fill="#7a6a58"/><rect x="180" y="40" width="440" height="340" fill="#c9a96e"/>
      <rect x="205" y="65" width="390" height="290" fill="#e9dfc9"/><path d="M215 75 h60 v40 h-60z M525 80 l10 18 l10 -18z" fill="#e3c9a0"/>
      <g transform="translate(-40 0)"><circle cx="290" cy="150" r="40" fill="#d9b48f"/><path d="M250 146 q40 -50 80 0 q-40 -22 -80 0z" fill="#8a8a8a"/><circle cx="277" cy="150" r="4" fill="#2b2222"/><circle cx="303" cy="150" r="4" fill="#2b2222"/>
        <path d="M276 168 q14 10 28 0" stroke="#2b2222" stroke-width="3.5" fill="none"/><rect x="242" y="194" width="96" height="140" rx="24" fill="#5b6b7b"/></g>
      <rect x="215" y="318" width="370" height="37" fill="#a8743f"/>
      <defs><pattern id="cR" width="12" height="8" patternUnits="userSpaceOnUse"><rect width="12" height="8" fill="#c0473c"/><rect y="5" width="12" height="3" fill="#f4ecd8"/></pattern>
        <pattern id="cY" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#e0b33c"/><circle cx="4" cy="4" r="1.8" fill="#6b4a10"/></pattern></defs>
      <rect x="300" y="270" width="200" height="52" rx="8" fill="#f2c4cf"/><rect x="300" y="270" width="200" height="14" rx="7" fill="#fff"/>${cs}
      ${cat(540, 318, 0.95, 'happy')}
      <text x="400" y="420" text-anchor="middle" font-size="26" fill="#f4ecd8">${caption}</text></svg>`;
  }

  /* ---------- Item icons ---------- */
  const ICONS = {
    flashlight: '<rect x="8" y="26" width="34" height="14" rx="4" fill="#4a5a6a"/><path d="M42 22 L56 18 L56 48 L42 44Z" fill="#8fa3b5"/><rect x="18" y="29" width="7" height="8" rx="2" fill="#c0473c"/>',
    flashOn: '<path d="M56 18 L64 6 L64 60 L56 48Z" fill="#ffe28a" opacity=".85"/><rect x="6" y="26" width="34" height="14" rx="4" fill="#4a5a6a"/><path d="M40 22 L56 18 L56 48 L40 44Z" fill="#8fa3b5"/><rect x="16" y="29" width="7" height="8" rx="2" fill="#3f8a5a"/>',
    battery: '<rect x="12" y="20" width="38" height="24" rx="4" fill="#2f3b52"/><rect x="50" y="27" width="5" height="10" rx="1" fill="#aab4bd"/><rect x="12" y="20" width="14" height="24" rx="4" fill="#3f8a5a"/><path d="M36 32 h8 M40 28 v8" stroke="#fff" stroke-width="2.5"/>',
    smallKey: '<circle cx="20" cy="32" r="11" fill="none" stroke="#e3b341" stroke-width="6"/><rect x="30" y="29" width="26" height="6" fill="#e3b341"/><rect x="46" y="35" width="5" height="8" fill="#e3b341"/><rect x="38" y="35" width="4" height="6" fill="#e3b341"/>',
    kitchenKey: '<rect x="4" y="18" width="18" height="26" rx="4" fill="#3d6fb6"/><circle cx="13" cy="25" r="3" fill="#fff"/><circle cx="30" cy="32" r="9" fill="none" stroke="#c8d0dc" stroke-width="5"/><rect x="38" y="29" width="22" height="6" fill="#c8d0dc"/><rect x="50" y="35" width="5" height="9" fill="#c8d0dc"/>',
    toy: '<line x1="8" y1="56" x2="44" y2="18" stroke="#d9c27a" stroke-width="5" stroke-linecap="round"/><path d="M44 18 q10 -14 14 -6 q-4 10 -14 6 q4 -14 -6 -12z" fill="#e86fa0"/><circle cx="48" cy="14" r="7" fill="#f29cc1"/>',
    medal: '<path d="M22 4 L32 22 L42 4" stroke="#c0392b" stroke-width="7" fill="none"/><circle cx="32" cy="38" r="18" fill="#e3b341"/><circle cx="32" cy="38" r="13" fill="#f0c95a" stroke="#b8862a" stroke-width="2"/>',
    magnet: '<g transform="translate(0 0)"><ellipse cx="28" cy="32" rx="16" ry="11" fill="#d0453a"/><path d="M40 32 L56 20 L56 44Z" fill="#d0453a"/><circle cx="20" cy="30" r="2.5" fill="#fff"/></g>',
    magnetStick: '<line x1="6" y1="58" x2="40" y2="24" stroke="#d9c27a" stroke-width="5" stroke-linecap="round"/><ellipse cx="46" cy="18" rx="12" ry="8" fill="#d0453a" transform="rotate(-45 46 18)"/><circle cx="16" cy="48" r="6" fill="#f29cc1"/>',
    hallKey: '<circle cx="16" cy="32" r="11" fill="none" stroke="#b8863b" stroke-width="6"/><circle cx="16" cy="32" r="3" fill="#b8863b"/><rect x="26" y="29" width="32" height="6" fill="#b8863b"/><rect x="48" y="35" width="5" height="10" fill="#b8863b"/><rect x="40" y="35" width="4" height="7" fill="#b8863b"/>'
  };
  function icon(id) { return `<svg viewBox="0 0 64 64" aria-hidden="true">${ICONS[id] || ''}</svg>`; }

  /* ---------- UI icons ---------- */
  const UI = {
    hint: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4a9 9 0 0 0-5 16.5V24h10v-3.5A9 9 0 0 0 16 4z" fill="#ffd56a"/><rect x="11" y="25" width="10" height="3" rx="1.5" fill="#c8d0dc"/></svg>',
    soundOn: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12h6l7-6v20l-7-6H5z" fill="#c8d0dc"/><path d="M22 11q4 5 0 10M25 8q7 8 0 16" stroke="#c8d0dc" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
    soundOff: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12h6l7-6v20l-7-6H5z" fill="#c8d0dc"/><path d="M22 12l7 8M29 12l-7 8" stroke="#e07a6a" stroke-width="2.6" stroke-linecap="round"/></svg>',
    home: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 15L16 5l12 10" stroke="#c8d0dc" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M8 14v13h6v-7h4v7h6V14" fill="#c8d0dc"/></svg>',
    left: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M20 6L10 16l10 10" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12 6l10 10-10 10" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  window.ART = { study, kitchen, hall, cat, sym, booksView, noteView, clockView, medalView, paperView, photoView, icon, UI };
})();
