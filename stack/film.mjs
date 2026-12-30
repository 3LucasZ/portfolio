import { escape } from './art.mjs';
import { addWord, assembly, binary, computation, hex, ir, translation } from './data.mjs';

const W = 640;
const H = 430;
const { terms, dot, bits } = computation;

/* World stations along one horizontal dolly:
   S0 (x 320)   network → math → source → AST → IR → assembly
   S1 (x 960)   process address space, page walk, physical memory
   S2 (x 1600)  pipeline, ALU, four-bit adder
   S3 (x 2240)  full-adder gates, CMOS transistors
   S4 (x 2880)  physical ASIC layout */

const RX = 640;
const PX = 1280;
const GX = 1920;
const SX = 2520;

const AX = 70, AY = 150, BX = 70, BY = 280;
const NX = 320, NY = 215;
const HT = { x: 320, y: 82 }, HB = { x: 320, y: 348 };
const OT = { x: 556, y: 150 }, OB = { x: 556, y: 280 };

/* ---------- Source / IR / assembly typography ---------- */

const CODE_X = 183;
const CODE_FONT = 12.32;
const CH = CODE_FONT * 0.6;
const CODE_Y = 183;
const codeX = index => CODE_X + (index + 0.5) * CH;

const EXPR_Y = 215;
const codeTokens = {
  z: { x: codeX(4), y: CODE_Y },
  eq: { x: codeX(6), y: CODE_Y },
  two: { x: codeX(8), y: CODE_Y },
  mul: { x: codeX(9), y: CODE_Y },
  a: { x: codeX(10), y: CODE_Y },
  plus: { x: codeX(12), y: CODE_Y },
  b: { x: codeX(14), y: CODE_Y },
};

const IR_FONT = 13.44;
const IR_CW = IR_FONT * 0.57;
const asmFont = 13.44;
const asmCw = asmFont * 0.57;
const asmY = index => 150 + index * 22;

const centeredX = (length, cw) => 320 - (length * cw) / 2;
const tokenCenter = (x0, from, to, cw) => x0 + ((from + to + 1) / 2) * cw;

const irX1 = centeredX(ir[0].length, IR_CW);
const irX2 = centeredX(ir[1].length, IR_CW);
const IR = {
  t: { x: tokenCenter(irX1, 0, 1, IR_CW), y: 190 },
  shl: { x: tokenCenter(irX1, 5, 7, IR_CW), y: 190 },
  a: { x: tokenCenter(irX1, 13, 14, IR_CW), y: 190 },
  one: { x: tokenCenter(irX1, 17, 17, IR_CW), y: 190 },
  z: { x: tokenCenter(irX2, 0, 1, IR_CW), y: 217 },
  eq: { x: tokenCenter(irX2, 3, 3, IR_CW), y: 217 },
  add: { x: tokenCenter(irX2, 5, 7, IR_CW), y: 217 },
  b: { x: tokenCenter(irX2, 17, 18, IR_CW), y: 217 },
};

const asmX = assembly.map(line => centeredX(line.length, asmCw));
const ASM = {
  slli: { x: tokenCenter(asmX[0], 0, 3, asmCw), y: asmY(0) },
  t0: { x: tokenCenter(asmX[0], 5, 6, asmCw), y: asmY(0) },
  a0src: { x: tokenCenter(asmX[0], 9, 10, asmCw), y: asmY(0) },
  one: { x: tokenCenter(asmX[0], 13, 13, asmCw), y: asmY(0) },
  add: { x: tokenCenter(asmX[1], 0, 2, asmCw), y: asmY(1) },
  a0dst: { x: tokenCenter(asmX[1], 5, 6, asmCw), y: asmY(1) },
  a1: { x: tokenCenter(asmX[1], 13, 14, asmCw), y: asmY(1) },
};

const AST = {
  eq: { x: 320, y: 126 },
  z: { x: 256, y: 170 },
  plus: { x: 380, y: 170 },
  mul: { x: 332, y: 214 },
  b: { x: 424, y: 214 },
  two: { x: 294, y: 260 },
  a: { x: 350, y: 260 },
};
const NODE_R = 15.5;
const AST_EDGES = [
  ['edgeEqZ', 'eq', 'z', 12.5, 13.3],
  ['edgeEqPlus', 'eq', 'plus', 12.7, 13.5],
  ['edgePlusMul', 'plus', 'mul', 13.0, 13.8],
  ['edgePlusB', 'plus', 'b', 13.15, 13.9],
  ['edgeMulTwo', 'mul', 'two', 13.35, 14.1],
  ['edgeMulA', 'mul', 'a', 13.5, 14.2],
];

const MATH_POS = {
  weightA: { x: 246, y: EXPR_Y },
  weightB: { x: 356, y: EXPR_Y },
  dotA: { x: 266, y: EXPR_Y },
  dotB: { x: 376, y: EXPR_Y },
  inputA: { x: 285, y: EXPR_Y - 1 },
  inputB: { x: 395, y: EXPR_Y - 1 },
  neuron: { x: 320, y: EXPR_Y },
};

/* ---------- Timeline ---------- */

const T_IR = 18.0;
const T_IR_SETTLE = 19.5;
const T_ASM = 22.0;
const T_ASM_SETTLE = 23.4;
const T_RT_DEPART = 25.6;
const T_RT_ARRIVE = 28.2;
const T_WALK = 29.0;
const T_PHYS = 31.4;
const T_PROC_DEPART = 32.4;
const T_PROC_ARRIVE = 33.8;
const T_ALU_ZOOM = 35.8;
const T_ALU = 37.0;
const T_RIPPLE = 39.2;
const T_GATES_DEPART = 42.6;
const T_GATES_ARRIVE = 44.6;
const T_TZOOM = 47.0;
const T_TRANS = 47.6;
const T_SILICON_DEPART = 50.4;
const T_SILICON_ARRIVE = 52.2;
const DURATION = 54.2;

const curve = (x1, y1, x2, y2) => `M${x1} ${y1}C${x1 + 90} ${y1},${x2 - 90} ${y2},${x2} ${y2}`;
const cubicD = d => `M${d[0]} ${d[1]}C${d[2]} ${d[3]},${d[4]} ${d[5]},${d[6]} ${d[7]}`;
const shiftX = (d, dx) => d.map((v, i) => (i % 2 === 0 ? v + dx : v));
const maskSlots = (line, ranges) => {
  const chars = [...line];
  for (const [from, to] of ranges) for (let i = from; i <= to; i++) if (chars[i] !== undefined && chars[i] !== ' ') chars[i] = ' ';
  return chars.join('');
};

function edgePath(parent, child) {
  const dx = child.x - parent.x, dy = child.y - parent.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const x1 = parent.x + ux * NODE_R, y1 = parent.y + uy * NODE_R;
  const x2 = child.x - ux * NODE_R, y2 = child.y - uy * NODE_R;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/* ---------- Runtime geometry (S1, local coords) ---------- */

const RT_LINKS = {
  rtVPN1: [264, 112, 264, 112, 264, 142, 264, 142],
  rtL1L0: [318, 163, 318, 163, 340, 163, 340, 163],
  rtL0PPN: [383, 184, 383, 184, 383, 208, 383, 208],
  rtOffset: [416, 112, 432, 138, 432, 270, 416, 300],
  rtPPNPA: [383, 250, 383, 250, 383, 300, 383, 300],
};

/* ---------- Processor geometry (S2, local coords) ---------- */

const STAGES = [
  { id: 'IF', sub: 'Fetch', cx: 100 },
  { id: 'ID', sub: 'Decode', cx: 210 },
  { id: 'EX', sub: 'ALU', cx: 320 },
  { id: 'MEM', sub: 'Memory', cx: 430 },
  { id: 'WB', sub: 'Writeback', cx: 540 },
];
const STAGE_Y = 199;
const ALU_IN = {
  aluInA: [224, 152, 240, 152, 242, 166, 258, 166],
  aluInB: [224, 258, 240, 258, 242, 242, 258, 242],
  aluOut: [378, 204, 394, 204, 406, 204, 422, 204],
};
const RIP = {
  positions: [396, 324, 252, 180],
  cells: { 0: 396, 1: 324, 2: 252, 3: 180 },
  pulse0: [396, 187, 380, 187, 340, 187, 324, 187],
  pulse1: [324, 187, 300, 187, 276, 187, 252, 187],
  pulse2: [252, 187, 228, 187, 204, 187, 180, 187],
};

/* ---------- Gate geometry (S3, local coords) ---------- */

const GATE_POS = {
  xor1: { x: 210, y: 124 },
  and2: { x: 210, y: 276 },
  xor2: { x: 388, y: 117 },
  and3: { x: 388, y: 220 },
  or1: { x: 514, y: 266 },
};
const GATE_BRANCHES = [
  ['gA1', [78, 95, 120, 95, 148, 112, 178, 112], 1, 44.2, 44.55],
  ['gB1', [78, 155, 120, 155, 148, 136, 178, 136], 0, 44.25, 44.6],
  ['gA2', [78, 95, 98, 95, 104, 266, 178, 266], 1, 44.3, 44.75],
  ['gB2', [78, 155, 128, 155, 136, 286, 178, 286], 0, 44.35, 44.8],
  ['gP1', [244, 124, 292, 124, 320, 105, 356, 105], 1, 44.6, 44.95],
  ['gP2', [244, 124, 292, 124, 322, 210, 356, 210], 1, 44.65, 45.05],
  ['gC1', [78, 212, 190, 212, 244, 129, 356, 129], 1, 44.45, 44.95],
  ['gC2', [78, 212, 190, 212, 264, 230, 356, 230], 1, 44.5, 45.0],
  ['gG1', [244, 276, 330, 276, 410, 254, 482, 254], 0, 45.0, 45.35],
  ['gT1', [422, 220, 446, 220, 452, 278, 482, 278], 1, 45.05, 45.4],
  ['gS1', [422, 117, 470, 117, 520, 117, 566, 117], 0, 45.4, 45.7],
  ['gU1', [548, 266, 552, 266, 556, 266, 566, 266], 1, 45.4, 45.7],
];

/* ---------- Track builder ---------- */

function buildTracks() {
  const fadeIn = [[0, 1]];
  const tracks = {};

  tracks.network = {
    o: [[0, 1], [1.35, 1], [2.9, 0]],
  };

  const camera = {
    x: [[0, 320, 'linear'], [T_RT_DEPART, 320, 'inOut'], [T_RT_ARRIVE, 960, 'inOut'], [T_WALK, 875, 'linear'], [T_PHYS, 875, 'inOut'], [T_PROC_DEPART, 1176, 'inOut'], [T_PROC_ARRIVE, 1600, 'linear'], [T_ALU_ZOOM, 1600, 'inOut'], [T_ALU, 1598, 'linear'], [T_RIPPLE - .2, 1598, 'inOut'], [T_RIPPLE + .8, 1568, 'linear'], [T_GATES_DEPART, 1568, 'inOut'], [T_GATES_ARRIVE, 2240, 'linear'], [T_TZOOM, 2240, 'inOut'], [T_TZOOM + 1.1, 2130, 'linear'], [T_SILICON_DEPART, 2130, 'inOut'], [T_SILICON_ARRIVE, 2840, 'linear'], [DURATION, 2840]],
    y: [[0, 215, 'linear'], [7.0, 215, 'inOut'], [9.4, 197, 'inOut'], [T_RT_DEPART, 197, 'inOut'], [T_RT_ARRIVE, 215, 'linear'], [T_PROC_ARRIVE, 204, 'inOut'], [T_ALU, 204, 'linear'], [T_RIPPLE + .8, 206, 'linear'], [T_GATES_ARRIVE, 215, 'linear'], [T_TZOOM, 215, 'inOut'], [T_TZOOM + 1.1, 270, 'linear'], [T_SILICON_DEPART, 270, 'inOut'], [T_SILICON_ARRIVE, 215, 'linear'], [DURATION, 215]],
    s: [[0, 1, 'linear'], [1.25, 1.03, 'inOut'], [3.7, 2.45, 'inOut'], [7.0, 2.48, 'inOut'], [9.4, 2.15, 'inOut'], [11.8, 2.17, 'inOut'], [14.6, 2.2, 'linear'], [17.6, 2.22, 'linear'], [T_RT_DEPART, 2.22, 'inOut'], [T_RT_ARRIVE, 1.02, 'inOut'], [T_WALK, 1.55, 'linear'], [T_PHYS, 1.55, 'inOut'], [T_PROC_DEPART, 1.6, 'inOut'], [T_PROC_ARRIVE, 1.0, 'linear'], [T_ALU_ZOOM, 1.0, 'inOut'], [T_ALU, 2.3, 'linear'], [T_RIPPLE - .2, 2.3, 'inOut'], [T_RIPPLE + .8, 2.0, 'linear'], [T_GATES_DEPART, 2.0, 'inOut'], [T_GATES_ARRIVE, 1.12, 'linear'], [T_TZOOM, 1.12, 'inOut'], [T_TZOOM + 1.1, 2.1, 'linear'], [T_SILICON_DEPART, 2.1, 'inOut'], [T_SILICON_ARRIVE, 1.0, 'linear'], [DURATION, 1.0]],
  };

  const wireA0 = [94, 152, 150, 158, 228, 198, 283, 203];
  const wireB0 = [94, 278, 150, 272, 228, 232, 283, 227];
  tracks.wireA = {
    d: [
      [0, wireA0, 'linear'], [1.35, wireA0, 'inOut'], [3.7, [238, 237, 262, 237, 290, 237, 313, 237], 'inOut'],
      [7.05, [238, 237, 262, 237, 290, 237, 313, 237], 'inOut'], [9.35, [214, 195, 236, 195, 244, 195, 258, 195]], [11.9, [214, 195, 236, 195, 244, 195, 258, 195]],
    ],
    o: [[0, 0], [.45, 1], [11.9, 1], [12.9, 0]],
  };
  tracks.wireB = {
    d: [
      [0, wireB0, 'linear'], [1.35, wireB0, 'inOut'], [3.7, [327, 237, 350, 237, 378, 237, 402, 237], 'inOut'],
      [7.05, [327, 237, 350, 237, 378, 237, 402, 237], 'inOut'], [9.35, [258, 195, 272, 195, 290, 195, 306, 195]], [11.9, [258, 195, 272, 195, 290, 195, 306, 195]],
    ],
    o: [[0, 0], [.45, 1], [11.9, 1], [12.9, 0]],
  };

  tracks.flash = {
    x: [[0, NX]], y: [[0, NY]],
    s: [[0, .75], [.8, .75], [1.05, .96, 'outQuad'], [1.6, 1.75, 'outCubic']],
    o: [[0, 0], [0.8, 0], [1.05, .55, 'outQuad'], [1.6, 0]],
  };

  const tokenMove = (from, expr, code, ast, { swapStart = 2.45, swapEnd = 3.4, codeStart = 7.65, codeEnd = 8.7, astStart = 11.85, astEnd = 13.6 } = {}) => ({
    x: [[0, from.x, 'linear'], [1.25, from.x, 'inOut'], [3.7, expr.x, 'inOut'], [7.05, expr.x, 'inOut'], [9.35, code.x, 'inOut'], [astStart, code.x, 'inOut'], [astEnd, ast.x]],
    y: [[0, from.y, 'linear'], [1.25, from.y, 'inOut'], [3.7, expr.y, 'inOut'], [7.05, expr.y, 'inOut'], [9.35, code.y, 'inOut'], [astStart, code.y, 'inOut'], [astEnd, ast.y]],
    s: [[0, 1, 'linear'], [3.7, 1.02], [9.35, .44], [astStart, .44], [astEnd, .52]],
    swap: [[0, 0, 'linear'], [swapStart, 0], [swapEnd, 1]],
    code: [[0, 0, 'linear'], [codeStart, 0], [codeEnd, 1]],
    o: fadeIn,
  });

  tracks.inputA = tokenMove({ x: AX, y: AY }, MATH_POS.inputA, codeTokens.a, AST.a, { astStart: 12.3, astEnd: 13.75 });
  tracks.inputB = tokenMove({ x: BX, y: BY }, MATH_POS.inputB, codeTokens.b, AST.b, { astStart: 12.05, astEnd: 13.25 });

  tracks.weightA = {
    x: [[0, 195, 'linear'], [1.25, 195, 'inOut'], [3.7, MATH_POS.weightA.x, 'inOut'], [7.05, MATH_POS.weightA.x, 'inOut'], [9.35, codeTokens.two.x, 'inOut'], [12.25, codeTokens.two.x, 'inOut'], [13.65, AST.two.x]],
    y: [[0, 168, 'linear'], [1.25, 168, 'inOut'], [3.7, MATH_POS.weightA.y, 'inOut'], [7.05, MATH_POS.weightA.y, 'inOut'], [9.35, codeTokens.two.y, 'inOut'], [12.25, codeTokens.two.y, 'inOut'], [13.65, AST.two.y]],
    s: [[0, 1, 'linear'], [3.7, 1], [9.35, .44], [12.25, .44], [13.65, .52]],
    swap: [[0, 0, 'linear'], [2.65, 0], [3.45, 1]],
    code: [[0, 0, 'linear'], [7.6, 0], [8.6, 1]],
    o: fadeIn,
  };
  tracks.weightB = {
    x: [[0, 195, 'linear'], [1.25, 195, 'inOut'], [3.7, MATH_POS.weightB.x, 'inOut'], [7.05, MATH_POS.weightB.x, 'inOut'], [8.7, 372]],
    y: [[0, 252, 'linear'], [1.25, 252, 'inOut'], [3.7, MATH_POS.weightB.y, 'inOut'], [7.05, MATH_POS.weightB.y, 'inOut'], [8.7, 207]],
    s: [[0, 1, 'linear'], [3.7, 1], [7.05, 1], [8.7, .25]],
    swap: [[0, 0, 'linear'], [2.65, 0], [3.45, 1]],
    code: [[0, 0, 'linear'], [7.6, 0], [8.6, 1]],
    o: fadeIn,
  };

  tracks.dotA = {
    x: [[0, 266, 'linear'], [7.05, 266, 'inOut'], [9.3, codeTokens.mul.x, 'inOut'], [12.15, codeTokens.mul.x, 'inOut'], [13.35, AST.mul.x]],
    y: [[0, EXPR_Y, 'linear'], [7.05, EXPR_Y, 'inOut'], [9.3, codeTokens.mul.y, 'inOut'], [12.15, codeTokens.mul.y, 'inOut'], [13.35, AST.mul.y]],
    s: [[0, 1, 'linear'], [9.3, .44], [12.15, .44], [13.35, .52]],
    code: [[0, 0, 'linear'], [7.65, 0], [8.55, 1]],
    o: [[0, 0], [2.55, 0, 'outQuad'], [3.15, 1]],
  };
  tracks.dotB = {
    x: [[0, 376, 'linear'], [7.05, 376, 'inOut'], [8.3, 360]],
    y: [[0, EXPR_Y, 'linear'], [7.05, EXPR_Y, 'inOut'], [8.3, 210]],
    s: [[0, 1, 'linear'], [7.05, 1], [8.3, .2]],
    code: [[0, 0, 'linear'], [7.5, 0], [8.3, 1]],
    o: [[0, 0], [2.6, 0, 'outQuad'], [3.2, 1]],
  };

  tracks.codeZ = {
    x: [[0, 205, 'linear'], [7.2, 205, 'inOut'], [8.5, codeTokens.z.x, 'inOut'], [11.85, codeTokens.z.x, 'inOut'], [12.9, AST.z.x]],
    y: [[0, 190, 'linear'], [7.2, 190, 'inOut'], [8.5, codeTokens.z.y, 'inOut'], [11.85, codeTokens.z.y, 'inOut'], [12.9, AST.z.y]],
    s: [[0, .44, 'linear'], [11.85, .44], [12.9, .52]],
    code: [[0, 0, 'linear'], [7.2, 0], [8.4, 1]],
  };
  tracks.codeEq = {
    x: [[0, 214, 'linear'], [7.4, 214, 'inOut'], [8.6, codeTokens.eq.x, 'inOut'], [11.75, codeTokens.eq.x, 'inOut'], [12.6, AST.eq.x]],
    y: [[0, 196, 'linear'], [7.4, 196, 'inOut'], [8.6, codeTokens.eq.y, 'inOut'], [11.75, codeTokens.eq.y, 'inOut'], [12.6, AST.eq.y]],
    s: [[0, .44, 'linear'], [11.75, .44], [12.6, .52]],
    code: [[0, 0, 'linear'], [7.4, 0], [8.6, 1]],
  };

  tracks.neuron = {
    x: [[0, NX, 'linear'], [7.05, NX, 'inOut'], [9.35, codeTokens.plus.x, 'inOut'], [11.95, codeTokens.plus.x, 'inOut'], [13.1, AST.plus.x]],
    y: [[0, NY, 'linear'], [7.05, EXPR_Y, 'inOut'], [9.35, codeTokens.plus.y, 'inOut'], [11.95, codeTokens.plus.y, 'inOut'], [13.1, AST.plus.y]],
    s: [[0, 1, 'linear'], [1.05, 1], [1.25, 1.07, 'outQuad'], [1.55, 1.02, 'inOut'], [3.05, 1.02], [3.75, .82], [7.05, .82], [9.35, .362], [11.95, .362], [13.1, .46]],
    swap: [[0, 0, 'linear'], [3.0, 0], [3.7, 1]],
    code: [[0, 0, 'linear'], [7.7, 0], [8.7, 1]],
    o: fadeIn,
  };

  const lineFades = [
    ['lineHeader', 7.7, 8.4],
    ['lineInit', 8.1, 8.8],
    ['lineIf', 9.5, 10.1],
    ['lineReturn0', 9.8, 10.4],
    ['lineReturnZ', 10.1, 10.7],
  ];
  for (const [id, from, to] of lineFades) {
    tracks[id] = {
      o: [[0, 0, 'linear'], [from, 0], [to, .9], [11.5, .9], [12.3, .12], [13.7, 0]],
    };
  }

  for (const [id, parent, child, from, to] of AST_EDGES) {
    tracks[id] = {
      dash: [[0, 1, 'linear'], [from, 1, 'inOut'], [to, 0]],
      o: [[0, 0, 'linear'], [from, 0, 'linear'], [from + .05, 1], [18.1, 1], [18.7, 0]],
    };
  }
  const nodeAppear = [
    ['nodeEq', AST.eq, 12.2, 12.65],
    ['nodeZ', AST.z, 12.5, 12.95],
    ['nodePlus', AST.plus, 12.75, 13.2],
    ['nodeMul', AST.mul, 13.0, 13.45],
    ['nodeB', AST.b, 12.9, 13.35],
    ['nodeTwo', AST.two, 13.3, 13.75],
    ['nodeA', AST.a, 13.45, 13.9],
  ];
  for (const [id, pos, from, to] of nodeAppear) {
    tracks[id] = {
      x: [[0, pos.x]], y: [[0, pos.y]],
      s: [[0, .4, 'linear'], [from, .4, 'outCubic'], [to, 1]],
      o: [[0, 0, 'linear'], [from, 0], [to - .04, 1], [18.1, 1], [18.75, 0]],
    };
  }

  /* ---- AST → IR → assembly (same token actors) ---- */
  const extendToken = (id, irPos, asmPos, { fadeStart = T_RT_DEPART + .4, fadeEnd = T_RT_DEPART + 1.4 } = {}) => {
    const t = tracks[id];
    const lastX = t.x.at(-1)[1], lastY = t.y.at(-1)[1];
    t.x.push([T_IR, lastX, 'inOut'], [T_IR_SETTLE, irPos.x, 'inOut'], [T_ASM, irPos.x, 'inOut'], [T_ASM_SETTLE, asmPos.x, 'inOut'], [fadeStart, asmPos.x]);
    t.y.push([T_IR, lastY, 'inOut'], [T_IR_SETTLE, irPos.y, 'inOut'], [T_ASM, irPos.y, 'inOut'], [T_ASM_SETTLE, asmPos.y, 'inOut'], [fadeStart, asmPos.y]);
    t.s.push([T_IR_SETTLE, .48, 'inOut'], [T_ASM_SETTLE, .48]);
    t.ir = [[0, 0, 'linear'], [T_IR + .5, 0], [T_IR + 1.0, 1]];
    t.asm = [[0, 0, 'linear'], [T_ASM + .15, 0], [T_ASM + 1.0, 1]];
    const o = t.o || [[0, 1]];
    o.push([fadeStart, 1], [fadeEnd, 0]);
    t.o = o;
  };
  extendToken('dotA', IR.shl, ASM.slli);
  extendToken('inputA', IR.a, ASM.a0src);
  extendToken('weightA', IR.one, ASM.one);
  extendToken('codeZ', IR.z, ASM.a0dst);
  extendToken('codeEq', IR.eq, IR.eq);
  tracks.codeEq.o = [[0, 0], [.45, 1], [T_ASM + .1, 1], [T_ASM + .9, 0]];
  extendToken('neuron', IR.add, ASM.add);
  extendToken('inputB', IR.b, ASM.a1);

  tracks.tVal = {
    x: [[0, IR.t.x, 'linear'], [T_ASM, IR.t.x, 'inOut'], [T_ASM_SETTLE, ASM.t0.x, 'inOut'], [T_RT_DEPART + .4, ASM.t0.x]],
    y: [[0, IR.t.y, 'linear'], [T_ASM, IR.t.y, 'inOut'], [T_ASM_SETTLE, ASM.t0.y, 'inOut'], [T_RT_DEPART + .4, ASM.t0.y]],
    s: [[0, .48]],
    ir: [[0, 0, 'linear'], [T_IR + .5, 0], [T_IR + 1.0, 1]],
    asm: [[0, 0, 'linear'], [T_ASM + .15, 0], [T_ASM + 1.0, 1]],
    o: [[0, 0, 'linear'], [T_IR + .45, 0], [T_IR + .95, 1], [T_RT_DEPART + .4, 1], [T_RT_DEPART + 1.4, 0]],
  };

  tracks.irLine1 = { o: [[0, 0], [T_IR + .45, 0], [T_IR + 1.2, .72], [T_ASM + .7, .72], [T_ASM + 1.6, 0]] };
  tracks.irLine2 = { o: [[0, 0], [T_IR + .5, 0], [T_IR + 1.25, .72], [T_ASM + .7, .72], [T_ASM + 1.6, 0]] };
  for (let i = 0; i < assembly.length; i++) {
    tracks['asmLine' + i] = { o: [[0, 0, 'linear'], [T_ASM + .3 + i * .04, 0], [T_ASM + 1.1 + i * .04, .84], [T_RT_DEPART, .84], [T_RT_DEPART + 1.1, 0]] };
  }
  tracks.asmHighlight = { o: [[0, 0], [24.3, 0], [24.8, 1], [T_RT_DEPART, 1], [T_RT_DEPART + .8, 0]] };

  /* ---- Runtime scene (S1) ---- */
  tracks.rtScene = { o: [[0, 0, 'linear'], [T_RT_DEPART + .4, 0], [T_RT_DEPART + 1.9, 1], [T_PROC_DEPART + .4, 1], [T_PROC_DEPART + 1.6, 0]] };
  for (const [id, d] of Object.entries(RT_LINKS)) {
    tracks[id] = { d: [[0, shiftX(d, RX), 'linear']] };
  }
  tracks.rtPaGlow = { o: [[0, 0], [30.55, 0], [30.9, 1], [T_PROC_DEPART + .4, 1], [T_PROC_DEPART + 1.3, 0]] };
  tracks.rtWordGlow = { o: [[0, 0], [T_PHYS + .1, 0], [T_PHYS + .6, 1], [T_PROC_DEPART + .4, 1], [T_PROC_DEPART + 1.3, 0]] };

  /* ---- Instruction word chip (memory → pipeline) ---- */
  tracks.instrChip = {
    x: [[0, RX + 536, 'linear'], [T_PROC_DEPART, RX + 536, 'inOut'], [T_PROC_ARRIVE - .1, PX + 100, 'inOut'], [34.4, PX + 100, 'inOut'], [35.2, PX + 210, 'inOut'], [36.0, PX + 320], [T_ALU + .6, PX + 320]],
    y: [[0, 168, 'linear'], [T_PROC_DEPART, 168, 'inOut'], [T_PROC_ARRIVE - .1, 250, 'linear'], [T_ALU + .6, 250]],
    s: [[0, .82, 'linear'], [T_PROC_DEPART, .82, 'inOut'], [T_PROC_ARRIVE, .9, 'inOut'], [T_ALU, .88]],
    o: [[0, 0, 'linear'], [T_PROC_DEPART - .05, 0], [T_PROC_DEPART + .35, 1], [T_ALU + .1, 1], [T_ALU + .7, 0]],
  };
  tracks.chipWord = { o: [[0, 1, 'linear'], [34.15, 1], [34.65, 0]] };
  tracks.chipAdd = { o: [[0, 0, 'linear'], [34.15, 0], [34.65, 1]] };

  /* ---- Processor scene (S2) ---- */
  tracks.pipeScene = { o: [[0, 0, 'linear'], [T_PROC_DEPART + .4, 0], [T_PROC_ARRIVE - .1, 1], [36.4, 1], [37.3, 0]] };
  tracks.exBox = { o: [[0, 0, 'linear'], [T_PROC_DEPART + .4, 0], [T_PROC_ARRIVE - .1, 1], [T_ALU, 1], [T_ALU + .7, 0]] };
  tracks.aluScene = { o: [[0, 0, 'linear'], [T_ALU, 0], [T_ALU + .8, 1], [T_RIPPLE - .2, 1], [T_RIPPLE + .6, 0]] };
  tracks.aluResult = {
    x: [[0, 438]], y: [[0, 204]],
    s: [[0, .45, 'linear'], [38.25, .45, 'outCubic'], [38.8, 1]],
    o: [[0, 0, 'linear'], [38.25, 0], [38.55, 1]],
  };
  for (const [id, d] of Object.entries(ALU_IN)) tracks[id] = { d: [[0, shiftX(d, PX), 'linear']] };

  tracks.rippleScene = { o: [[0, 0, 'linear'], [T_RIPPLE - .1, 0], [T_RIPPLE + .8, 1], [T_GATES_DEPART + .2, 1], [T_GATES_DEPART + 1.4, 0]] };
  const sumTimes = [[0, 40.55, 40.8], [1, 40.85, 41.1], [2, 41.32, 41.57], [3, 41.66, 41.91]];
  for (const [index, from, to] of sumTimes) {
    tracks['sumBit' + index] = { o: [[0, 0], [from, 0], [to, 1]] };
  }
  tracks.ripFormula = { o: [[0, 0], [41.85, 0], [42.2, 1]] };
  tracks.ripCO0 = { o: [[0, 0], [40.6, 0], [40.85, 1]] };
  tracks.ripCO1 = { o: [[0, 0], [41.02, 0], [41.25, 1]] };
  tracks.ripCO2 = { o: [[0, 0], [41.37, 0], [41.6, 1]] };
  tracks.bit2Focus = { o: [[0, 0], [41.9, 0], [42.3, 1], [43.1, 1], [43.7, 0]] };
  for (const [id, d] of Object.entries({ ripPulse0: RIP.pulse0, ripPulse1: RIP.pulse1, ripPulse2: RIP.pulse2 })) tracks[id] = { d: [[0, shiftX(d, PX), 'linear']] };

  /* ---- Gate network (S3) ---- */
  tracks.gateScene = { o: [[0, 0, 'linear'], [T_GATES_DEPART + .4, 0], [T_GATES_ARRIVE - .1, 1], [T_TZOOM + .2, 1], [T_TZOOM + 1.0, .22], [T_TZOOM + 1.5, 0]] };
  for (const [id, d] of GATE_BRANCHES) tracks[id] = { d: [[0, shiftX(d, GX), 'linear']] };
  tracks.gateSumBit = { o: [[0, 0], [45.6, 0], [45.9, 1]] };
  tracks.gateCoutBit = { o: [[0, 0], [45.6, 0], [45.9, 1]] };
  tracks.gateFormula = { o: [[0, 0], [45.3, 0], [45.9, 1]] };
  tracks.andFocus = { o: [[0, 0], [46.4, 0], [46.8, 1], [T_TZOOM + .7, 1], [T_TZOOM + 1.2, 0]] };

  /* ---- Transistor zoom + silicon (S3/S4) ---- */
  tracks.transScene = { o: [[0, 0, 'linear'], [T_TZOOM + .5, 0], [T_TZOOM + 1.6, 1], [T_SILICON_DEPART, 1], [T_SILICON_DEPART + 1.1, 0]] };
  tracks.siliconScene = { o: [[0, 0, 'linear'], [T_SILICON_DEPART + .4, 0], [T_SILICON_ARRIVE - .1, 1]] };

  return { camera, tracks };
}

/* ---------- Spec ---------- */

const PULSE_TIMES = [
  { path: 'wireA', from: .25, to: 1.15 },
  { path: 'wireB', from: .42, to: 1.3 },
  { path: 'rtVPN1', from: 28.85, to: 29.35 },
  { path: 'rtL1L0', from: 29.35, to: 29.75 },
  { path: 'rtL0PPN', from: 29.75, to: 30.15 },
  { path: 'rtOffset', from: 29.4, to: 30.7 },
  { path: 'rtPPNPA', from: 30.0, to: 30.6 },
  { path: 'aluInA', from: 37.7, to: 38.15 },
  { path: 'aluInB', from: 37.8, to: 38.25 },
  { path: 'aluOut', from: 38.25, to: 38.6 },
  { path: 'ripPulse0', from: 40.55, to: 40.85, low: true },
  { path: 'ripPulse1', from: 41.0, to: 41.25 },
  { path: 'ripPulse2', from: 41.35, to: 41.6 },
  ...GATE_BRANCHES.map(([id, , value, from, to]) => ({ path: id, from, to, low: value === 0 })),
];
const GLINTS = [
  { x1: AST.eq.x, y1: AST.eq.y, x2: AST.plus.x, y2: AST.plus.y, from: 14.4, to: 14.85 },
  { x1: AST.plus.x, y1: AST.plus.y, x2: AST.mul.x, y2: AST.mul.y, from: 14.85, to: 15.25 },
  { x1: AST.mul.x, y1: AST.mul.y, x2: AST.a.x, y2: AST.a.y, from: 15.25, to: 15.7 },
  { x1: GX + 172, y1: 272, x2: GX + 230, y2: 272, from: 48.75, to: 49.15 },
  { x1: GX + 262, y1: 270, x2: GX + 330, y2: 270, from: 49.15, to: 49.55 },
];

const CAPTIONS = [
  { t: 0, chapter: 'Model', text: 'Two inputs feed a small network.' },
  { t: 1.35, chapter: 'Model', text: 'The camera moves into the neuron as its weighted inputs arrive.' },
  { t: 3.8, chapter: 'Model', text: 'Inside, the connections and weights become a weighted sum.' },
  { t: 6.3, chapter: 'Compiler', text: 'The same terms rearrange into a line of source code.' },
  { t: 11.65, chapter: 'Compiler', text: 'The tokens of that expression settle into a syntax tree.' },
  { t: T_IR, chapter: 'Compiler', text: 'The tree lowers into two scalar intermediate-representation instructions.' },
  { t: T_ASM, chapter: 'Compiler', text: 'Those operations become RV32I assembly instructions.' },
  { t: T_RT_DEPART, chapter: 'Runtime', text: 'Pull back: the instructions sit in a process’s address space.' },
  { t: T_WALK, chapter: 'Runtime', text: 'The MMU walks two page-table levels while the page offset stays unchanged.' },
  { t: T_PHYS, chapter: 'Runtime', text: 'The instruction word is fetched from physical memory.' },
  { t: T_PROC_ARRIVE, chapter: 'Processor', text: 'The instruction enters the pipeline and moves toward Execute.' },
  { t: T_ALU + .6, chapter: 'Processor', text: 'In Execute, the ALU adds 6 and 3, writing 9 to a0.' },
  { t: T_RIPPLE, chapter: 'Processor', text: 'Inside the ALU, a four-bit adder ripples a carry from right to left.' },
  { t: T_GATES_DEPART, chapter: 'Silicon', text: 'Zoom into bit 2: five logic gates resolve its sum and carry.' },
  { t: T_TZOOM + .5, chapter: 'Silicon', text: 'The AND gate is a CMOS NAND followed by an inverter—six transistors.' },
  { t: T_SILICON_DEPART, chapter: 'Silicon', text: 'Pull back to the routed SkyWater 130 nm ASIC layout.' },
];

const CHAPTERS = [
  { name: 'Model', t: 0, jump: 0, href: 'work/alexnet/', link: 'AlexNet study' },
  { name: 'Compiler', t: 6.3, jump: 10.6, href: 'stack/index.html#compiler', link: 'ChocoPy notes' },
  { name: 'Runtime', t: T_RT_DEPART, jump: 28.25, href: 'stack/index.html#memory', link: 'Memory notes' },
  { name: 'Processor', t: T_PROC_ARRIVE, jump: 34.25, href: 'work/risc-v/', link: 'RISC-V study' },
  { name: 'Silicon', t: T_GATES_DEPART, jump: 45.8, href: 'work/risc-v/index.html#physical-layout', link: 'ASIC layout' },
];

export function filmSpec() {
  const { camera, tracks } = buildTracks();
  return {
    duration: DURATION,
    camera,
    tracks,
    pulses: PULSE_TIMES,
    glints: GLINTS,
    captions: CAPTIONS,
    chapters: CHAPTERS,
  };
}

/* ---------- Markup ---------- */

const text = (x, y, value, cls, attrs = '') =>
  `<text class="${cls}" x="${x}" y="${y}"${attrs}>${escape(value)}</text>`;

function gateShape(kind, x, y, focus = false) {
  const andOutline = 'M-32 -24H-8C15 -24 34 -16 34 0S15 24 -8 24H-32Z';
  const orOutline = 'M-32 -24C-8 -24 19 -21 34 0C19 21 -8 24 -32 24Q-18 0 -32 -24Z';
  const cls = focus ? 'film-gate is-focus' : 'film-gate';
  return `<g transform="translate(${x} ${y})">
    <path class="${cls}" d="${kind === 'AND' ? andOutline : orOutline}"/>
    ${kind === 'XOR' ? '<path class="film-gate" d="M-41 -24Q-26 0 -41 24" fill="none"/>' : ''}
    <text class="film-gate-label" x="0" y="3" text-anchor="middle">${kind}</text>
  </g>`;
}

function fet(x, y, kind, label) {
  // Simplified vertical MOSFET: channel bar, gate plate, and a PMOS bubble.
  const pmos = kind === 'P';
  return `<g class="film-fet" transform="translate(${x} ${y})">
    <path d="M0 -14V-8M0 8V14M-5 -7V7" class="film-fet-lead"/>
    <path d="M0 -8V8" class="film-fet-channel"/>
    <path d="M-10 0H-5" class="film-fet-lead"/>
    ${pmos ? '<circle cx="-12" cy="0" r="2.2" class="film-fet-bubble"/>' : ''}
    <text x="8" y="2.6" class="film-fet-label">${label}</text>
  </g>`;
}

function markup(view) {
  const { inputs, weights } = computation;
  const layout = view.asset('projects/riscv-routed.webp');
  const bgWires = [
    curve(AX, AY, HT.x, HT.y), curve(AX, AY, HB.x, HB.y),
    curve(BX, BY, HT.x, HT.y), curve(BX, BY, HB.x, HB.y),
    curve(HT.x, HT.y, OT.x, OT.y), curve(HT.x, HT.y, OB.x, OB.y),
    curve(NX, NY, OT.x, OT.y), curve(NX, NY, OB.x, OB.y),
    curve(HB.x, HB.y, OT.x, OT.y), curve(HB.x, HB.y, OB.x, OB.y),
  ].map(d => `<path class="film-wire" d="${d}"/>`).join('');

  const bgNodes = `
    <circle class="film-node" cx="${HT.x}" cy="${HT.y}" r="13"/><circle class="film-pin" cx="${HT.x}" cy="${HT.y}" r="4"/>
    <circle class="film-node" cx="${HB.x}" cy="${HB.y}" r="13"/><circle class="film-pin" cx="${HB.x}" cy="${HB.y}" r="4"/>
    <circle class="film-node" cx="${OT.x}" cy="${OT.y}" r="16"/><circle class="film-pin" cx="${OT.x}" cy="${OT.y}" r="4"/>
    <circle class="film-node" cx="${OB.x}" cy="${OB.y}" r="16"/><circle class="film-pin" cx="${OB.x}" cy="${OB.y}" r="4"/>
    <text class="film-micro" x="${AX}" y="395" text-anchor="middle">Input</text>
    <text class="film-micro" x="${NX}" y="395" text-anchor="middle">Neuron</text>
    <text class="film-micro" x="${OT.x}" y="395" text-anchor="middle">Output</text>`;

  const weightsMarkup = `
    <g data-track="weightA" transform="translate(195 168)" style="--swap:0">
      <g class="layer-a"><text class="film-mono" font-size="13" text-anchor="middle" dominant-baseline="central">× ${weights[0]}</text></g>
      <g class="layer-b"><text class="film-math" font-size="28" text-anchor="middle" dominant-baseline="central">${weights[0]}</text></g>
      <g class="layer-c"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">${weights[0]}</text></g>
      <g class="layer-d"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">1</text></g>
      <g class="layer-e"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">1</text></g>
    </g>
    <g data-track="weightB" transform="translate(195 252)" style="--swap:0">
      <g class="layer-a"><text class="film-mono" font-size="13" text-anchor="middle" dominant-baseline="central">× ${weights[1]}</text></g>
      <g class="layer-b"><text class="film-math" font-size="28" text-anchor="middle" dominant-baseline="central">${weights[1]}</text></g>
    </g>`;

  const inputsMarkup = `
    <g data-track="inputA" transform="translate(${AX} ${AY})" style="--swap:0">
      <g class="layer-a"><circle class="film-node" r="24"/><text class="film-math" font-size="22" text-anchor="middle" dominant-baseline="central">${inputs[0]}</text></g>
      <g class="layer-b"><text class="film-var" font-size="28" text-anchor="middle" dominant-baseline="central">a</text></g>
      <g class="layer-c"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">a</text></g>
      <g class="layer-d"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">%a</text></g>
      <g class="layer-e"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">a0</text></g>
    </g>
    <g data-track="inputB" transform="translate(${BX} ${BY})" style="--swap:0">
      <g class="layer-a"><circle class="film-node" r="24"/><text class="film-math" font-size="22" text-anchor="middle" dominant-baseline="central">${inputs[1]}</text></g>
      <g class="layer-b"><text class="film-var" font-size="28" text-anchor="middle" dominant-baseline="central">b</text></g>
      <g class="layer-c"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">b</text></g>
      <g class="layer-d"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">%b</text></g>
      <g class="layer-e"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">a1</text></g>
    </g>`;

  const dotsMarkup = `
    <g data-track="dotA" transform="translate(266 ${EXPR_Y})" style="opacity:0">
      <g class="layer-b"><text class="film-math" font-size="32" text-anchor="middle" dominant-baseline="central">·</text></g>
      <g class="layer-c"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">*</text></g>
      <g class="layer-d"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">shl</text></g>
      <g class="layer-e"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">slli</text></g>
    </g>
    <g data-track="dotB" transform="translate(376 ${EXPR_Y})" style="opacity:0">
      <g class="layer-b"><text class="film-math" font-size="32" text-anchor="middle" dominant-baseline="central">·</text></g>
    </g>`;

  const neuronMarkup = `
    <g data-track="neuron" transform="translate(${NX} ${NY})" style="--swap:0">
      <g class="layer-a">
        <circle class="film-halo" r="49"/>
        <circle class="film-coin" r="36"/>
        <text class="film-math" font-size="36" text-anchor="middle" dominant-baseline="central">Σ</text>
      </g>
      <g class="layer-b"><text class="film-math" font-size="34" text-anchor="middle" dominant-baseline="central">+</text></g>
      <g class="layer-c"><text class="film-code" font-size="34" text-anchor="middle" dominant-baseline="central">+</text></g>
      <g class="layer-d"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">add</text></g>
      <g class="layer-e"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">add</text></g>
    </g>`;

  const tValMarkup = `
    <g data-track="tVal" transform="translate(${IR.t.x} ${IR.t.y})" style="opacity:0">
      <g class="layer-d"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">%t</text></g>
      <g class="layer-e"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">t0</text></g>
    </g>`;

  const sourceLines = [
    ['lineHeader', 'def neuron(a: int, b: int) -> int:', 133],
    ['lineInit', '    z: int = 0', 158],
    ['lineIf', '    if z < 0:', 208],
    ['lineReturn0', '        return 0', 233],
    ['lineReturnZ', '    return z', 258],
  ].map(([id, line, y]) =>
    `<g class="film-code-line" data-track="${id}" transform="translate(${CODE_X} ${y})"><text class="film-code" font-size="${CODE_FONT}" dominant-baseline="central" xml:space="preserve">${escape(line)}</text></g>`).join('');

  const irLines = [
    ['irLine1', maskSlots(ir[0], [[0, 1], [5, 7], [13, 14], [17, 17]]), irX1, IR.t.y],
    ['irLine2', maskSlots(ir[1], [[0, 1], [3, 3], [5, 7], [17, 18]]), irX2, IR.z.y],
  ].map(([id, line, x, y]) =>
    `<g class="film-code-line" data-track="${id}" transform="translate(${x} ${y})" style="opacity:0"><text class="film-code" font-size="${IR_FONT}" dominant-baseline="central" xml:space="preserve">${escape(line)}</text></g>`).join('');

  const asmLines = assembly.map((line, i) => {
    const masked = i === 0 ? maskSlots(line, [[0, 3], [5, 6], [9, 10], [13, 13]])
      : i === 1 ? maskSlots(line, [[0, 2], [5, 6], [13, 14]])
        : line;
    return `<g class="film-code-line" data-track="asmLine${i}" transform="translate(${asmX[i]} ${asmY(i)})" style="opacity:0"><text class="film-code" font-size="${asmFont}" dominant-baseline="central" xml:space="preserve">${escape(masked)}</text></g>`;
  }).join('');
  const asmHighlightX = asmX[1] - 10;
  const asmHighlightW = assembly[1].length * asmCw + 20;

  const codeTokensMarkup = `
    <g data-track="codeZ" transform="translate(205 190) scale(.44)">
      <g class="layer-c"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">z</text></g>
      <g class="layer-d"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">%z</text></g>
      <g class="layer-e"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">a0</text></g>
    </g>
    <g data-track="codeEq" transform="translate(214 196) scale(.44)">
      <g class="layer-c"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">=</text></g>
      <g class="layer-d"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">=</text></g>
    </g>`;

  const edgesMarkup = AST_EDGES.map(([id, parent, child]) =>
    `<path class="film-ast-edge" data-track="${id}" pathLength="1" d="${edgePath(AST[parent], AST[child])}"/>`).join('');
  const nodesMarkup = Object.entries(AST).map(([key, pos]) =>
    `<g data-track="node${key[0].toUpperCase()}${key.slice(1)}" transform="translate(${pos.x} ${pos.y}) scale(.4)" style="opacity:0"><circle class="film-ast-node" r="${NODE_R}"/></g>`).join('');

  /* S1 — runtime */
  const runtime = `<g data-track="rtScene" transform="translate(${RX} 0)" style="opacity:0">
    <text class="film-micro" x="28" y="50">Virtual address space</text>
    <rect class="film-panel" x="26" y="62" width="186" height="306" rx="2"/>
    ${[['Stack', '0x7FFFFFF0', 78], ['Heap', '0x01000000', 132], ['Data', '0x00410000', 186]].map(([name, addr, y]) => `
      <rect class="film-panel-soft" x="34" y="${y}" width="170" height="46" rx="1.5"/>
      <text class="film-mono-8" x="44" y="${y + 19}">${name}</text>
      <text class="film-mono-7 film-dim" x="44" y="${y + 34}">${addr}</text>`).join('')}
    <rect class="film-panel-soft" x="34" y="240" width="170" height="116" rx="1.5"/>
    <text class="film-mono-8" x="44" y="260">Text</text>
    <text class="film-mono-7 film-dim" x="44" y="274">0x00401000</text>
    <text class="film-mono-7 film-dim" x="48" y="295">0x00401230</text>
    <rect class="film-row" x="42" y="304" width="154" height="26" rx="1.5"/>
    <text class="film-mono-7" x="48" y="320">0x00401234</text>
    <text class="film-mono-8 film-strong" x="190" y="320" text-anchor="end">0x00B28533</text>
    <text class="film-mono-7 film-dim" x="48" y="345">add a0, t0, a1</text>

    <text class="film-micro" x="232" y="50">Sv32 address translation</text>
    <rect class="film-panel" x="230" y="62" width="210" height="306" rx="2"/>
    <rect class="film-chip" x="232" y="78" width="64" height="34" rx="1.5"/>
    <rect class="film-chip" x="296" y="78" width="64" height="34" rx="1.5"/>
    <rect class="film-chip" x="360" y="78" width="78" height="34" rx="1.5"/>
    <text class="film-ui-tiny" x="264" y="91" text-anchor="middle">VPN1</text>
    <text class="film-mono-8" x="264" y="105" text-anchor="middle">0x${hex(translation.vpn1, 3)}</text>
    <text class="film-ui-tiny" x="328" y="91" text-anchor="middle">VPN0</text>
    <text class="film-mono-8" x="328" y="105" text-anchor="middle">0x${hex(translation.vpn0, 3)}</text>
    <text class="film-ui-tiny" x="399" y="91" text-anchor="middle">Offset</text>
    <text class="film-mono-8" x="399" y="105" text-anchor="middle">0x${hex(translation.offset, 3)}</text>
    <rect class="film-panel-soft" x="232" y="142" width="86" height="42" rx="1.5"/>
    <text class="film-mono-8" x="275" y="167" text-anchor="middle">L1 [${hex(translation.vpn1, 3)}]</text>
    <rect class="film-panel-soft" x="340" y="142" width="86" height="42" rx="1.5"/>
    <text class="film-mono-8" x="383" y="167" text-anchor="middle">L0 [${hex(translation.vpn0, 3)}]</text>
    <rect class="film-panel-soft" x="340" y="208" width="86" height="42" rx="1.5"/>
    <text class="film-ui-tiny" x="383" y="223" text-anchor="middle">PPN</text>
    <text class="film-mono-8" x="383" y="239" text-anchor="middle">0x${hex(translation.frame, 5)}</text>
    <rect class="film-panel-soft" x="232" y="300" width="206" height="40" rx="1.5"/>
    <text class="film-ui-tiny" x="242" y="314">Physical address</text>
    <text class="film-mono-9 film-strong" x="242" y="331">0x${hex(translation.physical, 8)}</text>
    ${Object.values(RT_LINKS).map(d => `<path class="film-link" d="${cubicD(d)}"/>`).join('')}

    <text class="film-micro" x="458" y="50">Physical memory</text>
    <rect class="film-panel" x="456" y="62" width="158" height="306" rx="2"/>
    <text class="film-mono-8" x="468" y="92">Frame 0x${hex(translation.frame, 5)}</text>
    <text class="film-mono-7 film-dim" x="468" y="128">0x${hex(translation.physical - 4, 8)}</text>
    <text class="film-mono-7 film-dim" x="468" y="140">0x00000013</text>
    <rect class="film-row" x="464" y="150" width="142" height="42" rx="1.5"/>
    <text class="film-mono-7" x="472" y="166">0x${hex(translation.physical, 8)}</text>
    <text class="film-mono-9 film-strong" x="472" y="183">0x${hex(addWord, 8)}</text>
    <text class="film-mono-7 film-dim" x="468" y="218">0x${hex(translation.physical + 4, 8)}</text>
    <text class="film-mono-7 film-dim" x="468" y="230">0x00008067</text>
    <text class="film-mono-7 film-dim" x="468" y="256">0x${hex(translation.physical + 8, 8)}</text>
    <text class="film-mono-7 film-dim" x="468" y="268">0x00000000</text>
  </g>
  <g transform="translate(${RX} 0)"><rect class="film-focus-ring" data-track="rtWordGlow" x="462" y="148" width="146" height="46" rx="2" style="opacity:0"/></g>
  <g transform="translate(${RX} 0)"><rect class="film-focus-ring" data-track="rtPaGlow" x="230" y="298" width="210" height="44" rx="2" style="opacity:0"/></g>`;

  /* instruction chip */
  const chip = `<g data-track="instrChip" transform="translate(${RX + 536} 168) scale(.82)" style="opacity:0">
    <rect class="film-chip-card" x="-48" y="-13" width="96" height="26" rx="13"/>
    <g data-track="chipWord"><text class="film-mono-8" x="0" y="2.8" text-anchor="middle" dominant-baseline="central">0x${hex(addWord, 8)}</text></g>
    <g data-track="chipAdd"><text class="film-code-chip" x="0" y="3" text-anchor="middle" dominant-baseline="central">ADD</text></g>
  </g>`;

  /* S2 — pipeline, ALU, ripple */
  const stageBox = ({ id, sub, cx }) => `<g>
      <rect class="film-stage" x="${cx - 43}" y="166" width="86" height="66" rx="2.5"/>
      <text class="film-stage-name" x="${cx}" y="194" text-anchor="middle">${id}</text>
      <text class="film-stage-sub" x="${cx}" y="213" text-anchor="middle">${sub}</text>
    </g>`;
  const pipeline = `<g data-track="pipeScene" transform="translate(${PX} 0)" style="opacity:0">
    <text class="film-micro" x="58" y="108">Instruction word</text>
    <text class="film-mono-9" x="58" y="128">0x${hex(addWord, 8)} · add a0, t0, a1</text>
    <text class="film-micro" x="582" y="108" text-anchor="end">RV32I</text>
    <path class="film-wire" d="M143 199H167M253 199H277M363 199H387M473 199H497"/>
    <path class="film-guide" d="M57 250H583"/>
    ${STAGES.filter(s => s.id !== 'EX').map(stageBox).join('')}
    <path class="film-guide" d="M170 290C190 290 200 270 210 234M451 286V234"/>
    <rect class="film-panel-soft" x="58" y="286" width="112" height="34" rx="1.5"/>
    <text class="film-ui-tiny" x="114" y="299" text-anchor="middle">Registers</text>
    <text class="film-mono-7" x="114" y="311" text-anchor="middle">t0 = 6  a1 = 3</text>
    <rect class="film-panel-soft" x="392" y="286" width="118" height="34" rx="1.5"/>
    <text class="film-ui-tiny" x="451" y="299" text-anchor="middle">D-cache</text>
    <text class="film-mono-7 film-dim" x="451" y="311" text-anchor="middle">bypassed</text>
    <text class="film-micro" x="58" y="372">Five-stage pipeline</text>
  </g>
  <g data-track="exBox" transform="translate(${PX} 0)" style="opacity:0">
    <rect class="film-stage is-focus" x="277" y="166" width="86" height="66" rx="2.5"/>
    <text class="film-stage-name is-light" x="320" y="194" text-anchor="middle">EX</text>
    <text class="film-stage-sub is-light" x="320" y="213" text-anchor="middle">ALU</text>
  </g>`;

  const alu = `<g data-track="aluScene" transform="translate(${PX} 0)" style="opacity:0">
    <path class="film-alu" d="M258 132L378 168V238L258 274V242L274 204 258 166Z"/>
    <text class="film-alu-tag" x="318" y="184" text-anchor="middle">ADD</text>
    <text class="film-alu-plus" x="316" y="228" text-anchor="middle">+</text>
    <path class="film-wire" d="M224 152C240 152 242 166 258 166M224 258C240 258 242 242 258 242M378 204H422"/>
    <circle class="film-node" cx="208" cy="152" r="16"/>
    <text class="film-math film-num" x="208" y="153" text-anchor="middle" dominant-baseline="central">${terms[0]}</text>
    <text class="film-ui-tag" x="208" y="126" text-anchor="middle">t0</text>
    <circle class="film-node" cx="208" cy="258" r="16"/>
    <text class="film-math film-num" x="208" y="259" text-anchor="middle" dominant-baseline="central">${terms[1]}</text>
    <text class="film-ui-tag" x="208" y="292" text-anchor="middle">a1</text>
    <g data-track="aluResult" transform="translate(438 204) scale(.45)" style="opacity:0">
      <circle class="film-node is-focus" r="16"/>
      <text class="film-math film-num" x="0" y="1" text-anchor="middle" dominant-baseline="central">${dot}</text>
    </g>
    <text class="film-ui-tag" x="438" y="238" text-anchor="middle">a0</text>
  </g>`;

  const rippleCells = bits.map((bit, index) => {
    const x = RIP.positions[index];
    return `<g>
      <rect class="film-adder-cell" x="${x - 28}" y="154" width="56" height="66" rx="2"/>
      <text class="film-math film-plus-cell" x="${x}" y="208" text-anchor="middle">+</text>
      <text class="film-bit" x="${x}" y="127" text-anchor="middle">${bit.a}</text>
      <text class="film-bit" x="${x}" y="145" text-anchor="middle">${bit.b}</text>
      <g data-track="sumBit${index}" style="opacity:0"><text class="film-sum-bit" x="${x}" y="250" text-anchor="middle">${bit.sum}</text></g>
    </g>`;
  }).join('');
  const rippleCarries = [
    { x: 360, value: bits[0].cout, from: 40.6, to: 40.85, track: 'ripCO0' },
    { x: 288, value: bits[1].cout, from: 41.02, to: 41.25, track: 'ripCO1' },
    { x: 216, value: bits[2].cout, from: 41.37, to: 41.6, track: 'ripCO2' },
  ].map(({ x, value, from, to, track }) =>
    `<g data-track="${track}" style="opacity:0"><text class="film-carry" x="${x}" y="181" text-anchor="middle">${value}</text></g>`).join('');
  const ripple = `<g data-track="rippleScene" transform="translate(${PX} 0)" style="opacity:0">
    <text class="film-micro" x="140" y="116">4-bit adder · bit 3 → bit 0</text>
    <text class="film-ui-tag" x="138" y="127" text-anchor="middle">A</text>
    <text class="film-ui-tag" x="138" y="145" text-anchor="middle">B</text>
    <path class="film-wire" d="M368 187H352M296 187H280M224 187H208M448 187H424"/>
    ${rippleCells}${rippleCarries}
    <g data-track="bit2Focus" style="opacity:0"><rect class="film-focus-ring" x="218" y="148" width="68" height="78" rx="2.5" fill="none"/></g>
    <text class="film-mono-9" data-track="ripFormula" x="288" y="282" text-anchor="middle" style="opacity:0">${binary(terms[0])} + ${binary(terms[1])} = ${binary(dot)}</text>
  </g>`;

  /* S3 — gates */
  const bit2 = bits[2];
  const gateWires = GATE_BRANCHES.map(([id, d, value]) => `<path class="film-signal ${value ? 'is-high' : 'is-low'}" d="${cubicD(d)}"/>`).join('');
  const gates = `<g data-track="gateScene" transform="translate(${GX} 0)" style="opacity:0">
    <text class="film-micro" x="42" y="54">Full adder · bit 2</text>
    <text class="film-ui-tag" x="42" y="84">A</text>
    <text class="film-bit film-bit-sm" x="42" y="101">${bit2.a}</text>
    <text class="film-ui-tag" x="42" y="145">B</text>
    <text class="film-bit film-bit-sm" x="42" y="162">${bit2.b}</text>
    <text class="film-ui-tag" x="42" y="199">Cin</text>
    <text class="film-bit film-bit-sm" x="42" y="216">${bit2.cin}</text>
    ${gateWires}
    ${gateShape('XOR', GATE_POS.xor1.x, GATE_POS.xor1.y)}
    ${gateShape('AND', GATE_POS.and2.x, GATE_POS.and2.y)}
    ${gateShape('XOR', GATE_POS.xor2.x, GATE_POS.xor2.y)}
    ${gateShape('AND', GATE_POS.and3.x, GATE_POS.and3.y)}
    ${gateShape('OR', GATE_POS.or1.x, GATE_POS.or1.y)}
    <text class="film-ui-tag" x="586" y="86" text-anchor="middle">Sum</text>
    <circle class="film-node" cx="586" cy="117" r="19"/>
    <g data-track="gateSumBit" style="opacity:0"><text class="film-bit" x="586" y="123" text-anchor="middle">${bit2.sum}</text></g>
    <text class="film-ui-tag" x="586" y="311" text-anchor="middle">Carry</text>
    <circle class="film-node is-focus" cx="586" cy="266" r="19"/>
    <g data-track="gateCoutBit" style="opacity:0"><text class="film-bit" x="586" y="272" text-anchor="middle">${bit2.cout}</text></g>
    <g data-track="gateFormula" style="opacity:0">
      <text class="film-mono-9" x="43" y="386">Sum = A ⊕ B ⊕ Cin</text>
      <text class="film-mono-9" x="597" y="386" text-anchor="end">Cout = AB + (A ⊕ B)Cin</text>
    </g>
  </g>
  <g data-track="andFocus" transform="translate(${GX} 0)" style="opacity:0">
    <rect class="film-focus-ring" x="168" y="242" width="86" height="68" rx="2.5" fill="none"/>
  </g>`;

  /* S3 — transistors */
  const transistors = `<g data-track="transScene" transform="translate(${GX} 0)" style="opacity:0">
    <text class="film-ui-tag" x="104" y="194">VDD</text>
    <text class="film-ui-tag" x="104" y="366">GND</text>
    <text class="film-ui-tag" x="64" y="231">A 1</text>
    <text class="film-ui-tag" x="64" y="247">B 0</text>
    <text class="film-trans-title" x="210" y="174" text-anchor="middle">AND = NAND + inverter</text>
    <path class="film-trans-rail" d="M108 202H310M108 352H310"/>
    <path class="film-trans-wire" d="M150 202V216M194 202V232M150 244V272M194 260V272M172 272V282M172 310V312M172 340V352"/>
    <path class="film-trans-wire" d="M262 250V270H332M262 290V270"/>
    <path class="film-trans-wire" d="M172 272H230V236H242M230 272V304H242"/>
    ${fet(150, 230, 'P', 'P1')}${fet(194, 246, 'P', 'P2')}
    ${fet(172, 296, 'N', 'N1')}${fet(172, 326, 'N', 'N2')}
    ${fet(262, 236, 'P', 'P3')}${fet(262, 304, 'N', 'N3')}
    <path class="film-trans-wire" d="M86 230H136M86 246H180M86 230H118V296H152M86 246H104V326H152"/>
    <circle class="film-junction" cx="150" cy="272" r="2.4"/><circle class="film-junction" cx="172" cy="272" r="2.4"/><circle class="film-junction" cx="230" cy="272" r="2.4"/><circle class="film-junction" cx="262" cy="270" r="2.4"/>
    <text class="film-ui-tag" x="238" y="262">X</text>
    <text class="film-ui-tag" x="334" y="266">OUT</text>
    <text class="film-ui-tiny" x="112" y="286">series</text>
    <text class="film-ui-tiny" x="204" y="214">parallel</text>
  </g>`;

  /* S4 — silicon */
  const silicon = `<g data-track="siliconScene" transform="translate(${SX} 0)" style="opacity:0">
    <rect class="film-die" x="58" y="28" width="524" height="374" rx="3"/>
    <rect class="film-die-grid" x="58" y="28" width="524" height="374" rx="3"/>
    <path class="film-die-guide" d="M84 60h22M84 60v22M556 60h-22M556 60v22M84 370h22M84 370v-22M556 370h-22M556 370v-22"/>
    <text class="film-die-micro" x="92" y="88">Final result</text>
    <text class="film-die-mono" x="92" y="118">${terms[0]} + ${terms[1]}</text>
    <text class="film-die-number" x="92" y="198">${dot}</text>
    <text class="film-die-mono" x="94" y="226">0b${binary(dot)}</text>
    <text class="film-die-label" x="92" y="280">SkyWater 130 nm</text>
    <text class="film-die-micro" x="92" y="300">Course ASIC layout</text>
    <text class="film-die-micro" x="92" y="318">Routed · Innovus</text>
    <rect class="film-die-frame" x="286" y="44" width="272" height="342" rx="2"/>
    <image href="${layout}" x="298" y="52" width="248" height="326" preserveAspectRatio="xMidYMid meet" class="film-layout"/>
    <text class="film-die-micro" x="92" y="378">One calculation, from neuron to silicon</text>
  </g>`;

  const pulseMarkup = PULSE_TIMES.map(pulse =>
    `<circle class="film-pulse${pulse.low ? ' is-low' : ''}" data-pulse="${pulse.path}" r="3.1" style="opacity:0"/>`).join('');
  const glintMarkup = GLINTS.map((_, i) => `<circle class="film-glint" data-glint="${i}" r="3" style="opacity:0"/>`).join('');

  return `<svg class="film-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Continuous animated illustration: one calculation travels from a neuron through math, source code, a syntax tree, intermediate representation, RISC-V assembly, virtual and physical memory, a processor pipeline, an ALU adder, logic gates, CMOS transistors, and an ASIC layout.">
    <defs>
      <pattern id="film-die-grid" width="25" height="25" patternUnits="userSpaceOnUse">
        <path d="M25 0H0V25" fill="none" stroke="#adc8a51c" stroke-width="1"/>
      </pattern>
    </defs>
    <g data-track="camera">
      <g data-track="network" class="film-network" style="opacity:0">${bgWires}${bgNodes}</g>
      <path data-track="wireA" class="film-focus-wire" d="M94 152C150 158,228 198,283 203"/>
      <path data-track="wireB" class="film-focus-wire" d="M94 278C150 272,228 232,283 227"/>
      ${sourceLines}
      <rect class="film-asm-highlight" data-track="asmHighlight" x="${asmHighlightX}" y="${asmY(1) - 11}" width="${asmHighlightW}" height="22" rx="2" style="opacity:0"/>
      ${irLines}
      ${asmLines}
      ${edgesMarkup}
      ${nodesMarkup}
      ${weightsMarkup}
      ${inputsMarkup}
      ${dotsMarkup}
      ${codeTokensMarkup}
      ${neuronMarkup}
      ${tValMarkup}
      ${runtime}
      ${pipeline}
      ${alu}
      ${ripple}
      ${gates}
      ${transistors}
      ${silicon}
      ${chip}
      ${pulseMarkup}
      ${glintMarkup}
    </g>
  </svg>`;
}

/* ---------- Hero + standalone page ---------- */

function chapterHref(view, chapter, standalone) {
  if (standalone && chapter.href.startsWith('stack/index.html#')) return view.href(chapter.href.slice('stack/index.html'.length));
  return view.href(chapter.href);
}

export function filmTour(view, { standalone = false } = {}) {
  const spec = filmSpec();
  const json = JSON.stringify(spec).replace(/</g, '\\u003c');
  return `<figure class="stack-film stack-film--hero" data-stack-film>
    <div class="film-viewport">${markup(view)}</div>
    <div class="film-controls" data-film-controls hidden>
      <input class="film-range" data-film-range aria-label="Timeline position" type="range" min="0" max="${spec.duration}" step="0.02" value="0">
      <div class="film-control-row">
        <div class="film-beats" role="group" aria-label="Follow the computation">
          ${spec.chapters.map((chapter, index) => `${index ? '<span class="film-sep" aria-hidden="true">›</span>' : ''}<button type="button" data-film-jump="${chapter.jump}" data-film-chapter-link="${chapterHref(view, chapter, standalone)}" data-film-link-label="${escape(chapter.link)}">${escape(chapter.name)}</button>`).join('')}
        </div>
        <div class="film-transport" role="group" aria-label="Playback">
          <button type="button" data-film-play aria-label="Play animation" title="Play animation">
            <svg aria-hidden="true" viewBox="0 0 20 20"><path class="film-play-icon" d="m7 4 9 6-9 6Z"/><path class="film-pause-icon" d="M7 5v10m6-10v10"/></svg>
          </button>
          <button type="button" data-film-replay aria-label="Replay from the beginning" title="Replay from the beginning">
            <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 8a6.2 6.2 0 1 1-.03 4.7M4 8V3.7M4 8h4.3"/></svg>
          </button>
        </div>
      </div>
    </div>
    <figcaption class="film-caption">
      <span class="film-chapter" data-film-chapter>${escape(spec.captions[0].chapter)}</span>
      <p data-film-caption>${escape(spec.captions[0].text)}</p>
      <a class="text-link" data-film-link href="${chapterHref(view, spec.chapters[0], standalone)}" hidden><span>${escape(spec.chapters[0].link)}</span><span class="arrow" aria-hidden="true">↗</span></a>
      ${view.ref(standalone ? '#calculation' : 'stack/', 'Read the walkthrough', 'text-link stack-fallback', '↗')}
    </figcaption>
    <script type="application/json" data-film-spec>${json}</script>
  </figure>`;
}

export function filmPage(view) {
  const spec = filmSpec();
  const json = JSON.stringify(spec).replace(/</g, '\\u003c');
  return `<main id="main" class="wrap film-page">
    <header class="film-intro">
      <p class="eyebrow">One continuous shot</p>
      <h1>One calculation, <em>from neuron to silicon</em></h1>
      <p class="film-lede">A single calculation stays on screen as the camera moves through a neuron, a compiler, a process address space, a processor pipeline, logic gates, transistors, and the routed layout of a SkyWater 130 nm chip.</p>
    </header>
    <figure class="stack-film" data-stack-film>
      <div class="film-viewport">${markup(view)}</div>
      <div class="film-controls" data-film-controls hidden>
        <input class="film-range" data-film-range aria-label="Timeline position" type="range" min="0" max="${spec.duration}" step="0.02" value="0">
        <div class="film-control-row">
          <div class="film-beats" role="group" aria-label="Follow the computation">
            ${spec.chapters.map((chapter, index) => `${index ? '<span class="film-sep" aria-hidden="true">›</span>' : ''}<button type="button" data-film-jump="${chapter.jump}" data-film-chapter-link="${chapterHref(view, chapter, false)}" data-film-link-label="${escape(chapter.link)}">${escape(chapter.name)}</button>`).join('')}
          </div>
          <div class="film-transport" role="group" aria-label="Playback">
            <button type="button" data-film-play aria-label="Play animation" title="Play animation">
              <svg aria-hidden="true" viewBox="0 0 20 20"><path class="film-play-icon" d="m7 4 9 6-9 6Z"/><path class="film-pause-icon" d="M7 5v10m6-10v10"/></svg>
            </button>
            <button type="button" data-film-replay aria-label="Replay from the beginning" title="Replay from the beginning">
              <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 8a6.2 6.2 0 1 1-.03 4.7M4 8V3.7M4 8h4.3"/></svg>
            </button>
          </div>
        </div>
      </div>
      <figcaption class="film-caption">
        <span class="film-chapter" data-film-chapter>${escape(spec.captions[0].chapter)}</span>
        <p data-film-caption>${escape(spec.captions[0].text)}</p>
        <a class="text-link" data-film-link href="${chapterHref(view, spec.chapters[0], false)}" hidden><span>${escape(spec.chapters[0].link)}</span><span class="arrow" aria-hidden="true">↗</span></a>
      </figcaption>
      <script type="application/json" data-film-spec>${json}</script>
    </figure>
  </main>`;
}

export const filmChapters = CHAPTERS;
