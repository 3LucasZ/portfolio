import { escape, renderArt } from './art.mjs';
import { assembly, binary, chapters, computation, hex, ir, shots, source, title, translation } from './data.mjs';

const heading = 'From algorithms <em>to silicon</em>';
const icon = art => `<svg aria-hidden="true" viewBox="0 0 20 20">${art}</svg>`;

export function stackTour(view, { standalone = false } = {}) {
  const tag = standalone ? 'h1' : 'h2';
  const fallback = standalone ? '#calculation' : 'stack/index.html#calculation';
  return `<figure class="stack-tour" data-stack-tour aria-labelledby="stack-title">
    <${tag} class="stack-title" id="stack-title">${heading}</${tag}>
    <div class="stack-viewport">
      ${renderArt(view.asset('projects/riscv-routed.webp'))}
    </div>
    <div class="stack-controls" data-stack-controls hidden>
      <input class="stack-range" aria-label="Timeline position" type="range" min="0" max="${shots.at(-1).end}" step="0.05" value="0">
      <div class="stack-control-row">
        <div class="stack-chapters" role="group" aria-label="Explore a layer">
          ${chapters.map(({id, name, label, inspect, href, link}) => `<button type="button"
            data-chapter-button="${id}" data-inspect="${inspect}" data-href="${standalone && href.startsWith('stack/index.html#') ? view.href(href.slice('stack/index.html'.length)) : view.href(href)}"
            data-link="${escape(link)}" aria-label="${escape(name + ' · ' + label)}">${name}</button>`).join('')}
        </div>
        <div class="stack-transport" role="group" aria-label="Playback">
          <button type="button" data-stack-play aria-label="Play animation" title="Play animation">
            ${icon('<path class="stack-play-icon" d="m7 4 9 6-9 6Z"/><path class="stack-pause-icon" d="M7 5v10m6-10v10"/>')}
          </button>
          <button type="button" data-stack-replay aria-label="Replay from the beginning" title="Replay from the beginning">
            ${icon('<path d="M4 8a6.2 6.2 0 1 1-.03 4.7M4 8V3.7M4 8h4.3"/>')}
          </button>
        </div>
      </div>
    </div>
    <figcaption class="stack-caption">
      <p data-stack-caption>${escape(shots[0].caption)}</p>
      <a data-stack-link class="text-link" href="${view.href(chapters[0].href)}" hidden><span>${escape(chapters[0].link)}</span><span class="arrow" aria-hidden="true">↗</span></a>
      ${view.ref(fallback, 'Read the walkthrough', 'text-link stack-fallback', '↗')}
    </figcaption>
  </figure>`;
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
        <p>In CS 164 I worked on ChocoPy code generation from typed syntax trees to RISC-V. The animation follows the assignment’s expression tree and uses a small SSA-style teaching IR to make the scalar lowering visible. The register-only RV32I example takes <code>a</code> and <code>b</code> in <code>a0</code> and <code>a1</code> and returns in <code>a0</code>. ${view.ref('https://chocopy.org/', 'ChocoPy project and implementation guide', 'text-link', '↗')}</p>
        <div class="stack-code-pair">
          <div><h4>ChocoPy</h4>${code(source)}</div>
          <div><h4>RV32I</h4>${code(assembly)}</div>
          <div><h4>IR excerpt</h4>${code(ir)}</div>
        </div>
      </section>
      <section class="stack-note" id="memory">
        <h3>Execution and memory</h3>
        <p>My PintOS work covered priority scheduling and buffer caching. Here, the kernel selects a runnable process and gives it an address space. On this example instruction-fetch TLB miss, the MMU walks the two Sv32 page-table levels at entries ${translation.vpn1} and ${translation.vpn0}. The leaf points to physical page <code>0x${hex(translation.frame, 5)}</code>. Keeping offset <code>0x${hex(translation.offset, 3)}</code> maps <code>0x${hex(translation.virtual, 8)}</code> to <code>0x${hex(translation.physical, 8)}</code>. Files or sockets can supply the inputs while scheduling and translation support execution. ${view.ref('https://docs.riscv.org/reference/isa/v20260120/priv/supervisor.html', 'RISC-V supervisor specification', 'text-link', '↗')}</p>
      </section>
      <section class="stack-note" id="processor">
        <h3>Pipeline and ALU</h3>
        <p>In the illustrated five-stage pipeline, <code>SLLI</code> shifts ${inputs[0]} left one place to produce ${terms[0]}. The EX/MEM register forwards it to the dependent <code>ADD</code> in Execute. <code>ADD</code> passes through Memory with its data-cache access disabled and writes ${dot} back to <code>a0</code>. My EECS 151 core groups the stages into three and inserts bubbles to handle dependencies. ${view.ref('work/risc-v/', 'Pipelined RISC-V case study', 'text-link', '↗')}</p>
      </section>
      <section class="stack-note" id="logic">
        <h3>Carry and physical layout</h3>
        <p>The low four bits compute <code>${binary(terms[0])} + ${binary(terms[1])} = ${binary(dot)}</code>. In bit 2, A = ${bits[2].a}, B = ${bits[2].b}, and carry-in = ${bits[2].cin}, so the two XORs give sum ${bits[2].sum} and the AND/OR network gives carry ${bits[2].cout}. The closing image is the routed layout from my team’s SkyWater 130 nm project. ${view.ref('work/risc-v/index.html#physical-layout', 'ASIC floorplan', 'text-link', '↗')}</p>
      </section>
    </section>
  </main>`;
}

export { title as stackTitle };
