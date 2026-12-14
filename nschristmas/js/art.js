// All artwork is hand-built SVG, no image files needed.
const disc = (c) => `<circle cx="32" cy="32" r="32" fill="${c}"/>`;

export const ICONS = [
  { id: 'santa', label: 'Santa', svg: disc('#2A3B7A') +
    `<circle cx="32" cy="34" r="12" fill="#F6C9A8"/><path d="M20 36 Q22 58 32 58 Q42 58 44 36 Q32 44 20 36Z" fill="#fff"/>
     <path d="M19 30 Q20 8 40 10 Q34 20 45 30Z" fill="#D63A3A"/><rect x="18" y="27" width="28" height="6" rx="3" fill="#fff"/><circle cx="41" cy="10" r="5" fill="#fff"/>
     <circle cx="27.5" cy="34" r="1.6" fill="#222"/><circle cx="36.5" cy="34" r="1.6" fill="#222"/><circle cx="32" cy="38" r="2.4" fill="#E8907A"/>` },
  { id: 'snowman', label: 'Snowman', svg: disc('#1B3A5C') +
    `<circle cx="32" cy="46" r="14" fill="#fff"/><circle cx="32" cy="27" r="10" fill="#fff"/>
     <rect x="24" y="10" width="16" height="9" fill="#222"/><rect x="21" y="18" width="22" height="3" rx="1.5" fill="#222"/>
     <path d="M32 27 L42 29.5 L32 31Z" fill="#F08A24"/><circle cx="28" cy="24" r="1.5" fill="#222"/><circle cx="36" cy="24" r="1.5" fill="#222"/>
     <rect x="23" y="35" width="18" height="4.5" rx="2" fill="#D63A3A"/><circle cx="32" cy="46" r="1.6" fill="#222"/><circle cx="32" cy="52" r="1.6" fill="#222"/>` },
  { id: 'reindeer', label: 'Reindeer', svg: disc('#2F5D50') +
    `<g stroke="#D9B57A" stroke-width="3" fill="none" stroke-linecap="round"><path d="M23 26 L16 12 M16 12 L10 14 M16 12 L17 6"/><path d="M41 26 L48 12 M48 12 L54 14 M48 12 L47 6"/></g>
     <ellipse cx="21" cy="30" rx="5" ry="3" fill="#8A5A2B" transform="rotate(-30 21 30)"/><ellipse cx="43" cy="30" rx="5" ry="3" fill="#8A5A2B" transform="rotate(30 43 30)"/>
     <ellipse cx="32" cy="38" rx="12" ry="15" fill="#A56B3C"/><ellipse cx="32" cy="48" rx="7" ry="6" fill="#C8956A"/>
     <circle cx="26.5" cy="34" r="1.8" fill="#222"/><circle cx="37.5" cy="34" r="1.8" fill="#222"/><circle cx="32" cy="48" r="4.2" fill="#E24B4A"/>` },
  { id: 'gingerbread', label: 'Gingerbread', svg: disc('#6B1A1F') +
    `<g fill="#C98A4B"><circle cx="32" cy="17" r="8.5"/><rect x="22" y="25" width="20" height="18" rx="7"/><rect x="11" y="27" width="42" height="8" rx="4"/><rect x="22.5" y="38" width="9" height="17" rx="4.5"/><rect x="32.5" y="38" width="9" height="17" rx="4.5"/></g>
     <circle cx="29" cy="16" r="1.4" fill="#fff"/><circle cx="35" cy="16" r="1.4" fill="#fff"/><path d="M28.5 20 Q32 23 35.5 20" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>
     <circle cx="32" cy="31" r="2" fill="#E24B4A"/><circle cx="32" cy="38" r="2" fill="#2F9E5B"/>` },
  { id: 'tree', label: 'Tree', svg: disc('#1B1A3A') +
    `<path d="M32 9 L45 27 H19Z" fill="#2F9E5B"/><path d="M32 18 L49 39 H15Z" fill="#26874D"/><path d="M32 28 L53 53 H11Z" fill="#1F7040"/><rect x="28" y="53" width="8" height="7" fill="#7A4A22"/>
     <path d="M32 3 l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#F2C14E"/>
     <circle cx="29" cy="30" r="2.2" fill="#E24B4A"/><circle cx="37" cy="40" r="2.2" fill="#F2C14E"/><circle cx="24" cy="46" r="2.2" fill="#378ADD"/><circle cx="40" cy="48" r="2.2" fill="#E24B4A"/>` },
  { id: 'gift', label: 'Present', svg: disc('#1F5B45') +
    `<rect x="14" y="27" width="36" height="26" rx="2" fill="#D63A3A"/><rect x="11" y="21" width="42" height="9" rx="2" fill="#B02E2E"/><rect x="29" y="21" width="6" height="32" fill="#F2C14E"/>
     <path d="M32 21 C22 8 14 18 28 21Z M32 21 C42 8 50 18 36 21Z" fill="#F2C14E"/>` },
  { id: 'candycane', label: 'Candy cane', svg: disc('#2A3B7A') +
    `<path d="M42 56 V25 a10 10 0 0 0 -20 0" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/>
     <path d="M42 54 V25 a10 10 0 0 0 -20 0" stroke="#D63A3A" stroke-width="9" fill="none" stroke-dasharray="5 6"/>` },
  { id: 'bell', label: 'Bell', svg: disc('#6B1A1F') +
    `<path d="M32 12 C20 12 18 27 18 35 L13 46 H51 L46 35 C46 27 44 12 32 12Z" fill="#F2C14E"/><path d="M24 22 Q25 17 30 15" stroke="#FFF2C0" stroke-width="2.5" fill="none" stroke-linecap="round"/>
     <circle cx="32" cy="51" r="4.5" fill="#C28F1A"/><circle cx="32" cy="10" r="3.5" fill="none" stroke="#F2C14E" stroke-width="2.5"/>` },
  { id: 'penguin', label: 'Penguin', svg: disc('#1B3A5C') +
    `<ellipse cx="32" cy="38" rx="15" ry="20" fill="#1E1E2E"/><ellipse cx="32" cy="42" rx="9.5" ry="14" fill="#fff"/>
     <circle cx="27" cy="31" r="3" fill="#fff"/><circle cx="37" cy="31" r="3" fill="#fff"/><circle cx="27.6" cy="31.4" r="1.4" fill="#111"/><circle cx="36.4" cy="31.4" r="1.4" fill="#111"/>
     <path d="M29 35 L35 35 L32 40Z" fill="#F08A24"/><path d="M19 12 Q32 -2 45 12Z" fill="#D63A3A" transform="translate(0 3)"/><circle cx="32" cy="2.5" r="4" fill="#fff"/>
     <ellipse cx="26" cy="58" rx="6" ry="2.6" fill="#F08A24"/><ellipse cx="38" cy="58" rx="6" ry="2.6" fill="#F08A24"/>` },
  { id: 'elf', label: 'Elf', svg: disc('#7A3E1D') +
    `<path d="M20 36 L8 30 L19 44Z M44 36 L56 30 L45 44Z" fill="#F6C9A8"/><circle cx="32" cy="38" r="13" fill="#F6C9A8"/>
     <path d="M18 31 Q26 4 50 8 Q38 14 46 31Z" fill="#2F9E5B"/><rect x="18" y="28" width="28" height="6" rx="3" fill="#D63A3A"/><circle cx="50" cy="8" r="4.5" fill="#F2C14E"/>
     <circle cx="27" cy="38" r="1.7" fill="#222"/><circle cx="37" cy="38" r="1.7" fill="#222"/><path d="M27 45 Q32 49 37 45" stroke="#B5523B" stroke-width="2" fill="none" stroke-linecap="round"/>` },
  { id: 'stocking', label: 'Stocking', svg: disc('#2A3B7A') +
    `<path d="M23 12 H41 V33 L52 43 Q57 49 51 54 Q45 58 38 51 L23 40Z" fill="#D63A3A"/><rect x="21" y="8" width="22" height="9" rx="3" fill="#fff"/>
     <path d="M47 48 Q51 45 54 49 Q50 54 46 52Z" fill="#fff"/><path d="M23 40 L33 47 L31 53 L23 46Z" fill="#fff"/>` },
  { id: 'cocoa', label: 'Cocoa', svg: disc('#2F4F7F') +
    `<path d="M45 30 H52 Q57 30 57 36 V38 Q57 44 52 44 H44" fill="none" stroke="#F4F7FB" stroke-width="4"/>
     <path d="M14 26 H46 V44 Q46 54 36 54 H24 Q14 54 14 44Z" fill="#F4F7FB"/><ellipse cx="30" cy="26" rx="16" ry="4" fill="#6B3A2A"/>
     <rect x="24" y="19" width="7" height="7" rx="1.5" fill="#fff" stroke="#E0D6D0"/><rect x="32" y="21" width="7" height="6" rx="1.5" fill="#fff" stroke="#E0D6D0"/>
     <path d="M22 14 q-3 -4 0 -8 M32 14 q-3 -4 0 -8" stroke="#BFD0E8" stroke-width="2" fill="none" stroke-linecap="round"/>` },
];

export const iconById = (id) => ICONS.find((i) => i.id === id) || ICONS[0];

export function avatarHTML(id, size = 40, cls = '') {
  const i = iconById(id);
  return `<span class="av ${cls}" style="width:${size}px;height:${size}px" title="${i.label}"><svg viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="${i.label}">${i.svg}</svg></span>`;
}

export const logoSVG = (size = 56) => `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">
  <path d="M14 52 H50 L53 62 H11Z" fill="#8A5A2B"/><rect x="11" y="58" width="42" height="5" rx="2" fill="#6E4520"/>
  <circle cx="32" cy="28" r="25" fill="#2A3B7A"/><circle cx="32" cy="28" r="25" fill="none" stroke="#9FB4F0" stroke-width="1.5" opacity=".7"/>
  <path d="M12 40 Q32 30 52 40 A25 25 0 0 1 12 40Z" fill="#F4F7FB"/>
  <path d="M24 40 l5 -14 l5 14Z" fill="#26874D"/><path d="M36 40 l4 -11 l4 11Z" fill="#1F7040"/>
  <rect x="17" y="34" width="8" height="6" fill="#C8453B"/><path d="M15 35 L21 29 L27 35Z" fill="#F4F7FB"/>
  <path d="M29 9 l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#F2C14E" transform="translate(3 -2)"/>
  <g fill="#fff"><circle cx="18" cy="20" r="1.2"/><circle cx="46" cy="22" r="1.2"/><circle cx="40" cy="14" r="1"/><circle cx="22" cy="12" r="1"/><circle cx="48" cy="34" r="1"/></g>
  <path d="M16 18 Q18 10 26 7" stroke="#fff" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/></svg>`;

// ── room icons ─────────────────────────────────────────────
const stroke = 'fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"';
export const ROOM_ICONS = {
  emoji: `<svg viewBox="0 0 64 64" ${stroke}><circle cx="20" cy="48" r="8"/><circle cx="46" cy="42" r="8"/><path d="M28 48 V14 L54 8 V42"/><path d="M28 24 L54 18"/></svg>`,
  cipher: `<svg viewBox="0 0 64 64" ${stroke}><rect x="12" y="28" width="40" height="28" rx="5"/><path d="M20 28 V20 a12 12 0 0 1 24 0 V28"/><circle cx="32" cy="42" r="3" fill="currentColor"/></svg>`,
  lights: `<svg viewBox="0 0 64 64" ${stroke}><path d="M4 14 Q32 34 60 14"/><circle cx="16" cy="28" r="5"/><circle cx="32" cy="34" r="5"/><circle cx="48" cy="28" r="5"/><path d="M16 36 V44 M32 42 V50 M48 36 V44"/></svg>`,
  trivia: `<svg viewBox="0 0 64 64" ${stroke}><path d="M12 22 H44 V42 Q44 54 32 54 H24 Q12 54 12 42Z"/><path d="M44 28 H50 Q56 28 56 34 Q56 40 50 40 H44"/><path d="M20 12 q-3 -4 0 -8 M30 12 q-3 -4 0 -8"/></svg>`,
  hidden: `<svg viewBox="0 0 64 64" ${stroke}><circle cx="27" cy="27" r="16"/><path d="M39 39 L56 56"/><path d="M20 24 Q23 19 29 19"/></svg>`,
  reindeer: `<svg viewBox="0 0 64 64" ${stroke}><path d="M6 44 Q6 54 18 54 H50 Q58 54 58 46"/><path d="M12 44 H44 V30 Q44 24 50 24 H58"/><path d="M20 44 V34 M32 44 V34"/></svg>`,
  finale: `<svg viewBox="0 0 64 64" ${stroke}><circle cx="32" cy="28" r="22"/><path d="M14 40 Q32 32 50 40"/><path d="M20 58 H44"/><path d="M32 12 l2 5 5 .6-3.8 3.4 1 5-4.2-2.6-4.2 2.6 1-5-3.8-3.4 5-.6z" fill="currentColor"/></svg>`,
};

// ── reindeer for the lineup room ───────────────────────────
export const DEER = {
  Dasher: '#378ADD', Dancer: '#D4537E', Prancer: '#2F9E5B', Vixen: '#7F77DD', Rudolph: '#E24B4A',
};
export function reindeerSVG(name, size = 64) {
  const sc = DEER[name] || '#fff';
  const nose = name === 'Rudolph' ? '#FF3B30' : '#3A2A22';
  const glow = name === 'Rudolph' ? '<circle cx="32" cy="46" r="9" fill="#FF3B30" opacity=".28"/>' : '';
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-label="${name}">
   <g stroke="#D9B57A" stroke-width="3" fill="none" stroke-linecap="round"><path d="M22 22 L15 8 M15 8 L8 10 M15 8 L16 2"/><path d="M42 22 L49 8 M49 8 L56 10 M49 8 L48 2"/></g>
   <ellipse cx="19" cy="27" rx="6" ry="3.2" fill="#8A5A2B" transform="rotate(-28 19 27)"/><ellipse cx="45" cy="27" rx="6" ry="3.2" fill="#8A5A2B" transform="rotate(28 45 27)"/>
   <ellipse cx="32" cy="34" rx="13" ry="14" fill="#A56B3C"/><ellipse cx="32" cy="44" rx="8" ry="7" fill="#C8956A"/>
   <circle cx="26" cy="31" r="2" fill="#222"/><circle cx="38" cy="31" r="2" fill="#222"/>${glow}<circle cx="32" cy="45" r="4.6" fill="${nose}"/>
   <path d="M14 54 Q32 64 50 54 L46 60 Q32 66 18 60Z" fill="${sc}"/></svg>`;
}

// ── hidden-objects village scene ───────────────────────────
// Targets sit inside the scene, drawn small and in-palette.
export const HIDDEN = [
  { id: 'star',   name: 'A golden star',      x: 410, y: 56,  r: 22, svg: '<path d="M410 46 l3 7 8 .8-6 5.4 1.8 7.8-6.8-4-6.8 4 1.8-7.8-6-5.4 8-.8z" fill="#F2C14E"/>' },
  { id: 'cane',   name: 'A candy cane',       x: 202, y: 262, r: 22, svg: '<path d="M202 276 V256 a6 6 0 0 1 12 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M202 276 V256 a6 6 0 0 1 12 0" stroke="#D63A3A" stroke-width="5" fill="none" stroke-dasharray="3.5 4.5"/>' },
  { id: 'stocking', name: 'A red stocking',   x: 322, y: 172, r: 22, svg: '<path d="M316 160 H326 V172 L334 178 Q337 182 333 185 Q328 187 324 183 L316 177Z" fill="#D63A3A"/><rect x="314" y="157" width="14" height="5" rx="2" fill="#fff"/>' },
  { id: 'bell',   name: 'A little bell',      x: 40,  y: 214, r: 22, svg: '<path d="M40 204 C34 204 33 211 33 215 L30 221 H50 L47 215 C47 211 46 204 40 204Z" fill="#F2C14E"/><circle cx="40" cy="223" r="2.5" fill="#C28F1A"/>' },
  { id: 'mitten', name: 'A red mitten',       x: 124, y: 180, r: 22, svg: '<path d="M116 186 V172 Q116 168 120 168 Q123 168 123 172 V176 H127 Q132 176 132 182 V188 Q132 192 128 192 H120 Q116 192 116 188Z" fill="#E24B4A"/><rect x="116" y="188" width="16" height="4" fill="#fff"/>' },
  { id: 'key',    name: 'A silver key',       x: 508, y: 336, r: 22, svg: '<g stroke="#C9D3E3" stroke-width="3" fill="none" stroke-linecap="round"><circle cx="498" cy="336" r="5"/><path d="M503 336 H522 M516 336 V342 M521 336 V341"/></g>' },
  { id: 'ginger', name: 'A gingerbread man',  x: 458, y: 232, r: 22, svg: '<g fill="#C98A4B"><circle cx="458" cy="226" r="3.6"/><rect x="454" y="229" width="8" height="8" rx="3"/><rect x="450" y="230" width="16" height="3" rx="1.5"/><rect x="454" y="236" width="3.4" height="7" rx="1.7"/><rect x="458.6" y="236" width="3.4" height="7" rx="1.7"/></g>' },
  { id: 'gift',   name: 'A tiny present',     x: 176, y: 312, r: 22, svg: '<rect x="166" y="302" width="20" height="16" fill="#2F9E5B"/><rect x="175" y="302" width="3" height="16" fill="#D63A3A"/><rect x="166" y="308" width="20" height="3" fill="#D63A3A"/>' },
];

export function villageSVG() {
  const stars = [[30,24],[70,50],[110,18],[150,40],[190,14],[230,46],[270,22],[310,52],[350,16],[380,40],[450,22],[480,48],[560,20],[590,50],[60,90],[140,80],[250,84],[340,90],[430,96],[560,100]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${(x + y) % 3 ? 1.3 : 1.9}" fill="#fff" opacity=".85"/>`).join('');
  const pine = (x, y, s, c1, c2) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -70 L22 -34 H-22Z" fill="${c1}"/><path d="M0 -50 L28 -10 H-28Z" fill="${c2}"/><path d="M0 -28 L34 14 H-34Z" fill="${c1}"/><rect x="-5" y="14" width="10" height="12" fill="#5A3A22"/><path d="M0 -70 L8 -58 H-8Z M0 -50 L10 -36 H-10Z M0 -28 L12 -12 H-12Z" fill="#F4F7FB" opacity=".9"/></g>`;
  const win = (x, y, w, hh) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="2" fill="#F6D675"/><path d="M${x + w / 2} ${y} V${y + hh} M${x} ${y + hh / 2} H${x + w}" stroke="#9A6B2E" stroke-width="1.5"/>`;
  return `<svg viewBox="0 0 600 380" class="scene" role="img" aria-label="A snowy village at night">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1236"/><stop offset="1" stop-color="#2B3F85"/></linearGradient></defs>
  <rect width="600" height="380" fill="url(#sky)"/>${stars}
  <circle cx="530" cy="62" r="26" fill="#F4F0D8"/><circle cx="520" cy="54" r="5" fill="#E2DCB8"/><circle cx="539" cy="72" r="3.5" fill="#E2DCB8"/>
  <path d="M0 262 Q150 222 300 256 T600 244 V380 H0Z" fill="#E8F1F8"/>
  <path d="M0 322 Q200 290 400 322 T600 310 V380 H0Z" fill="#D3E2F0"/>
  ${pine(36, 262, 1.2, '#1F5B45', '#26704F')}${pine(572, 262, 1.1, '#1F5B45', '#26704F')}
  <rect x="62" y="196" width="94" height="72" fill="#8A4B38"/><path d="M52 198 L109 156 L166 198Z" fill="#C8453B"/><path d="M52 198 L109 156 L124 167 Q105 176 80 174 Q64 182 52 198Z" fill="#F4F7FB"/>
  ${win(76, 216, 24, 24)}<rect x="116" y="232" width="24" height="36" rx="3" fill="#4A2A18"/><circle cx="135" cy="251" r="2" fill="#F2C14E"/>
  <rect x="232" y="184" width="102" height="86" fill="#4F6BA8"/><path d="M222 187 L283 138 L344 187Z" fill="#C8453B"/><path d="M222 187 L283 138 L296 148 Q270 160 246 156 Q230 170 222 187Z" fill="#F4F7FB"/>
  <rect x="304" y="144" width="14" height="30" fill="#6B3A2A"/><rect x="302" y="140" width="18" height="6" fill="#F4F7FB"/>
  ${win(246, 206, 22, 22)}${win(298, 206, 22, 22)}<rect x="272" y="236" width="24" height="34" rx="3" fill="#2E2A52"/>
  <rect x="420" y="198" width="96" height="72" fill="#7A3E5A"/><path d="M410 200 L468 160 L526 200Z" fill="#3E5C9A"/><path d="M410 200 L468 160 L482 170 Q462 180 438 176 Q420 186 410 200Z" fill="#F4F7FB"/>
  ${win(434, 214, 26, 30)}${win(474, 214, 26, 30)}<rect x="456" y="246" width="12" height="24" fill="#2E2A52"/>
  ${pine(176, 290, 0.9, '#2B7A55', '#1F5B45')}${pine(386, 286, 0.85, '#2B7A55', '#1F5B45')}${pine(556, 322, 0.8, '#1F5B45', '#26704F')}
  <g fill="#D9C7A5"><rect x="190" y="262" width="5" height="22"/><rect x="200" y="262" width="5" height="22"/><rect x="210" y="262" width="5" height="22"/><rect x="220" y="262" width="5" height="22"/></g><rect x="186" y="268" width="44" height="3" fill="#B8A582"/><rect x="186" y="276" width="44" height="3" fill="#B8A582"/>
  <g transform="translate(352 300)"><circle cy="0" r="14" fill="#fff"/><circle cy="-20" r="10" fill="#fff"/><rect x="-8" y="-37" width="16" height="9" fill="#222"/><path d="M0 -20 L11 -18 L0 -16Z" fill="#F08A24"/><circle cx="-3.5" cy="-23" r="1.3" fill="#222"/><circle cx="3.5" cy="-23" r="1.3" fill="#222"/></g>
  <g fill="#F4F7FB" opacity=".9"><circle cx="90" cy="120" r="1.5"/><circle cx="260" cy="110" r="1.5"/><circle cx="380" cy="130" r="1.5"/><circle cx="520" cy="150" r="1.5"/><circle cx="130" cy="150" r="1.5"/></g>
  ${HIDDEN.map((o) => `<g class="item" data-id="${o.id}">${o.svg}</g>`).join('')}
  </svg>`;
}

// ── finale tree ────────────────────────────────────────────
export const treeSVG = (letters) => {
  const spots = [[100, 110], [60, 160], [140, 168], [48, 222], [100, 212], [152, 226]];
  const cols = ['#E24B4A', '#F2C14E', '#378ADD', '#D4537E', '#EF9F27', '#7F77DD'];
  return `<svg viewBox="0 0 200 270" class="tree" role="img" aria-label="Christmas tree with six ornaments">
   <path d="M100 18 L142 92 H58Z" fill="#2F9E5B"/><path d="M100 60 L158 150 H42Z" fill="#26874D"/><path d="M100 106 L174 224 H26Z" fill="#1F7040"/><rect x="90" y="224" width="20" height="26" fill="#7A4A22"/>
   <path d="M100 2 l5 10 11 1.6-8 7.7 2 11-10-5.3-10 5.3 2-11-8-7.7 11-1.6z" fill="#F2C14E"/>
   ${letters.map((l, i) => `<g class="orn"><line x1="${spots[i][0]}" y1="${spots[i][1] - 22}" x2="${spots[i][0]}" y2="${spots[i][1] - 14}" stroke="#E8DCA8" stroke-width="1.5"/><circle cx="${spots[i][0]}" cy="${spots[i][1]}" r="14" fill="${cols[i]}"/><circle cx="${spots[i][0] - 5}" cy="${spots[i][1] - 5}" r="3.5" fill="#fff" opacity=".55"/><text x="${spots[i][0]}" y="${spots[i][1] + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Nunito,sans-serif">${l}</text></g>`).join('')}
  </svg>`;
};

export const globeBig = () => `<svg viewBox="0 0 220 240" class="globe-big" aria-hidden="true">
  <path d="M60 196 H160 L172 232 H48Z" fill="#8A5A2B"/><rect x="44" y="220" width="132" height="14" rx="5" fill="#6E4520"/>
  <circle cx="110" cy="104" r="92" fill="#2A3B7A"/><circle cx="110" cy="104" r="92" fill="none" stroke="#9FB4F0" stroke-width="3" opacity=".7"/>
  <path d="M30 140 Q110 108 190 140 A92 92 0 0 1 30 140Z" fill="#F4F7FB"/>
  <path d="M70 142 l14 -40 l14 40Z" fill="#26874D"/><path d="M120 142 l12 -32 l12 32Z" fill="#1F7040"/><rect x="48" y="122" width="26" height="20" fill="#C8453B"/><path d="M42 124 L61 106 L80 124Z" fill="#F4F7FB"/>
  <path d="M60 52 Q66 30 92 20" stroke="#fff" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/></svg>`;
