import { addWord, assembly, binary, computation, height, hex, ir, shots, translation, width } from './data.mjs';

export const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

const text = (x, y, value, kind = 'label', anchor = 'start') =>
  `<text x="${x}" y="${y}" class="st-${kind}" text-anchor="${anchor}">${escape(value)}</text>`;
const wire = (d, kind = 'wire') => `<path class="st-${kind}" d="${d}"/>`;
const disc = (x, y, r, kind = 'node') => `<circle class="st-${kind}" cx="${x}" cy="${y}" r="${r}"/>`;
const box = (x, y, w, h, kind = 'box', radius = 3) =>
  `<rect class="st-${kind}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}"/>`;

function reveal(from, to, art, offset = 0) {
  return `<g data-reveal="${from} ${to} ${offset}">${art}</g>`;
}

function pulse(d, from, to, high = true) {
  return `<g data-pulse="${from} ${to}">
    <path class="${high ? 'st-signal' : 'st-signal-low'}" d="${d}" pathLength="1" stroke-dasharray="1 1"/>
    <circle class="${high ? 'st-packet' : 'st-packet-low'}" r="3.5" opacity="0"/>
  </g>`;
}

const { inputs, weights, terms, dot, activation, bits } = computation;

function network() {
  const ys = [133, 289];
  const hidden = [77, 213, 348];
  const outputs = [151, 278];
  const connect = (x1, y1, x2, y2) => `M${x1} ${y1}C${x1 + 96} ${y1} ${x2 - 81} ${y2} ${x2} ${y2}`;
  return `
    ${wire('M92 55V361M317 55V361M541 55V361', 'guide')}
    ${ys.flatMap(y => hidden.map(target => wire(connect(92, y, 317, target)))).join('')}
    ${hidden.flatMap(y => outputs.map(target => wire(connect(317, y, 541, target)))).join('')}
    ${pulse(connect(92, ys[0], 317, 213), .06, .43)}
    ${pulse(connect(92, ys[1], 317, 213), .16, .51)}
    ${pulse(connect(317, 213, 541, outputs[0]), .51, .81)}
    ${pulse(connect(317, 213, 541, outputs[1]), .55, .93, false)}
    ${ys.map((y, i) => disc(92, y, 27) + text(92, y + 9, inputs[i], 'number', 'middle')).join('')}
    ${hidden.filter(y => y !== 213).map(y => disc(317, y, 13) + disc(317, y, 4, 'pin')).join('')}
    ${outputs.map(y => disc(541, y, 17) + disc(541, y, 4, 'pin')).join('')}
    ${disc(317, 213, 49, 'halo')}${disc(317, 213, 36, 'focus')}
    ${text(317, 223, 'Σ', 'symbol', 'middle')}
    ${reveal(.31, .52, text(219, 153, '× 2', 'mono', 'middle') + text(219, 282, '× 1', 'mono', 'middle'), 5)}
    ${text(92, 387, 'Input', 'micro', 'middle')}
    ${text(317, 387, 'Neuron', 'micro', 'middle')}
    ${text(541, 387, 'Output', 'micro', 'middle')}
  `;
}

function neuron() {
  const leftTop = 'M94 131H202Q231 131 236 161L247 196';
  const leftBottom = 'M94 285H202Q232 285 239 257L251 224';
  const result = 'M321 208H382M480 208H557';
  return `
    ${wire('M46 329H594', 'guide')}
    ${wire(leftTop)}${wire(leftBottom)}${wire(result)}
    ${pulse(leftTop, .04, .35)}${pulse(leftBottom, .12, .43)}${pulse('M321 208H382', .31, .46)}
    ${pulse('M480 208H557', .44, .59)}
    ${text(60, 101, 'a', 'micro', 'middle')}${disc(60, 131, 26)}${text(60, 140, inputs[0], 'number', 'middle')}
    ${text(60, 255, 'b', 'micro', 'middle')}${disc(60, 285, 26)}${text(60, 294, inputs[1], 'number', 'middle')}
    ${box(111, 113, 55, 35)}${text(138, 137, `× ${weights[0]}`, 'mono', 'middle')}
    ${box(111, 267, 55, 35)}${text(138, 291, `× ${weights[1]}`, 'mono', 'middle')}
    ${reveal(.19, .44, text(200, 116, terms[0], 'mono', 'middle') + text(200, 270, terms[1], 'mono', 'middle'), 6)}
    ${disc(283, 208, 44, 'halo')}${disc(283, 208, 35, 'focus')}${text(283, 221, '+', 'symbol', 'middle')}
    ${box(384, 159, 95, 97, 'box', 5)}
    ${wire('M400 232H464M424 242V177', 'guide')}
    ${wire('M401 232H424L458 187', 'inkline')}
    ${text(431, 281, 'ReLU', 'micro', 'middle')}
    ${reveal(.55, .63, disc(562, 208, 35, 'focus') + text(562, 220, activation, 'number', 'middle'), 12)}
    ${reveal(.38, .57, text(320, 374, `max(0, ${weights[0]}·${inputs[0]} + ${weights[1]}·${inputs[1]}) = ${activation}`, 'formula', 'middle'), 12)}
  `;
}

function compiler() {
  const ast = `
    ${text(49, 137, 'Syntax tree', 'micro')}
    ${wire('M141 177V190L95 223M141 190L203 223M95 245V268L63 299M95 268L132 299')}
    ${disc(141, 176, 21, 'focus')}${text(141, 185, '+', 'number', 'middle')}
    ${disc(95, 231, 19)}${text(95, 240, '×', 'number', 'middle')}
    ${disc(203, 231, 19)}${text(203, 237, 'b', 'mono', 'middle')}
    ${disc(63, 308, 18)}${text(63, 314, '2', 'mono', 'middle')}
    ${disc(132, 308, 18)}${text(132, 314, 'a', 'mono', 'middle')}
  `;
  return `
    ${text(48, 53, 'ChocoPy', 'micro')}
    ${text(48, 88, 'z = 2*a + b', 'code')}
    ${wire('M48 101H592', 'guide')}
    ${reveal(.06, .27, ast, 11)}
    ${reveal(.24, .42, wire('M231 230H268Q280 230 280 216V179H307', 'guide') + pulse('M231 230H268Q280 230 280 216V179H307', .30, .50))}
    ${reveal(.25, .47, `
      ${box(310, 125, 284, 99, 'box', 3)}
      ${text(325, 149, 'Integer IR', 'micro')}
      ${ir.map((line, i) => text(325, 177 + i * 28, line, 'mono')).join('')}
    `, 11)}
    ${reveal(.42, .66, `
      ${wire('M447 224V247', 'guide')}
      ${box(310, 247, 284, 139, 'box', 3)}
      ${text(325, 273, 'RV32I', 'micro')}
      ${reveal(.64, .76, box(319, 303, 263, 32, 'selection', 2))}
      ${assembly.slice(0, 3).map((line, i) => text(325, 298 + i * 27, line, i === 1 ? 'mono-strong' : 'mono')).join('')}
    `, 10)}
  `;
}

function memory() {
  const address = (x, label, number, width) => `
    ${text(x, 144, label, 'micro')}
    ${box(x, 154, width, 56, 'box')}
    ${box(x + width - 66, 154, 66, 56, 'selection')}
    ${text(x + 15, 189, '0x' + hex(number, 8).slice(0, 5), 'address')}
    ${text(x + width - 33, 189, hex(translation.offset, 3), 'address', 'middle')}
  `;
  const pageWalk = 'M143 210V278Q143 291 158 291H496Q513 291 513 275V211';
  const offset = 'M253 211V242H553V211';
  return `
    ${text(43, 57, 'Ready queue', 'micro')}
    ${box(43, 69, 51, 32)}${text(69, 91, 'P₁', 'mono', 'middle')}
    ${box(99, 69, 102, 32, 'selection')}${text(150, 91, 'neuron', 'mono', 'middle')}
    ${box(206, 69, 51, 32)}${text(232, 91, 'P₃', 'mono', 'middle')}
    ${wire('M267 85H432', 'guide')}${pulse('M267 85H432', .02, .28)}
    ${text(350, 76, 'Kernel scheduler', 'micro', 'middle')}
    ${reveal(.10, .30, box(436, 69, 160, 32, 'selection') + text(516, 91, 'Running', 'label', 'middle'), 3)}
    ${address(43, 'Virtual address', translation.virtual, 243)}
    ${wire(pageWalk)}${wire(offset, 'guide')}
    ${pulse(offset, .49, .76)}
    ${pulse(pageWalk, .25, .79)}
    ${reveal(.22, .38, text(322, 360, 'Sv32 page table walk · 4 KiB', 'label', 'middle'))}
    ${box(174, 270, 102, 44)}${text(225, 299, `L1 [${translation.vpn1}]`, 'mono', 'middle')}
    ${box(336, 270, 141, 44)}${text(406, 299, `L0 [${translation.vpn0}]`, 'mono', 'middle')}
    ${reveal(.53, .72, text(406, 336, `PPN 0x${hex(translation.frame, 5)}`, 'mono', 'middle'))}
    ${reveal(.48, .74, text(403, 236, `Offset stays 0x${hex(translation.offset, 3)}`, 'micro', 'middle'))}
    ${reveal(.54, .77, address(353, 'Physical address', translation.physical, 243), 11)}
  `;
}

function pipeline() {
  const stages = [
    ['IF', 'Fetch'], ['ID', 'Decode'], ['EX', 'ALU'], ['MEM', 'Memory'], ['WB', 'Writeback'],
  ];
  const chip = (label, end, startTime, endTime, kind) =>
    `<g data-move="88 266 ${end} 266 ${startTime} ${endTime}">
      ${box(-37, -14, 74, 28, kind, 13)}${text(0, 6, label, 'op', 'middle')}
    </g>`;
  const forward = 'M376 198V117H320V158';
  return `
    ${text(40, 54, 'Instruction word', 'micro')}
    ${text(40, 86, '0x' + hex(addWord, 8), 'code')}
    ${text(599, 55, 'RV32I', 'micro', 'end')}
    ${wire('M42 205H604', 'wire')}
    ${wire('M204 231V314H167M436 231V314H465', 'guide')}
    ${wire('M550 228V359H207V334', 'guide')}
    ${wire(forward, 'guide')}
    ${pulse(forward, .46, .73)}
    ${reveal(.49, .64, text(405, 122, 'Forward 6', 'label'))}
    ${stages.map(([name, description], i) => {
      const x = 88 + 116 * i;
      return box(x - 49, 159, 98, 76, i === 2 ? 'focus' : 'box') +
        text(x, 191, name, 'stage-id', 'middle') + text(x, 218, description, 'label', 'middle');
    }).join('')}
    ${wire('M42 266H607', 'guide')}
    ${reveal(.02, .12, chip('SLLI', 436, .02, .53, 'box'))}
    ${reveal(.16, .24, chip('ADD', 320, .14, .73, 'selection'))}
    ${reveal(.34, .43, chip('BGE', 204, .36, .77, 'box'))}
    ${box(149, 298, 109, 32, 'box')}${text(203, 319, 'Registers', 'label', 'middle')}
    ${box(389, 298, 94, 32, 'box')}${text(436, 319, 'D-cache', 'label', 'middle')}
    ${reveal(.73, .86, text(320, 394, 'a0 ← t0 + a1', 'mono', 'middle'))}
  `;
}

function alu() {
  const inputA = 'M101 142H191Q208 142 208 157L237 177';
  const inputB = 'M101 284H191Q208 284 208 267L237 246';
  const output = 'M398 213H520';
  return `
    ${wire('M39 337H601', 'guide')}
    ${text(84, 108, 't0', 'micro', 'middle')}${text(84, 251, 'a1', 'micro', 'middle')}
    ${wire(inputA)}${pulse(inputA, .02, .31)}
    ${wire(inputB)}${pulse(inputB, .04, .32)}
    ${wire(output)}${pulse(output, .29, .49)}
    ${disc(84, 142, 29)}${disc(84, 284, 29)}
    ${text(84, 152, terms[0], 'number', 'middle')}${text(84, 294, terms[1], 'number', 'middle')}
    <path class="st-alu" d="M230 80L398 142V282L230 344V250L256 213 230 175Z"/>
    ${text(313, 170, 'ADD', 'micro', 'middle')}${text(309, 245, '+', 'operation', 'middle')}
    ${reveal(.43, .55, disc(546, 213, 41, 'focus') + text(546, 225, dot, 'number', 'middle') + text(546, 272, 'a0', 'micro', 'middle'))}
    ${reveal(.37, .53, text(320, 389, `${binary(terms[0])} + ${binary(terms[1])} = ${binary(dot)}`, 'address', 'middle'), 9)}
  `;
}

function ripple() {
  const positions = [536, 393, 250, 107]; // Least significant bit first, on the right.
  const y = 210;
  const cells = bits.map((bit, index) => {
    const x = positions[index];
    return `
      ${wire(`M${x - 13} 110V176M${x + 13} 155V176M${x} 245V297`, 'guide')}
      ${text(x, 102, bit.a, 'bit', 'middle')}${text(x, 148, bit.b, 'bit', 'middle')}
      ${box(x - 40, 176, 80, 69, 'box')}
      ${index === 2 ? reveal(.30, .49, box(x - 40, 176, 80, 69, 'focus')) : ''}
      ${text(x, 222, '+', 'stage-id', 'middle')}
      ${reveal(.07 + index * .12, .26 + index * .12, text(x, 325, bit.sum, 'result-bit', 'middle'), 7)}
    `;
  }).join('');
  const carry = bits.map((bit, i) => {
    const edge = positions[i] - 40;
    const next = i === bits.length - 1 ? 41 : positions[i + 1] + 40;
    const d = `M${edge} ${y}H${next}`;
    return wire(d) + pulse(d, .12 + i * .12, .26 + i * .12, bit.cout === 1) +
      reveal(.15 + i * .12, .31 + i * .12, text((edge + next) / 2, 196, bit.cout, 'mono', 'middle'));
  }).join('');
  return `
    ${text(40, 55, 'Four-bit adder', 'micro')}
    ${text(595, 55, 'Carry travels ←', 'label', 'end')}
    ${wire('M40 71H599M42 280H598', 'guide')}
    ${text(38, 101, 'A', 'micro')}${text(38, 148, 'B', 'micro')}
    ${wire('M611 210H576')}${pulse('M611 210H576', .01, .15, false)}
    ${text(591, 196, bits[0].cin, 'mono', 'middle')}
    ${carry}
    ${cells}
    ${reveal(.44, .60, text(320, 382, `Sum = ${binary(dot)}₂ = ${dot}`, 'formula', 'middle'), 9)}
  `;
}

function gate(kind, x, y) {
  const andOutline = 'M-32 -24H-8C15 -24 34 -16 34 0S15 24 -8 24H-32Z';
  const orOutline = 'M-32 -24C-8 -24 19 -21 34 0C19 21 -8 24 -32 24Q-18 0 -32 -24Z';
  return `<g transform="translate(${x} ${y})">
    <path class="st-box" d="${kind === 'AND' ? andOutline : orOutline}"/>
    ${kind === 'XOR' ? wire('M-41 -24Q-26 0 -41 24') : ''}
    ${text(0, 5, kind, 'gate-label', 'middle')}
  </g>`;
}

function gates() {
  const bit = bits[2];
  const branches = [
    ['M78 92H116V108H179', bit.a, 0, .22],
    ['M78 155H143V140H179', bit.b, .03, .25],
    ['M116 92V260H179', bit.a, .13, .32],
    ['M143 155V292H179', bit.b, .17, .34],
    ['M244 124H291V101H356', bit.propagate, .19, .35],
    ['M291 124V204H356', bit.propagate, .24, .39],
    ['M78 206H321V133H356', bit.cin, .02, .36],
    ['M321 206V236H356', bit.cin, .17, .38],
    ['M244 276H455V281H483', bit.generate, .29, .47],
    ['M422 220H455V251H483', bit.transfer, .34, .52],
    ['M422 117H581', bit.sum, .40, .58],
    ['M548 266H581', bit.cout, .48, .66],
  ];
  return `
    ${text(43, 52, 'Full adder · bit 2', 'micro')}
    ${branches.map(([d, value, from, to]) => wire(d, value ? 'wire' : 'guide') + pulse(d, from, to, value === 1)).join('')}
    ${[ [116, 92, bit.a], [143, 155, bit.b], [291, 124, bit.propagate], [321, 206, bit.cin] ].map(
      ([x, y, signal]) => disc(x, y, 3.25, signal ? 'packet' : 'pin')
    ).join('')}
    ${gate('XOR', 210, 124)}${gate('AND', 210, 276)}
    ${gate('XOR', 388, 117)}${gate('AND', 388, 220)}
    ${gate('OR', 514, 266)}
    ${text(47, 87, 'A', 'micro')}${text(47, 113, bit.a, 'bit')}
    ${text(47, 149, 'B', 'micro')}${text(47, 175, bit.b, 'bit')}
    ${text(47, 201, 'Cin', 'micro')}${text(47, 227, bit.cin, 'bit')}
    ${reveal(.41, .58, text(586, 89, 'Sum', 'micro', 'middle') + disc(586, 117, 19) + text(586, 124, bit.sum, 'bit', 'middle'))}
    ${reveal(.46, .62, disc(586, 266, 20, 'focus') + text(586, 273, bit.cout, 'bit', 'middle') + text(586, 309, 'Carry', 'micro', 'middle'))}
    ${wire('M43 341H597', 'guide')}
    ${reveal(.32, .61, text(43, 378, 'Sum = A ⊕ B ⊕ Cin', 'mono') +
      text(597, 378, 'Cout = AB + (A ⊕ B)Cin', 'mono', 'end'), 7)}
  `;
}

function silicon(layout) {
  return `
    <rect x="-720" y="-560" width="2080" height="1550" class="st-die-background"/>
    ${wire('M34 39h29M34 39v28M606 39h-29M606 39v28M34 391h29M34 391v-28M606 391h-29M606 391v-28', 'dark-guide')}
    ${wire('M54 90H245M54 335H245M284 39V391', 'dark-guide')}
    ${text(55, 123, `${terms[0]} + ${terms[1]}`, 'die-mono')}
    ${text(54, 278, activation, 'die-number')}
    ${text(56, 311, `0b${binary(activation)}`, 'die-mono')}
    ${text(55, 361, 'SkyWater 130 nm', 'die-label')}
    ${text(55, 382, 'Course ASIC layout', 'die-micro')}
    ${box(308, 36, 278, 356, 'die-mat', 2)}
    <image class="st-layout-image" href="${layout}" x="323" y="46" width="248" height="336" preserveAspectRatio="xMidYMid meet"/>
  `;
}

const draw = { network, neuron, compiler, memory, pipeline, alu, ripple, gates, silicon };

export function renderArt(layout) {
  return `<svg class="stack-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"
    role="img" aria-label="Technical illustration tracing a neuron’s calculation from a neural network to a chip layout">
    <defs>
      <radialGradient id="stack-paper" cx=".48" cy=".36" r=".78">
        <stop offset="0" stop-color="#f5efe2"/><stop offset="1" stop-color="#e6e0d1"/>
      </radialGradient>
      <radialGradient id="stack-die" cx=".6" cy=".48" r=".6">
        <stop offset="0" stop-color="#2d4d3d"/><stop offset="1" stop-color="#1c3328"/>
      </radialGradient>
      <pattern id="stack-dots" width="23" height="23" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r=".62" fill="#758270" opacity=".27"/>
      </pattern>
      <clipPath id="stack-iris" clipPathUnits="userSpaceOnUse"><rect data-iris x="320" y="215" width="0" height="0"/></clipPath>
    </defs>
    ${shots.map(({id, chapter, end, iris, frame, entry, exit, caption}, index) => `
      <g data-shot="${id}" data-chapter="${chapter}" data-end="${end}" data-iris-time="${iris}"${frame ? ' data-iris-frame' : ''}
        data-entry="${entry.join(' ')}" data-exit="${exit.join(' ')}" data-caption="${escape(caption)}"${index ? ' display="none"' : ''}>
    <rect width="${width}" height="${height}" fill="url(#stack-paper)"/>
    <rect x="19" y="18" width="602" height="394" fill="url(#stack-dots)"/>
    ${wire('M22 47V22H47M593 22H618V47M22 383V408H47M593 408H618V383', 'guide')}
        <g data-plane>${draw[id](layout)}</g>
      </g>`).join('')}
    <rect class="st-iris-rim" data-iris-rim x="320" y="215" width="0" height="0" opacity="0"/>
  </svg>`;
}
