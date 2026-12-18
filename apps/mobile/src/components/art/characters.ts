// Original WinRizz "rizz" characters (P3-10): a smug strawberry, a smug cat and a smug fountain pen.
// Drawn for WinRizz in the app palette; the user's reference pictures were used for mood only
// (half-closed eyes, one-sided smirk, "plotting" hands), never copied.
// Plain SVG markup so the same source renders on iOS, Android and web (react-native-svg SvgXml).
// Each character is split into layers that share one 200x210 canvas; moving parts (arms, tail, pen,
// eyelids) are separate layers so `animated-character.tsx` can rotate or slide them around a pivot.

const O = "#881337"; // outline (colors.foreground)
const ROSE = "#E11D48";
const ROSE_DARK = "#BE123C";
const PINK = "#FB7185";
const CREAM = "#FFF7ED";
const CREAM_DARK = "#F9D9CB";
const GOLD = "#F59E0B";
const LIGHT_GOLD = "#FDE68A";
const GREEN = "#16A34A";

/** Half-closed "smug" eye: the lid covers the top half, the pupil looks to the side. */
function eye(cx: number, cy: number, rx: number, ry: number, lid: string, look = 5): string {
  return `
  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF" stroke="${O}" stroke-width="3"/>
  <circle cx="${cx + look}" cy="${cy + ry * 0.35}" r="${ry * 0.5}" fill="${O}"/>
  <circle cx="${cx + look + ry * 0.2}" cy="${cy + ry * 0.55}" r="${ry * 0.14}" fill="#FFFFFF"/>
  <path d="M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy} Z" fill="${lid}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
}

const line = (d: string, width = 5, color = O) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Closed eye for blinking: the lid covers the whole eye, with a lash curve at the bottom. */
function closedEye(cx: number, cy: number, rx: number, ry: number, lid: string): string {
  return `
  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${lid}" stroke="${O}" stroke-width="3"/>
  <path d="M${cx - rx * 0.8} ${cy + ry * 0.25} Q${cx} ${cy + ry * 0.85} ${cx + rx * 0.8} ${cy + ry * 0.25}" fill="none" stroke="${O}" stroke-width="2.5" stroke-linecap="round"/>`;
}

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 210">${body}</svg>`;

export const VIEWBOX = { w: 200, h: 210 } as const;

// ---------- Strawberry: rubs its gloved hands together ----------
const strawberryBody = svg(`
  ${line("M88 178 L86 196")}${line("M112 178 L114 196")}
  <ellipse cx="81" cy="199" rx="10" ry="6" fill="${O}"/><ellipse cx="119" cy="199" rx="10" ry="6" fill="${O}"/>
  <path d="M100 46 C145 40 176 70 166 110 C156 150 122 180 100 185 C78 180 44 150 34 110 C24 70 55 40 100 46 Z" fill="${ROSE}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
  <ellipse cx="62" cy="86" rx="9" ry="17" transform="rotate(-22 62 86)" fill="#FFFFFF" opacity="0.35"/>
  ${[[60, 66], [140, 64], [100, 64], [46, 130], [154, 130], [70, 168], [130, 168], [100, 176], [150, 98]]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="4" fill="${LIGHT_GOLD}" stroke="${O}" stroke-width="1.4"/>`)
    .join("")}
  <path d="M100 52 C88 34 70 34 60 42 C74 46 86 50 100 54 Z" fill="${GREEN}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M100 52 C112 34 130 34 140 42 C126 46 114 50 100 54 Z" fill="${GREEN}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M100 54 C93 42 95 30 100 22 C105 30 107 42 100 54 Z" fill="${GREEN}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
  ${line("M100 24 Q103 12 113 10", 4)}
  <ellipse cx="60" cy="116" rx="9" ry="5" fill="${PINK}" opacity="0.8"/><ellipse cx="142" cy="116" rx="9" ry="5" fill="${PINK}" opacity="0.8"/>
  ${eye(80, 96, 14, 11, ROSE_DARK)}${eye(122, 96, 14, 11, ROSE_DARK)}
  ${line("M66 80 Q80 76 93 80")}${line("M109 74 Q122 63 136 72")}
  ${line("M84 124 Q100 132 120 118")}${line("M120 118 Q125 118 126 113", 3)}
`);
const strawberryArmL = svg(`
  ${line("M36 112 Q18 150 70 158")}
  <path d="M66 150 Q62 158 68 166" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="86" cy="160" rx="18" ry="13" fill="#FFFFFF" stroke="${O}" stroke-width="4"/>
`);
const strawberryArmR = svg(`
  ${line("M164 112 Q182 148 130 156")}
  <ellipse cx="113" cy="157" rx="18" ry="13" fill="#FFFFFF" stroke="${O}" stroke-width="4"/>
  ${line("M104 152 Q108 156 106 162", 2.5)}${line("M112 150 Q116 154 114 160", 2.5)}
  <path d="M134 147 Q138 155 133 164" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
`);
const strawberryBlink = svg(`${closedEye(80, 96, 14, 11, ROSE_DARK)}${closedEye(122, 96, 14, 11, ROSE_DARK)}`);

// ---------- Cat: wags its tail, twitches an ear ----------
const catTail = svg(`
  ${line("M132 204 C172 204 186 178 178 152 C173 136 177 124 186 127", 20)}
  ${line("M132 204 C172 204 186 178 178 152 C173 136 177 124 186 127", 11, CREAM)}
`);
const catEarR = svg(`
  <path d="M158 92 L150 24 L104 58 Z" fill="${CREAM}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M145 74 L142 42 L118 60 Z" fill="${PINK}"/>
`);
const catBody = svg(`
  <path d="M46 210 Q50 168 100 166 Q150 168 154 210 Z" fill="${CREAM}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M42 92 L50 24 L96 58 Z" fill="${CREAM}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M55 74 L58 42 L82 60 Z" fill="${PINK}"/>
  <ellipse cx="100" cy="108" rx="72" ry="62" fill="${CREAM}" stroke="${O}" stroke-width="5"/>
  ${line("M92 50 Q100 42 108 50", 4)}
  <ellipse cx="62" cy="136" rx="8" ry="4.5" fill="${PINK}" opacity="0.8"/><ellipse cx="138" cy="136" rx="8" ry="4.5" fill="${PINK}" opacity="0.8"/>
  ${eye(74, 102, 15, 11, CREAM_DARK, 6)}${eye(126, 102, 15, 11, CREAM_DARK, 6)}
  ${line("M58 86 Q72 82 88 86")}${line("M112 80 Q127 68 142 78")}
  <path d="M94 119 L106 119 L100 126 Z" fill="${ROSE}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
  ${line("M100 126 Q96 134 87 132", 4)}${line("M100 126 Q113 134 124 122", 4)}
  ${line("M38 116 L62 120", 3)}${line("M38 128 L62 126", 3)}${line("M162 116 L138 120", 3)}${line("M162 128 L138 126", 3)}
  <ellipse cx="88" cy="176" rx="13" ry="26" transform="rotate(24 88 176)" fill="${CREAM}" stroke="${O}" stroke-width="4"/>
  <ellipse cx="112" cy="176" rx="13" ry="26" transform="rotate(-24 112 176)" fill="${CREAM}" stroke="${O}" stroke-width="4"/>
  ${line("M90 160 L95 157", 2.5)}${line("M110 160 L105 157", 2.5)}
`);
const catBlink = svg(`${closedEye(74, 102, 15, 11, CREAM_DARK)}${closedEye(126, 102, 15, 11, CREAM_DARK)}`);

// ---------- Fountain pen: writes a line, then signs it with a heart ----------
const penTrail = svg(`${line("M52 201 C70 207 96 207 116 201", 4, ROSE)}`);
const penHeart = svg(`
  <path d="M40 202 C33 196 29 193 29 188 A6 6 0 0 1 40 186 A6 6 0 0 1 51 188 C51 193 47 196 40 202 Z" fill="${ROSE}" stroke="${O}" stroke-width="2"/>
`);
const penPen = svg(`
  <g transform="rotate(-10 100 110)">
    <rect x="68" y="18" width="64" height="52" rx="22" fill="${ROSE_DARK}" stroke="${O}" stroke-width="5"/>
    <rect x="124" y="26" width="10" height="50" rx="5" fill="${GOLD}" stroke="${O}" stroke-width="3"/>
    <path d="M70 74 L130 74 L126 150 Q100 158 74 150 Z" fill="${ROSE}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
    <rect x="66" y="62" width="68" height="13" rx="5" fill="${GOLD}" stroke="${O}" stroke-width="4"/>
    ${line("M79 84 L77 138", 5, "rgba(255,255,255,0.4)")}
    <rect x="80" y="150" width="40" height="12" rx="3" fill="${O}"/>
    <path d="M80 160 L120 160 L100 200 Z" fill="${LIGHT_GOLD}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
    ${line("M100 174 L100 196", 3)}<circle cx="100" cy="172" r="3" fill="${O}"/>
    <ellipse cx="82" cy="118" rx="6" ry="3.5" fill="${PINK}" opacity="0.9"/><ellipse cx="121" cy="117" rx="6" ry="3.5" fill="${PINK}" opacity="0.9"/>
    ${eye(89, 101, 10, 8, ROSE_DARK, 3)}${eye(113, 101, 10, 8, ROSE_DARK, 3)}
    ${line("M79 89 Q89 86 98 89", 4)}${line("M104 85 Q114 77 123 84", 4)}
    ${line("M91 125 Q104 131 117 119", 4)}${line("M117 119 Q121 119 122 115", 3)}
  </g>
  ${line("M127 112 Q148 118 150 134")}
  <g transform="rotate(12 164 150)">
    <rect x="140" y="134" width="48" height="34" rx="4" fill="#FFFFFF" stroke="${O}" stroke-width="4"/>
    ${line("M141 136 L164 154 L187 136", 3)}
    <path d="M164 166 C158 161 154 158 154 154 A5 5 0 0 1 164 153 A5 5 0 0 1 174 154 C174 158 170 161 164 166 Z" fill="${ROSE}"/>
  </g>
  <circle cx="149" cy="137" r="9" fill="#FFFFFF" stroke="${O}" stroke-width="4"/>
`);
const penBlink = svg(`<g transform="rotate(-10 100 110)">${closedEye(89, 101, 10, 8, ROSE_DARK)}${closedEye(113, 101, 10, 8, ROSE_DARK)}</g>`);

/** Layers per character, back to front. Pivots are in canvas units (see VIEWBOX). */
export const RIGS = {
  strawberry: { body: strawberryBody, armL: strawberryArmL, armR: strawberryArmR, blink: strawberryBlink },
  cat: { tail: catTail, earR: catEarR, body: catBody, blink: catBlink },
  pen: { trail: penTrail, heart: penHeart, pen: penPen, blink: penBlink },
} as const;

export type CharacterName = keyof typeof RIGS;

/** Whole character at rest in one SVG (previews, reduced motion). */
const inner = (x: string) => x.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
const still = (...layers: string[]) => svg(layers.map(inner).join(""));
export const CHARACTERS: Record<CharacterName, string> = {
  strawberry: still(strawberryBody, strawberryArmL, strawberryArmR),
  cat: still(catTail, catEarR, catBody),
  pen: still(penTrail, penHeart, penPen),
};
