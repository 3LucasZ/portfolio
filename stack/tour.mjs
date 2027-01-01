import { escape } from './art.mjs';
import { filmTour } from './film.mjs';
import { assembly, binary, chapters, computation, hex, ir, shots, source, title, translation } from './data.mjs';

export function stackTour(view, { standalone = false } = {}) {
  return filmTour(view, { standalone });
}

const code = lines => `<pre><code>${escape(lines.join('\n'))}</code></pre>`;
const { inputs, weights, terms, activation, dot, bits } = computation;

export function stackWalkthrough(view) {
  return `<main id="main" class="wrap stack-page">
    <div class="stack-page-plate">${stackTour(view, {standalone: true})}</div>
    <section class="stack-notes" id="calculation">
      <h2>Follow the calculation</h2>
      <section class="stack-note">
        <h3>Machine learning</h3>
        <p>The highlighted neuron takes inputs ${inputs.join(' and ')} with weights ${weights.join(' and ')}. With zero bias, the dot product is ${weights[0]} × ${inputs[0]} + ${weights[1]} × ${inputs[1]} = ${dot}. ReLU takes the maximum of zero and that sum, giving ${activation}. ${view.ref('work/alexnet/', 'AlexNet on Trainium2', 'text-link', '↗')}</p>
      </section>
      <section class="stack-note" id="compiler">
        <h3>ChocoPy and lowering</h3>
        <p>I built ChocoPy code generation from typed syntax trees to RISC-V. The animation follows an expression tree and uses a small SSA-style teaching IR to make the scalar lowering visible. The register-only RV32I example takes <code>a</code> and <code>b</code> in <code>a0</code> and <code>a1</code> and returns in <code>a0</code>. ${view.ref('https://chocopy.org/', 'ChocoPy project and implementation guide', 'text-link', '↗')}</p>
        <div class="stack-code-pair">
          <div><h4>ChocoPy</h4>${code(source)}</div>
          <div><h4>RV32I</h4>${code(assembly)}</div>
          <div><h4>IR excerpt</h4>${code(ir)}</div>
        </div>
      </section>
      <section class="stack-note" id="memory">
        <h3>Execution and memory</h3>
        <p>My PintOS work covered priority scheduling and buffer caching. Here, the OS schedules the <code>neuron()</code> process and establishes its address space, writing the Sv32 page-table mapping from virtual page <code>0x${hex(translation.virtual >>> 12, 5)}</code> to physical frame <code>0x${hex(translation.frame, 5)}</code>. When the program enters the CPU, the processor generates virtual address <code>0x${hex(translation.virtual, 8)}</code>. Inside the MMU, the TLB matches VPN <code>0x${hex(translation.virtual >>> 12, 5)}</code> to PPN <code>0x${hex(translation.frame, 5)}</code>, and keeping offset <code>0x${hex(translation.offset, 3)}</code> produces physical address <code>0x${hex(translation.physical, 8)}</code>. The instruction word is then read from physical memory. The OS establishes the mapping; the processor uses it during execution. ${view.ref('https://docs.riscv.org/reference/isa/v20260120/priv/supervisor.html', 'RISC-V supervisor specification', 'text-link', '↗')}</p>
      </section>
      <section class="stack-note" id="processor">
        <h3>Pipeline and ALU</h3>
        <p>In the illustrated five-stage pipeline, <code>SLLI</code> shifts ${inputs[0]} left one place to produce ${terms[0]}. The EX/MEM register forwards it to the dependent <code>ADD</code> in Execute. <code>ADD</code> passes through Memory with its data-cache access disabled and writes ${dot} back to <code>a0</code>. My RISC-V core groups the stages into three and inserts bubbles to handle dependencies. ${view.ref('work/risc-v/', 'Pipelined RISC-V case study', 'text-link', '↗')}</p>
      </section>
      <section class="stack-note" id="logic">
        <h3>Carry and physical layout</h3>
        <p>The low four bits compute <code>${binary(terms[0])} + ${binary(terms[1])} = ${binary(dot)}</code>. In bit 2, A = ${bits[2].a}, B = ${bits[2].b}, and carry-in = ${bits[2].cin}, so the two XORs give sum ${bits[2].sum} and the AND/OR network gives carry ${bits[2].cout}. The closing image is the routed layout from my team’s SkyWater 130 nm project. ${view.ref('work/risc-v/index.html#physical-layout', 'ASIC floorplan', 'text-link', '↗')}</p>
      </section>
    </section>
  </main>`;
}

export { title as stackTitle };
