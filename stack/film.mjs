import { escape } from './art.mjs';
import { addWord, assembly, binary, computation, hex, ir, translation } from './data.mjs';

const W = 640;
const H = 430;
const { terms, dot, bits } = computation;

/* World stations along one horizontal dolly:
   S0 (x 320)   network → math → source → AST → IR → assembly
   S1 (x 960)   OS schedules process and establishes its address space
   S2 (x 1600)  CPU fetch and virtual address generation
   S3 (x 2240)  MMU TLB lookup, translation, physical memory access
   S4 (x 2880)  ALU and four-bit adder
   S5 (x 3520)  full-adder gates, CMOS transistors */

const RX = 640;
const PX = 1280;
const MX = 1920;
const EX = 2560;
const GX = 3200;

/* First slide: four input nodes → two hidden layers of five → two outputs.
   The zoom target is the middle node of the second hidden layer. */
const NET_LAYERS = [
  { x: 72, ys: [116, 182, 248, 314], r: 10.5 },
  { x: 206, ys: [74, 144, 215, 286, 357], r: 10.5 },
  { x: 320, ys: [74, 144, 215, 286, 357], r: 10.5 },
  { x: 548, ys: [182, 248], r: 11 },
];
const AX = 206, AY = 144, BX = 206, BY = 286;
const NX = 320, NY = 215;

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
  ['edgeEqZ', 'eq', 'z', 12.45, 12.85],
  ['edgeEqPlus', 'eq', 'plus', 12.55, 12.95],
  ['edgePlusMul', 'plus', 'mul', 12.75, 13.15],
  ['edgePlusB', 'plus', 'b', 12.85, 13.25],
  ['edgeMulTwo', 'mul', 'two', 13.05, 13.45],
  ['edgeMulA', 'mul', 'a', 13.15, 13.55],
];

const WIRE_A = [215, 150, 248, 170, 280, 190, 311, 209];
const WIRE_B = [215, 280, 248, 260, 280, 240, 311, 221];
const MATH_UNDERLINE_A = [238, 237, 262, 237, 290, 237, 313, 237];
const MATH_UNDERLINE_B = [327, 237, 350, 237, 378, 237, 402, 237];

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

const T_ZOOM_END = 3.3;
const T_SRC_MOVE = 6.95;
const T_SRC_SETTLE = 7.6;
const T_AST_MOVE = 11.9;
const T_AST_SETTLE = 12.55;
const T_IR = 18.0;
const T_IR_SETTLE = 18.6;
const T_ASM = 22.0;
const T_ASM_SETTLE = 22.6;
const T_OS_DEPART = 25.6;
const T_OS_ARRIVE = 28.2;
const T_CPU_DEPART = 32.4;
const T_CPU_ARRIVE = 33.8;
const T_MMU_DEPART = 35.4;
const T_MMU_ARRIVE = 36.8;
const T_TLB = 37.9;
const T_PHYS = 39.8;
const T_EXEC_DEPART = 42.4;
const T_EXEC_ARRIVE = 43.8;
const T_ALU_ZOOM = 45.8;
const T_ALU = 47.0;
const T_RIPPLE = 49.2;
const T_GATES_DEPART = 52.6;
const T_GATES_ARRIVE = 54.1;
const T_TZOOM = 57.0;
const T_TRANS = 58.0;
const DURATION = 60.4;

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

/* ---------- OS and MMU geometry (local coords) ---------- */

const OS_LINKS = {
  osSched: [119, 176, 119, 186, 119, 196, 119, 206],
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
  ['gA1', [78, 95, 120, 95, 148, 112, 178, 112], 1, 54.5, 54.85],
  ['gB1', [78, 155, 120, 155, 148, 136, 178, 136], 0, 54.55, 54.9],
  ['gA2', [78, 95, 98, 95, 104, 266, 178, 266], 1, 54.6, 55.05],
  ['gB2', [78, 155, 128, 155, 136, 286, 178, 286], 0, 54.65, 55.1],
  ['gP1', [244, 124, 292, 124, 320, 105, 356, 105], 1, 54.9, 55.25],
  ['gP2', [244, 124, 292, 124, 322, 210, 356, 210], 1, 54.95, 55.35],
  ['gC1', [78, 212, 190, 212, 244, 129, 356, 129], 1, 54.75, 55.25],
  ['gC2', [78, 212, 190, 212, 264, 230, 356, 230], 1, 54.8, 55.3],
  ['gG1', [244, 276, 330, 276, 410, 254, 482, 254], 0, 55.3, 55.65],
  ['gT1', [422, 220, 446, 220, 452, 278, 482, 278], 1, 55.35, 55.7],
  ['gS1', [422, 117, 470, 117, 520, 117, 566, 117], 0, 55.7, 56.0],
  ['gU1', [548, 266, 552, 266, 556, 266, 566, 266], 1, 55.7, 56.0],
];

/* ---------- Track builder ---------- */

function buildTracks() {
  /* Every channel is an explicit list of [time, value, ease] keyframes.
     The ease describes the move into that key; repeating the previous value
     at the start of a transition creates an exact hold, so nothing drifts
     between beats. Moves use a single eased window with a known start and end. */
  const chain = (values, moves, ease = 'inOut') => {
    const keys = [[0, values[0], 'linear']];
    for (let i = 1; i < values.length; i++) {
      const [start, end] = moves[i - 1];
      keys.push([start, values[i - 1], 'linear'], [end, values[i], ease]);
    }
    return keys;
  };

  const tracks = {};

  /* Camera: one dolly. Holds are exact station framings; pans/zooms happen only
     in the declared windows between them. */
  const camera = {
    x: [
      [0, 320, 'linear'],
      [T_OS_DEPART, 320, 'linear'], [T_OS_ARRIVE, 960, 'inOut'],
      [T_CPU_DEPART, 960, 'linear'], [T_CPU_ARRIVE, 1600, 'inOut'],
      [T_MMU_DEPART, 1600, 'linear'], [T_MMU_ARRIVE, 2240, 'inOut'],
      [T_EXEC_DEPART, 2240, 'linear'], [T_EXEC_ARRIVE, EX + 320, 'inOut'],
      [T_ALU_ZOOM, EX + 320, 'linear'], [T_ALU, EX + 318, 'inOut'],
      [T_RIPPLE - .2, EX + 318, 'linear'], [T_RIPPLE + .6, EX + 300, 'inOut'],
      [T_GATES_DEPART, EX + 300, 'linear'], [T_GATES_ARRIVE, GX + 320, 'inOut'],
      [T_TZOOM, GX + 320, 'linear'], [T_TRANS, GX + 210, 'inOut'],
      [DURATION, GX + 210, 'linear'],
    ],
    y: [
      [0, 215, 'linear'],
      [1.25, 215, 'linear'], [T_ZOOM_END, 197, 'inOut'],
      [T_OS_DEPART, 197, 'linear'], [T_OS_ARRIVE, 215, 'inOut'],
      [T_CPU_DEPART, 215, 'linear'], [T_CPU_ARRIVE, 204, 'inOut'],
      [T_MMU_DEPART, 204, 'linear'], [T_MMU_ARRIVE, 215, 'inOut'],
      [T_MMU_ARRIVE + .35, 215, 'linear'], [T_TLB, 203, 'inOut'],
      [T_PHYS - .15, 203, 'linear'], [T_PHYS + .35, 202, 'inOut'],
      [T_EXEC_DEPART, 202, 'linear'], [T_EXEC_ARRIVE, 204, 'inOut'],
      [T_RIPPLE - .2, 204, 'linear'], [T_RIPPLE + .6, 196, 'inOut'],
      [T_GATES_DEPART, 196, 'linear'], [T_GATES_ARRIVE, 215, 'inOut'],
      [T_TZOOM, 215, 'linear'], [T_TRANS, 270, 'inOut'],
      [DURATION, 270, 'linear'],
    ],
    s: [
      [0, 1, 'linear'],
      [1.25, 1, 'linear'], [T_ZOOM_END, 2.2, 'inOut'],
      [T_OS_DEPART, 2.2, 'linear'], [T_OS_ARRIVE, 1, 'inOut'],
      [T_MMU_DEPART, 1, 'linear'], [T_MMU_ARRIVE, 1, 'inOut'],
      [T_MMU_ARRIVE + .35, 1, 'linear'], [T_TLB, 1.28, 'inOut'],
      [T_PHYS - .15, 1.28, 'linear'], [T_PHYS + .35, 1.31, 'inOut'],
      [T_EXEC_DEPART, 1.31, 'linear'], [T_EXEC_ARRIVE, 1, 'inOut'],
      [T_ALU_ZOOM, 1, 'linear'], [T_ALU, 2.3, 'inOut'],
      [T_RIPPLE - .2, 2.3, 'linear'], [T_RIPPLE + .6, 2, 'inOut'],
      [T_GATES_DEPART, 2, 'linear'], [T_GATES_ARRIVE, 1.12, 'inOut'],
      [T_TZOOM, 1.12, 'linear'], [T_TRANS, 2.1, 'inOut'],
      [DURATION, 2.1, 'linear'],
    ],
  };

  /* ---- S0: neural network → weighted sum → source → AST → IR → RV32I ---- */

  const fadeOutAtEnd = [[0, 1, 'linear'], [T_OS_DEPART, 1, 'linear'], [T_OS_DEPART + .3, 0, 'linear']];
  const codeVar = [[0, 0, 'linear'], [T_SRC_MOVE, 0, 'linear'], [T_SRC_MOVE + .3, 1, 'linear']];
  const irVar = [[0, 0, 'linear'], [T_IR, 0, 'linear'], [T_IR + .3, 1, 'linear']];
  const asmVar = [[0, 0, 'linear'], [T_ASM, 0, 'linear'], [T_ASM + .3, 1, 'linear']];
  const swapWindow = start => [[0, 0, 'linear'], [start, 0, 'linear'], [start + .25, 1, 'linear']];

  const token = (stages, moves, extra = {}) => ({
    x: chain(stages.map(stage => stage[0]), moves),
    y: chain(stages.map(stage => stage[1]), moves),
    s: chain(stages.map(stage => stage[2]), moves),
    ...extra,
  });
  const at = (point, scale) => [point.x, point.y, scale];
  const SOURCE = point => [point.x, point.y, .44];
  const TREE = point => [point.x, point.y, .52];
  const IR_STAGE = point => [point.x, point.y, .48];
  const ASM_STAGE = point => [point.x, point.y, .48];
  const TO_SRC = [T_SRC_MOVE, T_SRC_SETTLE];
  const TO_AST = [T_AST_MOVE, T_AST_SETTLE];
  const TO_IR = [T_IR, T_IR_SETTLE];
  const TO_ASM = [T_ASM, T_ASM_SETTLE];

  tracks.network = { o: [[0, 1, 'linear'], [1.35, 1, 'linear'], [2.6, 0, 'linear']] };

  const wireOffset = [[0, 0, 'linear'], [.15, 0, 'linear'], [.4, 1, 'linear'], [1.55, 1, 'linear'], [2.2, 0, 'linear']];
  tracks.wireA = { d: [[0, WIRE_A, 'linear']], o: wireOffset };
  tracks.wireB = { d: [[0, WIRE_B, 'linear']], o: wireOffset };

  const mathUnderline = [[0, 0, 'linear'], [2.95, 0, 'linear'], [3.2, 1, 'linear'], [T_SRC_MOVE, 1, 'linear'], [T_SRC_MOVE + .25, 0, 'linear']];
  tracks.mathUnderlineA = { o: mathUnderline };
  tracks.mathUnderlineB = { o: mathUnderline };
  tracks.codeUnderline = { o: [[0, 0, 'linear'], [8.85, 0, 'linear'], [9.15, .85, 'linear'], [T_AST_MOVE, .85, 'linear'], [T_AST_MOVE + .3, 0, 'linear']] };
  tracks.valA = { o: [[0, 0, 'linear'], [1.1, 0, 'linear'], [1.45, 1, 'linear']] };
  tracks.valB = { o: [[0, 0, 'linear'], [1.1, 0, 'linear'], [1.45, 1, 'linear']] };

  tracks.inputA = token(
    [[AX, AY, 1], at(MATH_POS.inputA, 1), SOURCE(codeTokens.a), TREE(AST.a), IR_STAGE(IR.a), ASM_STAGE(ASM.a0src)],
    [[1.35, 2.15], TO_SRC, TO_AST, TO_IR, TO_ASM],
    { swap: swapWindow(2.15), code: codeVar, ir: irVar, asm: asmVar, o: fadeOutAtEnd }
  );
  tracks.inputB = token(
    [[BX, BY, 1], at(MATH_POS.inputB, 1), SOURCE(codeTokens.b), TREE(AST.b), IR_STAGE(IR.b), ASM_STAGE(ASM.a1)],
    [[1.35, 2.15], TO_SRC, TO_AST, TO_IR, TO_ASM],
    { swap: swapWindow(2.15), code: codeVar, ir: irVar, asm: asmVar, o: fadeOutAtEnd }
  );
  tracks.weightA = token(
    [[246, 160, 1], at(MATH_POS.weightA, 1), SOURCE(codeTokens.two), TREE(AST.two), IR_STAGE(IR.one), ASM_STAGE(ASM.one)],
    [[2.15, 2.75], TO_SRC, TO_AST, TO_IR, TO_ASM],
    {
      swap: swapWindow(2.75), code: codeVar, ir: irVar, asm: asmVar,
      o: [[0, 0, 'linear'], [1.6, 0, 'linear'], [1.85, 1, 'linear'], [T_OS_DEPART, 1, 'linear'], [T_OS_DEPART + .3, 0, 'linear']],
    }
  );
  tracks.weightB = token(
    [at(MATH_POS.weightB, 1)], [],
    {
      swap: swapWindow(2.75),
      o: [[0, 0, 'linear'], [1.6, 0, 'linear'], [1.85, 1, 'linear'], [T_SRC_MOVE, 1, 'linear'], [T_SRC_MOVE + .25, 0, 'linear']],
    }
  );
  tracks.dotA = token(
    [at(MATH_POS.dotA, 1), SOURCE(codeTokens.mul), TREE(AST.mul), IR_STAGE(IR.shl), ASM_STAGE(ASM.slli)],
    [TO_SRC, TO_AST, TO_IR, TO_ASM],
    {
      code: codeVar, ir: irVar, asm: asmVar,
      o: [[0, 0, 'linear'], [2.85, 0, 'linear'], [3.1, 1, 'linear'], [T_OS_DEPART, 1, 'linear'], [T_OS_DEPART + .3, 0, 'linear']],
    }
  );
  tracks.dotB = token(
    [at(MATH_POS.dotB, 1)], [],
    { o: [[0, 0, 'linear'], [2.85, 0, 'linear'], [3.1, 1, 'linear'], [T_SRC_MOVE, 1, 'linear'], [T_SRC_MOVE + .25, 0, 'linear']] }
  );
  tracks.codeZ = token(
    [SOURCE(codeTokens.z), TREE(AST.z), IR_STAGE(IR.z), ASM_STAGE(ASM.a0dst)],
    [TO_AST, TO_IR, TO_ASM],
    { code: codeVar, ir: irVar, asm: asmVar, o: fadeOutAtEnd }
  );
  tracks.codeEq = token(
    [SOURCE(codeTokens.eq), TREE(AST.eq), IR_STAGE(IR.eq), ASM_STAGE(IR.eq)],
    [TO_AST, TO_IR, TO_ASM],
    { code: codeVar, ir: irVar, o: [[0, 1, 'linear'], [T_ASM, 1, 'linear'], [T_ASM + .3, 0, 'linear']] }
  );
  tracks.neuron = token(
    [at(MATH_POS.neuron, 1), SOURCE(codeTokens.plus), TREE(AST.plus), IR_STAGE(IR.add), ASM_STAGE(ASM.add)],
    [TO_SRC, TO_AST, TO_IR, TO_ASM],
    {
      swap: swapWindow(2.75), code: codeVar, ir: irVar, asm: asmVar,
      o: [[0, 0, 'linear'], [.9, 0, 'linear'], [1.5, 1, 'linear'], [T_OS_DEPART, 1, 'linear'], [T_OS_DEPART + .3, 0, 'linear']],
    }
  );
  tracks.tVal = token(
    [IR_STAGE(IR.t), ASM_STAGE(ASM.t0)],
    [TO_ASM],
    { ir: irVar, asm: asmVar, o: fadeOutAtEnd }
  );

  const lineFades = [
    ['lineHeader', 7.4, 7.75],
    ['lineInit', 7.5, 7.85],
    ['lineIf', 7.6, 7.95],
    ['lineReturn0', 7.7, 8.05],
    ['lineReturnZ', 7.8, 8.15],
  ];
  for (const [id, from, to] of lineFades) {
    tracks[id] = {
      o: [[0, 0, 'linear'], [from, 0, 'linear'], [to, .9, 'linear'], [T_AST_MOVE, .9, 'linear'], [T_AST_MOVE + .3, 0, 'linear']],
    };
  }

  for (const [id, parent, child, from, to] of AST_EDGES) {
    tracks[id] = {
      dash: [[0, 1, 'linear'], [from, 1, 'inOut'], [to, 0, 'linear']],
      o: [[0, 0, 'linear'], [from, 0, 'linear'], [from + .05, 1, 'linear'], [T_IR - .05, 1, 'linear'], [T_IR + .25, 0, 'linear']],
    };
  }
  const nodeAppear = [
    ['nodeEq', 12.1, 12.35],
    ['nodeZ', 12.2, 12.45],
    ['nodePlus', 12.25, 12.5],
    ['nodeMul', 12.35, 12.6],
    ['nodeB', 12.4, 12.65],
    ['nodeTwo', 12.45, 12.7],
    ['nodeA', 12.5, 12.75],
  ];
  for (const [id, from, to] of nodeAppear) {
    tracks[id] = {
      o: [[0, 0, 'linear'], [from, 0, 'linear'], [to, 1, 'linear'], [T_IR - .05, 1, 'linear'], [T_IR + .25, 0, 'linear']],
    };
  }

  tracks.irLine1 = { o: [[0, 0, 'linear'], [T_IR + .35, 0, 'linear'], [T_IR + .75, .72, 'linear'], [T_ASM, .72, 'linear'], [T_ASM + .3, 0, 'linear']] };
  tracks.irLine2 = { o: [[0, 0, 'linear'], [T_IR + .39, 0, 'linear'], [T_IR + .79, .72, 'linear'], [T_ASM, .72, 'linear'], [T_ASM + .3, 0, 'linear']] };
  for (let i = 0; i < assembly.length; i++) {
    tracks['asmLine' + i] = {
      o: [[0, 0, 'linear'], [T_ASM + .3 + i * .04, 0, 'linear'], [T_ASM + .65 + i * .04, .84, 'linear'], [T_OS_DEPART, .84, 'linear'], [T_OS_DEPART + .3, 0, 'linear']],
    };
  }
  tracks.asmHighlight = { o: [[0, 0, 'linear'], [24.2, 0, 'linear'], [24.55, 1, 'linear'], [T_OS_DEPART, 1, 'linear'], [T_OS_DEPART + .25, 0, 'linear']] };

  /* ---- S1: OS schedules the process and establishes its address space ---- */
  tracks.osScene = {
    o: [[0, 0, 'linear'], [T_OS_ARRIVE - .1, 0, 'linear'], [T_OS_ARRIVE + .2, 1, 'linear'], [T_CPU_DEPART, 1, 'linear'], [T_CPU_DEPART + .3, 0, 'linear']],
  };
  for (const [id, d] of Object.entries(OS_LINKS)) tracks[id] = { d: [[0, shiftX(d, RX), 'linear']] };
  tracks.osRunGlow = { o: [[0, 0, 'linear'], [28.75, 0, 'linear'], [29.05, 1, 'linear']] };
  for (const [id, from, to] of [['osSegStack', 29.05, 29.3], ['osSegHeap', 29.25, 29.5], ['osSegData', 29.45, 29.7], ['osSegText', 29.65, 29.9]]) {
    tracks[id] = { o: [[0, 0, 'linear'], [from, 0, 'linear'], [to, 1, 'linear']] };
  }
  tracks.osTextGlow = { o: [[0, 0, 'linear'], [29.95, 0, 'linear'], [30.2, 1, 'linear']] };
  tracks.osPteVpn = { o: [[0, 0, 'linear'], [30.0, 0, 'linear'], [30.3, 1, 'linear']] };
  tracks.osPteLinkA = { o: [[0, 0, 'linear'], [30.15, 0, 'linear'], [30.4, 1, 'linear']] };
  tracks.osPteEntry = { o: [[0, 0, 'linear'], [30.35, 0, 'linear'], [30.65, 1, 'linear']] };
  tracks.osPteLinkB = { o: [[0, 0, 'linear'], [30.55, 0, 'linear'], [30.8, 1, 'linear']] };
  tracks.osFrameBox = { o: [[0, 0, 'linear'], [30.65, 0, 'linear'], [30.95, 1, 'linear']] };
  tracks.osPteGlow = { o: [[0, 0, 'linear'], [30.8, 0, 'linear'], [31.1, 1, 'linear']] };
  tracks.progChip = {
    x: chain([RX + 119, PX + 100], [[T_CPU_DEPART, T_CPU_ARRIVE]]),
    y: chain([238, 199], [[T_CPU_DEPART, T_CPU_ARRIVE]]),
    s: [[0, .82, 'linear']],
    o: [[0, 0, 'linear'], [T_CPU_DEPART - .05, 0, 'linear'], [T_CPU_DEPART + .2, 1, 'linear'], [T_CPU_ARRIVE + .1, 1, 'linear'], [T_CPU_ARRIVE + .35, 0, 'linear']],
  };

  /* ---- S2: CPU fetch and virtual address generation ---- */
  tracks.pipeScene = {
    o: [[0, 0, 'linear'], [T_CPU_ARRIVE - .18, 0, 'linear'], [T_CPU_ARRIVE + .15, 1, 'linear'], [T_MMU_DEPART, 1, 'linear'], [T_MMU_DEPART + .3, 0, 'linear']],
  };
  tracks.ifFocus = {
    o: [[0, 0, 'linear'], [T_CPU_ARRIVE + .35, 0, 'linear'], [T_CPU_ARRIVE + .65, 1, 'linear'], [T_MMU_DEPART, 1, 'linear'], [T_MMU_DEPART + .2, 0, 'linear']],
  };
  tracks.vaChip = {
    x: chain([PX + 100, MX + 320], [[T_MMU_DEPART, T_MMU_ARRIVE]]),
    y: chain([150, 105], [[T_MMU_DEPART, T_MMU_ARRIVE]]),
    s: [[0, .82, 'linear']],
    o: [[0, 0, 'linear'], [T_CPU_ARRIVE + .35, 0, 'linear'], [T_CPU_ARRIVE + .65, 1, 'linear'], [T_MMU_ARRIVE - .02, 1, 'linear'], [T_MMU_ARRIVE + .2, 0, 'linear']],
  };

  /* ---- S3: MMU TLB lookup, translation and physical memory ---- */
  tracks.mmuScene = {
    o: [[0, 0, 'linear'], [T_MMU_ARRIVE - .1, 0, 'linear'], [T_MMU_ARRIVE + .2, 1, 'linear'], [T_PHYS - .35, 1, 'linear'], [T_PHYS - .05, 0, 'linear']],
  };
  tracks.memScene = {
    o: [[0, 0, 'linear'], [T_PHYS - .05, 0, 'linear'], [T_PHYS + .2, 1, 'linear'], [T_EXEC_DEPART, 1, 'linear'], [T_EXEC_DEPART + .3, 0, 'linear']],
  };
  tracks.rtTlbGlow = { o: [[0, 0, 'linear'], [T_TLB + .05, 0, 'linear'], [T_TLB + .4, 1, 'linear'], [T_PHYS - .35, 1, 'linear'], [T_PHYS - .05, 0, 'linear']] };
  tracks.rtPaGlow = { o: [[0, 0, 'linear'], [T_TLB + .9, 0, 'linear'], [T_TLB + 1.25, 1, 'linear'], [T_PHYS - .35, 1, 'linear'], [T_PHYS - .05, 0, 'linear']] };
  tracks.rtWordGlow = { o: [[0, 0, 'linear'], [T_PHYS + .15, 0, 'linear'], [T_PHYS + .5, 1, 'linear'], [T_EXEC_DEPART, 1, 'linear'], [T_EXEC_DEPART + .3, 0, 'linear']] };

  /* Instruction word card: travels with the camera from memory to Execute. */
  tracks.instrChip = {
    x: chain([MX + 320, EX + 320], [[T_EXEC_DEPART, T_EXEC_ARRIVE]]),
    y: chain([176, 204], [[T_EXEC_DEPART, T_EXEC_ARRIVE]]),
    s: [[0, .82, 'linear']],
    o: [[0, 0, 'linear'], [T_PHYS + .55, 0, 'linear'], [T_PHYS + .85, 1, 'linear'], [T_EXEC_ARRIVE - .25, 1, 'linear'], [T_EXEC_ARRIVE, 0, 'linear']],
  };
  tracks.chipWord = { o: [[0, 1, 'linear'], [T_EXEC_DEPART + .6, 1, 'linear'], [T_EXEC_DEPART + 1, 0, 'linear']] };
  tracks.chipAdd = { o: [[0, 0, 'linear'], [T_EXEC_DEPART + .6, 0, 'linear'], [T_EXEC_DEPART + 1, 1, 'linear']] };

  /* ---- S4: ALU and four-bit adder ---- */
  tracks.aluScene = {
    o: [[0, 0, 'linear'], [T_EXEC_ARRIVE - .12, 0, 'linear'], [T_EXEC_ARRIVE + .15, 1, 'linear'], [T_ALU + 1.95, 1, 'linear'], [T_ALU + 2.2, 0, 'linear']],
  };
  tracks.aluResult = { o: [[0, 0, 'linear'], [T_ALU + 1.25, 0, 'linear'], [T_ALU + 1.55, 1, 'linear']] };
  for (const [id, d] of Object.entries(ALU_IN)) tracks[id] = { d: [[0, shiftX(d, EX), 'linear']] };

  tracks.rippleScene = {
    o: [[0, 0, 'linear'], [T_RIPPLE + .52, 0, 'linear'], [T_RIPPLE + .8, 1, 'linear'], [T_GATES_DEPART, 1, 'linear'], [T_GATES_DEPART + .28, 0, 'linear']],
  };
  const sumTimes = [[0, 50.55, 50.8], [1, 50.85, 51.1], [2, 51.32, 51.57], [3, 51.66, 51.91]];
  for (const [index, from, to] of sumTimes) {
    tracks['sumBit' + index] = { o: [[0, 0, 'linear'], [from, 0, 'linear'], [to, 1, 'linear']] };
  }
  tracks.ripFormula = { o: [[0, 0, 'linear'], [51.85, 0, 'linear'], [52.2, 1, 'linear']] };
  tracks.ripCO0 = { o: [[0, 0, 'linear'], [50.6, 0, 'linear'], [50.85, 1, 'linear']] };
  tracks.ripCO1 = { o: [[0, 0, 'linear'], [51.02, 0, 'linear'], [51.25, 1, 'linear']] };
  tracks.ripCO2 = { o: [[0, 0, 'linear'], [51.37, 0, 'linear'], [51.6, 1, 'linear']] };
  tracks.bit2Focus = { o: [[0, 0, 'linear'], [51.9, 0, 'linear'], [52.2, 1, 'linear']] };
  for (const [id, d] of Object.entries({ ripPulse0: RIP.pulse0, ripPulse1: RIP.pulse1, ripPulse2: RIP.pulse2 })) {
    tracks[id] = { d: [[0, shiftX(d, EX), 'linear']] };
  }

  /* ---- S5: full-adder gates and CMOS transistors ---- */
  tracks.gateScene = {
    o: [[0, 0, 'linear'], [T_GATES_ARRIVE - .2, 0, 'linear'], [T_GATES_ARRIVE + .1, 1, 'linear'], [T_TZOOM, 1, 'linear'], [T_TZOOM + .25, 0, 'linear']],
  };
  for (const [id, d] of GATE_BRANCHES) tracks[id] = { d: [[0, shiftX(d, GX), 'linear']] };
  tracks.gateSumBit = { o: [[0, 0, 'linear'], [55.95, 0, 'linear'], [56.2, 1, 'linear']] };
  tracks.gateCoutBit = { o: [[0, 0, 'linear'], [55.95, 0, 'linear'], [56.2, 1, 'linear']] };
  tracks.gateFormula = { o: [[0, 0, 'linear'], [55.65, 0, 'linear'], [56.0, 1, 'linear']] };
  tracks.andFocus = { o: [[0, 0, 'linear'], [56.4, 0, 'linear'], [56.7, 1, 'linear'], [T_TZOOM, 1, 'linear'], [T_TZOOM + .25, 0, 'linear']] };
  tracks.transScene = {
    o: [[0, 0, 'linear'], [T_TRANS - .12, 0, 'linear'], [T_TRANS + .18, 1, 'linear']],
  };

  return { camera, tracks };
}

/* ---------- Spec ---------- */

const PULSE_TIMES = [
  { path: 'wireA', from: .25, to: 1.15 },
  { path: 'wireB', from: .42, to: 1.3 },
  { path: 'osSched', from: 28.7, to: 29.05 },
  { path: 'aluInA', from: T_ALU + .7, to: T_ALU + 1.15 },
  { path: 'aluInB', from: T_ALU + .8, to: T_ALU + 1.25 },
  { path: 'aluOut', from: T_ALU + 1.25, to: T_ALU + 1.6 },
  { path: 'ripPulse0', from: 50.55, to: 50.85, low: true },
  { path: 'ripPulse1', from: 51.0, to: 51.25 },
  { path: 'ripPulse2', from: 51.35, to: 51.6 },
  ...GATE_BRANCHES.map(([id, , value, from, to]) => ({ path: id, from, to, low: value === 0 })),
];
const GLINTS = [
  { x1: AST.eq.x, y1: AST.eq.y, x2: AST.plus.x, y2: AST.plus.y, from: 14.4, to: 14.85 },
  { x1: AST.plus.x, y1: AST.plus.y, x2: AST.mul.x, y2: AST.mul.y, from: 14.85, to: 15.25 },
  { x1: AST.mul.x, y1: AST.mul.y, x2: AST.a.x, y2: AST.a.y, from: 15.25, to: 15.7 },
  { x1: GX + 172, y1: 272, x2: GX + 230, y2: 272, from: 58.75, to: 59.15 },
  { x1: GX + 262, y1: 270, x2: GX + 330, y2: 270, from: 59.15, to: 59.55 },
];



const CHAPTERS = [
  { name: 'Model', t: 0, jump: 0, href: 'work/alexnet/', link: 'AlexNet study' },
  { name: 'Compiler', t: 6.3, jump: 10.6, href: 'stack/index.html#compiler', link: 'ChocoPy notes' },
  { name: 'Runtime', t: T_OS_DEPART, jump: 31.2, href: 'stack/index.html#memory', link: 'OS notes' },
  { name: 'Processor', t: T_CPU_ARRIVE, jump: 34.6, href: 'work/risc-v/', link: 'RISC-V study' },
  { name: 'Silicon', t: T_GATES_DEPART, jump: 56.3, href: 'work/risc-v/index.html#physical-layout', link: 'ASIC layout' },
];

export function filmSpec() {
  const { camera, tracks } = buildTracks();
  return {
    duration: DURATION,
    camera,
    tracks,
    pulses: PULSE_TIMES,
    glints: GLINTS,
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
  const netWires = [];
  for (let layer = 0; layer < NET_LAYERS.length - 1; layer++) {
    const from = NET_LAYERS[layer], to = NET_LAYERS[layer + 1];
    for (const y1 of from.ys) for (const y2 of to.ys) {
      netWires.push(`<path class="film-net-wire" d="M${from.x} ${y1}L${to.x} ${y2}"/>`);
    }
  }
  const bgWires = netWires.join('');
  const bgNodes = NET_LAYERS.map(({ x, ys, r }, layer) => ys.map(y => {
    if (layer === 1 && (y === AY || y === BY)) return '';
    return `<circle class="film-net-node" cx="${x}" cy="${y}" r="${r}"/>`;
  }).join('')).join('');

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
      <g class="layer-a"><circle class="film-net-node" r="10.5"/><text class="film-math film-net-value" data-track="valA" font-size="12.5" text-anchor="middle" dominant-baseline="central">${inputs[0]}</text></g>
      <g class="layer-b"><text class="film-var" font-size="28" text-anchor="middle" dominant-baseline="central">a</text></g>
      <g class="layer-c"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">a</text></g>
      <g class="layer-d"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">%a</text></g>
      <g class="layer-e"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">a0</text></g>
    </g>
    <g data-track="inputB" transform="translate(${BX} ${BY})" style="--swap:0">
      <g class="layer-a"><circle class="film-net-node" r="10.5"/><text class="film-math film-net-value" data-track="valB" font-size="12.5" text-anchor="middle" dominant-baseline="central">${inputs[1]}</text></g>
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
    <g data-track="codeZ" transform="translate(${codeTokens.z.x} ${codeTokens.z.y}) scale(.44)">
      <g class="layer-c"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">z</text></g>
      <g class="layer-d"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">%z</text></g>
      <g class="layer-e"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">a0</text></g>
    </g>
    <g data-track="codeEq" transform="translate(${codeTokens.eq.x} ${codeTokens.eq.y}) scale(.44)">
      <g class="layer-c"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">=</text></g>
      <g class="layer-d"><text class="film-code" font-size="28" text-anchor="middle" dominant-baseline="central">=</text></g>
    </g>`;

  const edgesMarkup = AST_EDGES.map(([id, parent, child]) =>
    `<path class="film-ast-edge" data-track="${id}" pathLength="1" d="${edgePath(AST[parent], AST[child])}"/>`).join('');
  const nodesMarkup = Object.entries(AST).map(([key, pos]) =>
    `<g data-track="node${key[0].toUpperCase()}${key.slice(1)}" transform="translate(${pos.x} ${pos.y})" style="opacity:0"><circle class="film-ast-node" r="${NODE_R}"/></g>`).join('');

  /* S1 — OS scheduling and address space */
  const os = `<g data-track="osScene" transform="translate(${RX} 0)" style="opacity:0">
    <text class="film-micro" x="28" y="50">Operating system</text>
    <rect class="film-panel" x="26" y="62" width="186" height="306" rx="2"/>
    <text class="film-ui-tiny" x="38" y="84">Ready queue</text>
    <rect class="film-panel-soft" x="36" y="92" width="166" height="34" rx="1.5"/>
    <text class="film-mono-8 film-dim" x="46" y="107">shell</text>
    <text class="film-mono-7 film-dim" x="46" y="119">waiting</text>
    <rect class="film-panel-soft" x="36" y="132" width="166" height="36" rx="1.5"/>
    <text class="film-mono-8" x="46" y="148">neuron()</text>
    <text class="film-mono-7 film-dim" x="46" y="161">pid 42 · ready</text>
    <path class="film-link" d="M119 168V206"/>
    <rect class="film-row" x="36" y="212" width="166" height="52" rx="1.5"/>
    <text class="film-ui-tiny" x="46" y="229">CPU 0 · running</text>
    <text class="film-mono-8 film-strong" x="46" y="249">neuron()</text>
    <rect class="film-focus-ring" data-track="osRunGlow" x="32" y="208" width="174" height="60" rx="2" fill="none" style="opacity:0"/>
    <text class="film-ui-tiny" x="38" y="294">CPU 0 timeline</text>
    <rect class="film-panel-soft" x="36" y="304" width="42" height="20" rx="1.5"/>
    <rect class="film-row" x="82" y="304" width="76" height="20" rx="1.5"/>
    <rect class="film-panel-soft" x="162" y="304" width="40" height="20" rx="1.5"/>
    <text class="film-mono-7 film-dim" x="57" y="317" text-anchor="middle">sh</text>
    <text class="film-mono-7" x="120" y="317" text-anchor="middle">neuron()</text>
    <text class="film-mono-7 film-dim" x="182" y="317" text-anchor="middle">sh</text>

    <text class="film-micro" x="232" y="50">Address space</text>
    <rect class="film-panel" x="230" y="62" width="210" height="306" rx="2"/>
    <g data-track="osSegStack" style="opacity:0">
      <rect class="film-panel-soft" x="238" y="78" width="194" height="40" rx="1.5"/>
      <text class="film-mono-8" x="248" y="95">Stack</text>
      <text class="film-mono-7 film-dim" x="248" y="109">0x7FFFFFF0</text>
    </g>
    <g data-track="osSegHeap" style="opacity:0">
      <rect class="film-panel-soft" x="238" y="122" width="194" height="40" rx="1.5"/>
      <text class="film-mono-8" x="248" y="139">Heap</text>
      <text class="film-mono-7 film-dim" x="248" y="153">0x01000000</text>
    </g>
    <g data-track="osSegData" style="opacity:0">
      <rect class="film-panel-soft" x="238" y="166" width="194" height="40" rx="1.5"/>
      <text class="film-mono-8" x="248" y="183">Data</text>
      <text class="film-mono-7 film-dim" x="248" y="197">0x00410000</text>
    </g>
    <g data-track="osSegText" style="opacity:0">
      <rect class="film-panel-soft" x="238" y="210" width="194" height="140" rx="1.5"/>
      <text class="film-mono-8" x="248" y="230">Text</text>
      <text class="film-mono-7 film-dim" x="248" y="244">page 0x00401</text>
      <rect class="film-row" x="246" y="256" width="178" height="38" rx="1.5"/>
      <text class="film-mono-8" x="254" y="273">0x00401234</text>
      <text class="film-mono-7 film-dim" x="254" y="287">virtual instruction address</text>
      <text class="film-mono-7 film-dim" x="248" y="318">add a0, t0, a1</text>
      <rect class="film-focus-ring" data-track="osTextGlow" x="242" y="252" width="186" height="46" rx="2" fill="none" style="opacity:0"/>
    </g>

    <text class="film-micro" x="458" y="50">Page table</text>
    <rect class="film-panel" x="456" y="62" width="158" height="306" rx="2"/>
    <g data-track="osPteVpn" style="opacity:0">
      <text class="film-ui-tiny" x="468" y="86">Virtual page</text>
      <rect class="film-panel-soft" x="466" y="94" width="138" height="34" rx="1.5"/>
      <text class="film-mono-8" x="535" y="116" text-anchor="middle">0x${hex(translation.virtual >>> 12, 5)}</text>
    </g>
    <g data-track="osPteLinkA" style="opacity:0"><path class="film-link" d="M535 128V158"/></g>
    <g data-track="osPteEntry" style="opacity:0">
      <text class="film-ui-tiny" x="468" y="174">Page table entry</text>
      <rect class="film-row" x="466" y="182" width="138" height="52" rx="1.5"/>
      <text class="film-mono-7" x="474" y="198">L1[${hex(translation.vpn1, 3)}] → L0 table</text>
      <text class="film-mono-7 film-strong" x="474" y="212">L0[${hex(translation.vpn0, 3)}] → PPN 0x${hex(translation.frame, 5)}</text>
      <text class="film-mono-7 film-dim" x="474" y="226">valid · RWX</text>
      <rect class="film-focus-ring" data-track="osPteGlow" x="462" y="178" width="146" height="60" rx="2" fill="none" style="opacity:0"/>
    </g>
    <g data-track="osPteLinkB" style="opacity:0"><path class="film-link" d="M535 234V266"/></g>
    <g data-track="osFrameBox" style="opacity:0">
      <text class="film-ui-tiny" x="468" y="284">Physical frame</text>
      <rect class="film-panel-soft" x="466" y="292" width="138" height="34" rx="1.5"/>
      <text class="film-mono-8" x="535" y="314" text-anchor="middle">0x${hex(translation.frame, 5)}</text>
    </g>
    <text class="film-mono-7 film-dim" x="468" y="350">OS establishes mapping</text>
  </g>`;

  /* S3 — MMU TLB lookup, address translation, physical memory */
  const mmu = `<g data-track="mmuScene" transform="translate(${MX} 0)" style="opacity:0">
    <text class="film-micro" x="112" y="50">MMU · TLB lookup</text>
    <rect class="film-panel" x="110" y="64" width="420" height="296" rx="2"/>
    <text class="film-ui-tiny" x="126" y="80">Virtual address</text>
    <rect class="film-chip" x="126" y="88" width="118" height="34" rx="1.5"/>
    <rect class="film-chip" x="252" y="88" width="118" height="34" rx="1.5"/>
    <rect class="film-chip" x="378" y="88" width="136" height="34" rx="1.5"/>
    <text class="film-ui-tiny" x="185" y="101" text-anchor="middle">VPN1</text>
    <text class="film-mono-8" x="185" y="115" text-anchor="middle">0x${hex(translation.vpn1, 3)}</text>
    <text class="film-ui-tiny" x="311" y="101" text-anchor="middle">VPN0</text>
    <text class="film-mono-8" x="311" y="115" text-anchor="middle">0x${hex(translation.vpn0, 3)}</text>
    <text class="film-ui-tiny" x="446" y="101" text-anchor="middle">Offset</text>
    <text class="film-mono-8" x="446" y="115" text-anchor="middle">0x${hex(translation.offset, 3)}</text>
    <text class="film-ui-tiny" x="126" y="146">TLB lookup</text>
    <text class="film-ui-tiny film-dim" x="136" y="160">VPN</text>
    <text class="film-ui-tiny film-dim" x="232" y="160">PPN</text>
    <text class="film-ui-tiny film-dim" x="502" y="160" text-anchor="end">HIT</text>
    <rect class="film-panel-soft" x="126" y="164" width="388" height="28" rx="1.5"/>
    <text class="film-mono-7 film-dim" x="136" y="181">0x003F8</text>
    <text class="film-mono-7 film-dim" x="218" y="181" text-anchor="middle">→</text>
    <text class="film-mono-7 film-dim" x="232" y="181">0x81004</text>
    <rect class="film-panel-soft" x="126" y="196" width="388" height="28" rx="1.5"/>
    <text class="film-mono-7 film-dim" x="136" y="213">0x00402</text>
    <text class="film-mono-7 film-dim" x="218" y="213" text-anchor="middle">→</text>
    <text class="film-mono-7 film-dim" x="232" y="213">0x8100B</text>
    <rect class="film-row" x="126" y="228" width="388" height="28" rx="1.5"/>
    <text class="film-mono-8" x="136" y="245">0x00401</text>
    <text class="film-mono-8 film-dim" x="218" y="245" text-anchor="middle">→</text>
    <text class="film-mono-8 film-strong" x="232" y="245">0x8100A</text>
    <text class="film-ui-tag film-strong" x="502" y="245" text-anchor="end">HIT</text>
    <path class="film-link" d="M320 256V274"/>
    <rect class="film-panel-soft" x="126" y="276" width="388" height="66" rx="1.5"/>
    <text class="film-ui-tiny" x="138" y="293">Physical address</text>
    <text class="film-mono-9 film-strong" x="138" y="316">0x${hex(translation.physical, 8)}</text>
    <text class="film-ui-tiny film-dim" x="138" y="331">PPN 0x8100A · offset 0x234 preserved</text>
    <text class="film-mono-7 film-dim" x="126" y="352">miss → walk L1 / L0 page table</text>
  </g>
  <g data-track="memScene" transform="translate(${MX} 0)" style="opacity:0">
    <text class="film-micro" x="112" y="50">Physical memory</text>
    <rect class="film-panel" x="110" y="64" width="420" height="296" rx="2"/>
    <text class="film-mono-8" x="126" y="94">Frame 0x${hex(translation.frame, 5)}</text>
    <text class="film-mono-7 film-dim" x="126" y="132">0x${hex(translation.physical - 4, 8)}</text>
    <text class="film-mono-7 film-dim" x="126" y="144">0x00000013</text>
    <rect class="film-row" x="122" y="152" width="396" height="48" rx="1.5"/>
    <text class="film-mono-7" x="132" y="172">0x${hex(translation.physical, 8)}</text>
    <text class="film-mono-9 film-strong" x="132" y="192">0x${hex(addWord, 8)}</text>
    <text class="film-mono-7 film-dim" x="126" y="230">0x${hex(translation.physical + 4, 8)}</text>
    <text class="film-mono-7 film-dim" x="126" y="242">0x00008067</text>
    <text class="film-mono-7 film-dim" x="126" y="268">0x${hex(translation.physical + 8, 8)}</text>
    <text class="film-mono-7 film-dim" x="126" y="280">0x00000000</text>
    <text class="film-ui-tiny" x="126" y="330">instruction word</text>
    <text class="film-mono-7 film-dim" x="126" y="346">read at 0x${hex(translation.physical, 8)}</text>
  </g>
  <g transform="translate(${MX} 0)"><rect class="film-focus-ring" data-track="rtWordGlow" x="118" y="148" width="404" height="56" rx="2" fill="none" style="opacity:0"/></g>
  <g transform="translate(${MX} 0)"><rect class="film-focus-ring" data-track="rtPaGlow" x="122" y="272" width="396" height="74" rx="2" fill="none" style="opacity:0"/></g>
  <g transform="translate(${MX} 0)"><rect class="film-focus-ring" data-track="rtTlbGlow" x="122" y="224" width="396" height="36" rx="2" fill="none" style="opacity:0"/></g>`;

  /* program and virtual-address cards */
  const progChip = `<g data-track="progChip" transform="translate(${RX + 119} 238) scale(.82)" style="opacity:0">
    <rect class="film-chip-card" x="-40" y="-13" width="80" height="26" rx="13"/>
    <text class="film-mono-8" x="0" y="2.8" text-anchor="middle" dominant-baseline="central">neuron()</text>
  </g>`;
  const vaChip = `<g data-track="vaChip" transform="translate(${PX + 100} 150) scale(.82)" style="opacity:0">
    <rect class="film-chip-card" x="-54" y="-13" width="108" height="26" rx="13"/>
    <text class="film-mono-8" x="0" y="2.8" text-anchor="middle" dominant-baseline="central">VA 0x00401234</text>
  </g>`;

  /* instruction word card */
  const chip = `<g data-track="instrChip" transform="translate(${MX + 320} 176) scale(.82)" style="opacity:0">
    <rect class="film-chip-card" x="-48" y="-13" width="96" height="26" rx="13"/>
    <g data-track="chipWord"><text class="film-mono-8" x="0" y="2.8" text-anchor="middle" dominant-baseline="central">0x${hex(addWord, 8)}</text></g>
    <g data-track="chipAdd"><text class="film-code-chip" x="0" y="3" text-anchor="middle" dominant-baseline="central">ADD</text></g>
  </g>`;

  /* S2 — CPU fetch and virtual address generation */
  const stageBox = ({ id, sub, cx }) => `<g>
      <rect class="film-stage" x="${cx - 43}" y="166" width="86" height="66" rx="2.5"/>
      <text class="film-stage-name" x="${cx}" y="194" text-anchor="middle">${id}</text>
      <text class="film-stage-sub" x="${cx}" y="213" text-anchor="middle">${sub}</text>
    </g>`;
  const pipeline = `<g data-track="pipeScene" transform="translate(${PX} 0)" style="opacity:0">
    <text class="film-micro" x="58" y="96">CPU · instruction fetch</text>
    <text class="film-mono-9" x="58" y="113">add a0, t0, a1</text>
    <text class="film-ui-tiny" x="58" y="128">virtual address generated</text>
    <text class="film-micro" x="582" y="96" text-anchor="end">RV32I</text>
    <path class="film-wire" d="M143 199H167M253 199H277M363 199H387M473 199H497"/>
    <path class="film-guide" d="M57 250H583"/>
    ${STAGES.map(stageBox).join('')}
    <path class="film-guide" d="M170 290C190 290 200 270 210 234M451 286V234"/>
    <rect class="film-panel-soft" x="58" y="286" width="112" height="34" rx="1.5"/>
    <text class="film-ui-tiny" x="114" y="299" text-anchor="middle">Registers</text>
    <text class="film-mono-7" x="114" y="311" text-anchor="middle">t0 = 6  a1 = 3</text>
    <rect class="film-panel-soft" x="392" y="286" width="118" height="34" rx="1.5"/>
    <text class="film-ui-tiny" x="451" y="299" text-anchor="middle">MMU</text>
    <text class="film-ui-tag film-dim" x="451" y="311" text-anchor="middle">TLB · Sv32</text>
    <text class="film-micro" x="58" y="372">Five-stage pipeline</text>
  </g>
  <g data-track="ifFocus" transform="translate(${PX} 0)" style="opacity:0">
    <rect class="film-focus-ring" x="53" y="162" width="94" height="74" rx="2.5" fill="none"/>
  </g>`;

  const alu = `<g data-track="aluScene" transform="translate(${EX} 0)" style="opacity:0">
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
    <g data-track="aluResult" transform="translate(438 204)" style="opacity:0">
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
  const ripple = `<g data-track="rippleScene" transform="translate(${EX} 0)" style="opacity:0">
    <text class="film-micro" x="140" y="116">4-bit adder · bit 3 → bit 0</text>
    <text class="film-ui-tag" x="138" y="127" text-anchor="middle">A</text>
    <text class="film-ui-tag" x="138" y="145" text-anchor="middle">B</text>
    <path class="film-wire" d="M368 187H352M296 187H280M224 187H208M448 187H424"/>
    ${rippleCells}${rippleCarries}
    <g data-track="bit2Focus" style="opacity:0"><rect class="film-focus-ring" x="218" y="148" width="68" height="78" rx="2.5" fill="none"/></g>
    <text class="film-formula" data-track="ripFormula" x="288" y="282" text-anchor="middle" style="opacity:0">${binary(terms[0])} + ${binary(terms[1])} = ${binary(dot)}</text>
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
      <text class="film-formula" x="43" y="386">Sum = A ⊕ B ⊕ Cin</text>
      <text class="film-formula" x="597" y="386" text-anchor="end">Cout = AB + (A ⊕ B)Cin</text>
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

  const pulseMarkup = PULSE_TIMES.map(pulse =>
    `<circle class="film-pulse${pulse.low ? ' is-low' : ''}" data-pulse="${pulse.path}" r="3.1" style="opacity:0"/>`).join('');
  const glintMarkup = GLINTS.map((_, i) => `<circle class="film-glint" data-glint="${i}" r="3" style="opacity:0"/>`).join('');

  return `<svg class="film-svg" viewBox="0 0 ${W} ${H}" role="img" tabindex="0" aria-label="Continuous animated illustration: one calculation travels from a neuron through math, source code, a syntax tree, intermediate representation, and RISC-V assembly; the operating system schedules the process and establishes its address space; the program enters the CPU, which generates a virtual address; the MMU looks up the TLB and translates the address; physical memory returns the instruction word; the ALU adds 6 and 3, then logic gates and CMOS transistors resolve the sum.">
    <g data-camera>
      <g data-track="network" class="film-network" style="opacity:0">${bgWires}${bgNodes}</g>
      <path data-track="wireA" class="film-focus-wire" d="${cubicD(WIRE_A)}" style="opacity:0"/>
      <path data-track="wireB" class="film-focus-wire" d="${cubicD(WIRE_B)}" style="opacity:0"/>
      <path data-track="mathUnderlineA" class="film-focus-wire" d="${cubicD(MATH_UNDERLINE_A)}" style="opacity:0"/>
      <path data-track="mathUnderlineB" class="film-focus-wire" d="${cubicD(MATH_UNDERLINE_B)}" style="opacity:0"/>
      <path data-track="codeUnderline" class="film-focus-wire" d="M214 195H306" style="opacity:0"/>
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
      ${os}
      ${pipeline}
      ${mmu}
      ${progChip}
      ${vaChip}
      ${chip}
      ${alu}
      ${ripple}
      ${gates}
      ${transistors}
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
      <span class="film-chapter" data-film-chapter>${escape(spec.chapters[0].name)}</span>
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
      <p class="film-lede">A single calculation stays on screen as the camera moves through a neuron, a compiler, an operating system scheduling a process and establishing its address space, a CPU generating a virtual address, the MMU looking up the TLB and translating it, a physical memory access, an ALU, logic gates, and CMOS transistors.</p>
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
        <span class="film-chapter" data-film-chapter>${escape(spec.chapters[0].name)}</span>
          <a class="text-link" data-film-link href="${chapterHref(view, spec.chapters[0], false)}" hidden><span>${escape(spec.chapters[0].link)}</span><span class="arrow" aria-hidden="true">↗</span></a>
      </figcaption>
      <script type="application/json" data-film-spec>${json}</script>
    </figure>
  </main>`;
}

export const filmChapters = CHAPTERS;
