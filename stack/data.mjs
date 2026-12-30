export const width = 640;
export const height = 430;
export const title = 'From algorithms to silicon';

const inputs = [3, 3];
const weights = [2, 1];
const terms = inputs.map((input, index) => input * weights[index]);
const dot = terms.reduce((sum, term) => sum + term, 0);
const activation = Math.max(0, dot);

function fullAdder(a, b, cin) {
  const propagate = a ^ b;
  const generate = a & b;
  const transfer = propagate & cin;
  return { a, b, cin, propagate, generate, transfer, sum: propagate ^ cin, cout: generate | transfer };
}

const bits = [];
let carry = 0;
for (let bit = 0; bit < 4; bit++) {
  const cell = fullAdder((terms[0] >> bit) & 1, (terms[1] >> bit) & 1, carry);
  bits.push(cell);
  carry = cell.cout;
}

export const computation = { inputs, weights, terms, dot, activation, bits };
export const binary = value => value.toString(2).padStart(4, '0');
export const hex = (value, length) => value.toString(16).toUpperCase().padStart(length, '0');

const virtual = 0x00401234;
const frame = 0x8100a;
const pageSize = 4096;
export const translation = {
  virtual,
  frame,
  physical: frame * pageSize + (virtual % pageSize),
  vpn1: (virtual >>> 22) & 0x3ff,
  vpn0: (virtual >>> 12) & 0x3ff,
  offset: virtual % pageSize,
};

export const source = [
  'def neuron(a: int, b: int) -> int:',
  '    z: int = 0',
  '    z = 2*a + b',
  '    if z < 0:',
  '        return 0',
  '    return z',
];
export const ir = ['%t = shl i32 %a, 1', '%z = add i32 %t, %b'];
export const assembly = [
  'slli t0, a0, 1',
  'add  a0, t0, a1',
  'bge  a0, zero, .Ldone',
  'addi a0, zero, 0',
  '.Ldone:',
  'jalr zero, ra, 0',
];
export const addWord = 0x00b28533;

export const chapters = [
  { id: 'model', name: 'Model', label: 'Machine learning', inspect: 5.16, href: 'work/alexnet/', link: 'AlexNet study' },
  { id: 'compiler', name: 'Compiler', label: 'Languages and compilers', inspect: 10.65, href: 'stack/index.html#compiler', link: 'ChocoPy notes' },
  { id: 'os', name: 'Runtime', label: 'Operating systems', inspect: 14.93, href: 'stack/index.html#memory', link: 'Memory notes' },
  { id: 'cpu', name: 'Processor', label: 'Computer architecture', inspect: 18.65, href: 'work/risc-v/', link: 'RISC-V study' },
  { id: 'logic', name: 'Silicon', label: 'Digital logic and silicon', inspect: 25.68, href: 'work/risc-v/index.html#physical-layout', link: 'ASIC layout' },
];

// Times are in seconds. Entry and exit are points in the shared SVG viewBox.
export const shots = [
  { id: 'network', chapter: 'model', end: 3.4, iris: .92, entry: [88, 135], exit: [317, 213],
    caption: 'Two inputs activate a neuron.' },
  { id: 'neuron', chapter: 'model', end: 6.1, iris: .83, frame: true, entry: [283, 208], exit: [278, 362],
    caption: 'A weighted sum passes through ReLU.' },
  { id: 'compiler', chapter: 'compiler', end: 11.7, iris: .95, frame: true, entry: [180, 81], exit: [433, 322],
    caption: 'A scalar expression becomes RISC-V instructions.' },
  { id: 'memory', chapter: 'os', end: 16, iris: .94, frame: true, entry: [160, 182], exit: [503, 185],
    caption: 'The MMU maps an instruction address to memory.' },
  { id: 'pipeline', chapter: 'cpu', end: 19.7, iris: .87, entry: [87, 218], exit: [320, 203],
    caption: 'A forwarded result supplies the next instruction.' },
  { id: 'alu', chapter: 'cpu', end: 21.6, iris: .7, entry: [307, 210], exit: [310, 213],
    caption: 'The ALU adds 6 and 3.' },
  { id: 'ripple', chapter: 'logic', end: 24, iris: .77, entry: [245, 204], exit: [250, 209],
    caption: 'The carry ripples from right to left.' },
  { id: 'gates', chapter: 'logic', end: 26.7, iris: .91, frame: true, entry: [291, 143], exit: [571, 266],
    caption: 'Five gates resolve one bit of the sum.' },
  { id: 'silicon', chapter: 'logic', end: 29.2, iris: 0, entry: [476, 190], exit: [476, 190],
    caption: 'The trace ends at my team’s 130 nm ASIC layout.' },
];
