export const profile = {
  name: 'Lucas Zheng',
  headline: 'Systems & AI infrastructure engineer',
  intro: 'Hi there! I study CS at UC Berkeley and am interested in building efficient systems across the computing stack. I also build fun hobby projects.',
  about: [
    'I like problems that make me look one layer deeper. At Nexthop that meant following dropped packets through an ASIC. In a photography project it meant figuring out why three exposures of the same scene refused to line up.',
    'Away from low-level work I make games, experiment with cameras, and learn to identify the birds I see around the Bay Area.',
  ],
  email: 'lucas.zheng@berkeley.edu',
  github: 'https://github.com/3LucasZ',
  linkedin: 'https://www.linkedin.com/in/lucasjzheng',
  resume: 'Lucas_Zheng_Resume.pdf',
};

export const experience = [
  {
    company: 'Nexthop AI',
    url: 'https://nexthop.ai/',
    role: 'Software Engineering Intern',
    period: 'May–Aug 2026',
    contribution: 'Built a **C/C++ CLI that decodes packet-drop registers across three switch ASICs**. Designed hardware telemetry for **Linux-based SONiC/SAI** and unified **ACL, CoPP, and TCAM inspection** across two ASIC architectures.',
  },
  {
    company: 'Scale AI',
    url: 'https://scale.com/',
    role: 'Generative AI Intern',
    period: 'Jun–Dec 2025',
    contribution: 'Wrote **Olympiad-level C++ problems** and evaluated **model-generated solutions** for algorithmic correctness and quality of reasoning.',
  },
  {
    company: 'Carnegie Mellon University',
    url: 'https://www.cmu.edu/',
    role: 'Research Intern',
    period: 'Aug 2024–Aug 2025',
    contribution: 'Authored [WebBench](https://drive.google.com/file/d/1bL-7sNE1VCcz9sispJbKl4XS7SOyPAKv/view?usp=sharing), a research paper on **reproducible web performance benchmarking**. Analyzed **30,000+ websites** and identified **20+ behavioral clusters** to select representative workloads.',
  },
  {
    company: 'Orion Nav Systems',
    role: 'Founding Engineer, VP of Software',
    period: 'Jan–Apr 2025',
    contribution: 'Led software development for **resource-constrained IoT nodes on Thread and LoRaWAN**, with cellular backhaul. Shipped **web and mobile tools** for city planners and field users.',
  },
];

const vision = 'https://3lucasz.github.io/cs180-showcase/';
const early = 'https://3lucasz.github.io/my-site/';
export const kingfisherCredit = {
  name: 'JeffreyGammon',
  source: 'https://commons.wikimedia.org/wiki/File:BeltedKingfisherJG_Male.jpg',
  license: 'https://creativecommons.org/licenses/by-sa/4.0/',
};

export const layout = {
  image: 'projects/riscv-layout.webp',
  alt: 'RISC-V floorplan with SRAM macros and the pad ring',
  caption: 'SkyWater 130 nm floorplan. The SRAM macros sit inside the pad ring.',
};

export const edgeComparison = {
  image: 'projects/tahoe.webp',
  alt: 'Trees and rocks along the shore of Lake Tahoe',
  overlay: 'projects/tahoe-edges.webp',
  overlayAlt: 'Canny edges extracted from the Lake Tahoe image',
  start: 'Canny edges',
  end: 'Original photo',
  caption: 'Canny edges applied to a test photograph. Graviton3 timing comes from the benchmark.',
};

export const colorComparison = {
  image: 'projects/valley.webp',
  alt: 'Color reconstruction of a rocky mountain valley',
  overlay: 'projects/valley-plate.webp',
  overlayAlt: 'A grayscale glass-plate exposure of the same valley',
  start: 'Glass plate',
  end: 'Color reconstruction',
  caption: 'A Prokudin-Gorskii glass-plate exposure and my color reconstruction with an additional color-transfer pass.',
};

export const pipeline = [
  { name: 'IF', label: 'Fetch', detail: 'The program counter addresses the instruction cache. The cache returns the instruction into the next stage.' },
  { name: 'ID / EX', label: 'Decode & execute', detail: 'Decode reads the register file and immediate. The ALU computes a result or data address, and the branch comparator guides the next PC.' },
  { name: 'MEM / WB', label: 'Memory & writeback', detail: 'The load extender sign- or zero-extends the read data. Results write back to the register file when the pipeline can advance.' },
];

export const servingFlow = [
  { name: 'Queue', label: 'Admit a request', detail: 'Choose which requests enter the next batch and bound the amount of work admitted at once.' },
  { name: 'Prefill', label: 'Process the prompt', detail: 'Run the prompt and populate the key-value cache used by subsequent decode steps.' },
  { name: 'Decode', label: 'Generate tokens', detail: 'Advance active requests token by token and return each result as it becomes available.' },
];

export const projects = [
  {
    slug: 'canny',
    title: 'Optimizing Canny Edge Detection',
    subtitle: 'AWS Graviton3 · four-core Arm CPU',
    category: 'CPU performance',
    group: 'systems',
    description: 'Profiling and tuning the edge-detection pipeline on a four-core Arm CPU.',
    stack: 'C/C++ · OpenMP · APerf',
    metric: ['6.25×', 'Speedup over the supplied baseline'],
    rowMetric: { value: '6.25×', label: 'speedup' },
    media: { type: 'profile', compare: edgeComparison },
    sections: [
      { title: 'Profile before changing the code', text: 'I used APerf and per-stage timers to see where the supplied pipeline spent its time. Looking at the full pipeline mattered because a faster blur shifted the bottleneck toward gradient processing and thresholding.' },
      { title: 'Change the arithmetic and the memory access', text: 'I split the 2D Gaussian filter into two 1D passes, reused row-sized scratch storage, and separated border cases from the interior. In the gradient stage, comparisons against tangent thresholds replaced atan2 when choosing among four directions.' },
      { title: 'Parallelize where it pays', text: 'OpenMP let me distribute blur, Sobel, gradient processing, and non-maximum suppression by row. An attempt to parallelize thresholding was less effective. I prioritized the stages where the work divided cleanly across cores.' },
    ],
    links: [['Lab 5 assignment', 'https://cs152.org/lab/lab5/']],
  },
  {
    slug: 'alexnet',
    title: 'AlexNet on Trainium2',
    group: 'systems',
    description: 'Profiling and optimizing AlexNet neural network to run on AWS Trainium2.',
    headerVisual: 'neuroncore',
    rowMetric: { value: '539 → 206', unit: 'µs', label: 'FC1 kernel latency' },
    overview: {
      lede: 'AlexNet on Trainium2 started with a profile, not a guess. The baseline forward pass ran in 2.818 ms across seventeen kernels: the kernel spans accounted for 2,013 µs, and the gaps between launches for roughly another 550 µs—about 30 µs per launch. FC1 (539 µs), RGB patch packing (440 µs), and Conv2 (217 µs) were the largest kernel spans, and the padding kernel offered a smaller, self-contained cleanup. Together they show four different limits on the same core: SBUF capacity, vector-lane utilization, tile granularity, and redundant memory traffic.',
      note: 'All timings are rounded per-kernel measurements unless marked end-to-end; the end-to-end figure is the whole-network benchmark. Diagrams are schematics, not profiler traces. Profiler captures are original Neuron Explorer screenshots reproduced at their supplied zoom—each may be cropped or scaled independently, so compare the labeled timings, never the bar widths.',
      endToEnd: { value: '2.817626 → 2.5305135', unit: 'ms', label: 'End-to-end network latency', detail: '10.19% lower latency · 1.113× speedup' },
      kernels: [
        ['FC1 weight tiling', '539 → 206 µs'],
        ['Conv1 patch packing', '440 → 70 µs'],
        ['Conv1 border padding', '115 → 60 µs'],
        ['Conv2 spatial tiling', '217 → 144 µs'],
      ],
      kernelsNote: 'Per-kernel timings are independent measurements. They do not sum to the end-to-end change.',
    },
    studies: [
      {
        id: 'fc1-weight-tiling',
        index: '01',
        kicker: 'FC1 · weight tiling',
        title: 'Widen the moving weight tile',
        outcome: { value: '539 → 206 µs', label: 'FC1 kernel latency · 2.62× faster' },
        lede: 'FC1 streamed a 36 MiB weight matrix in 128 × 128 chunks. Widening each moving weight tile to 128 × 512 cut matmuls and weight-tile DMA requests fourfold.',
        points: [
          ['Bottleneck', 'FC1 multiplies a 1 × 9,216 activation vector by a 9,216 × 1,024 weight matrix. At 36 MiB the weights do not fit in the 28 MiB SBUF, so the kernel streams them from HBM in 128 × 128 chunks against a stationary 1 × 128 input slice. Each K slice takes eight matmuls; across 72 reduction slices (9,216 / 128) that is 576 nominal matmul groups, and weight-tile DMA requests follow the same grouping. FC1 measured 539 µs.'],
          ['Change', 'Keep the 1 × 128 input slice stationary and widen the moving weight tile to 128 × 512, grouping output features along the moving axis. A 128-element reduction slice now reaches 512 output features per matmul, so each K slice needs two matmuls instead of eight.'],
          ['Why it helps', 'The same input slice is reused across 512 output features rather than 128, so each input load is amortized over four times as much work. Nominal matmul groups fall from 576 to 144, and weight-tile DMA requests drop in the same grouping. The tensor engine runs longer matmuls instead of many short ones.'],
          ['Measured result', 'FC1 falls from 539 µs to 206 µs, a 2.62× kernel speedup. The reversed experiment—making the weights stationary and moving the input—measured 544 µs, so the wider moving tile stayed.'],
        ],
        diagram: {
          file: 'fc1-weight-tiling.svg',
          alt: 'Schematic comparing FC1 weight tiling before and after: eight 128-wide weight tiles (1,024 output features, 8 matmuls per K slice, 539 microseconds) become two 512-wide tiles (2 matmuls per K slice, 206 microseconds, 2.62 times faster).',
          caption: 'Schematic, not a profiler trace. One 128-element reduction slice reaches 1,024 output features through the moving weight tile; widening it from 128 × 128 to 128 × 512 cuts matmuls per K slice from eight to two.',
        },
        profiler: {
          shots: [
            { label: 'Before', time: '539 µs', detail: 'FC1 baseline · 128 × 128 moving weight tile', image: 'projects/alexnet-profiler-fc1-before.png', size: [2048, 474], alt: 'Neuron Explorer capture of FC1 before optimization, with the header showing 539.01 µs: the GP-SIMD and Tensor tracks are busy across the span, with many short Tensor blocks.' },
            { label: 'After', time: '206 µs', detail: 'FC1 with a 128 × 512 moving weight tile', image: 'projects/alexnet-profiler-fc1-after.png', size: [2048, 400], alt: 'Neuron Explorer capture of FC1 after widening the weight tile: the Tensor track shows fewer, longer blocks; the reported kernel time is 206 µs.' },
          ],
        },
      },
      {
        id: 'conv1-patch-packing',
        index: '02',
        kicker: 'Conv1 · patch packing',
        title: 'Pack more patches in parallel',
        outcome: { value: '440 → 70 µs', label: 'Patch-packing kernel latency · 6.29× faster after batched zeroing' },
        lede: 'Packing RGB patches kept only 3 of 128 SBUF partitions active. Spreading each color channel across 11 filter offsets raised that to 33 partitions and cut the kernel from 440 µs to 124 µs; batching the zeroing pass took it to 70 µs.',
        points: [
          ['Bottleneck', 'Conv1’s pack_rgb_patches builds an im2col matrix so the 11 × 11 × 3 filters become eighteen large matmuls. The baseline parallelized over the three color channels, keeping 3 SBUF partitions active—one per channel—and leaving 121 offset groups (11 × 11) to process in sequence. Only 3 of the 128 available partitions were in use, and packing measured 440 µs.'],
          ['Change', 'Remap the work so each color channel keeps 11 filter offsets in contiguous SBUF partitions. The parallel axis becomes 3 channels × 11 offsets = 33 active partitions, and the remaining axis drops from 121 offset groups to 11. A follow-up batches the padded tail: the 21 padding partitions are cleared together in one operation instead of 21 separate zeroing operations.'],
          ['Why it helps', 'Each vector operation now carries 11 filter offsets per channel instead of one, so the vector unit does more useful work per instruction and the offset loop shrinks elevenfold. The contiguous layout matters because the vector unit cannot read across SBUF partitions; gathering non-contiguous pixels with DMA was tried as an alternative and was much slower. Clearing 21 padded partitions in one pass removes the serialization of 21 separate zeroing operations.'],
          ['Measured result', 'The layout change takes pack_rgb_patches from 440 µs to 124 µs. Batching the padding clear takes it to 70 µs—a 6.29× total speedup over the baseline. All three captures appear below.'],
        ],
        diagram: {
          file: 'conv1-patch-packing.svg',
          alt: 'Schematic of SBUF partition usage before and after: 3 active partitions of 128 (3 channels × 1 offset) across 121 offset groups at 440 microseconds becomes 33 active partitions (3 channels × 11 offsets) across 11 offset groups at 124 microseconds; batched zeroing of 21 padded partitions brings the kernel to 70 microseconds, a 6.29 times total speedup.',
          caption: 'Schematic, not a profiler trace. Each square is one of 128 SBUF partitions; color marks the color channel. Batched zeroing clears the 21 padded partitions together.',
        },
        profiler: {
          shots: [
            { label: 'Before', time: '440 µs', detail: 'Channels parallel · 3 active partitions', image: 'projects/alexnet-profiler-pack-before.png', size: [2048, 271], alt: 'Neuron Explorer capture of pack_rgb_patches before optimization: the GP-SIMD, Sync, and Vector tracks are active across the crop; the reported kernel time is 440 µs.' },
            { label: 'New layout', time: '124 µs', detail: '3 channels × 11 filter offsets · 33 active partitions', image: 'projects/alexnet-profiler-pack-layout.png', size: [2048, 268], alt: 'Neuron Explorer capture labeled 124.20 µs: GP-SIMD and Vector activity alternate with gaps across the kernel span.' },
            { label: 'Batched zeroing', time: '70 µs', detail: '21 padding partitions cleared in one operation', image: 'projects/alexnet-profiler-pack-batched.png', size: [2048, 353], alt: 'Neuron Explorer capture labeled 70.26 µs: GP-SIMD, Sync, and Vector tracks show short early segments followed by one long segment.' },
          ],
        },
      },
      {
        id: 'conv1-border-padding',
        index: '03',
        kicker: 'Conv1 · border padding',
        title: 'Zero only the padded border',
        outcome: { value: '115 → 60 µs', label: 'pad_nchw kernel latency · memset 44 → ≈1 µs' },
        lede: 'The padding kernel cleared every element of a 228 × 228 destination before copying in a 224 × 224 image that overwrites the interior anyway. Clearing only the two-pixel border cut the memset to about 1 µs.',
        points: [
          ['Bottleneck', 'pad_nchw copies the 224 × 224 incoming image into a 228 × 228 destination, leaving a two-pixel zero border around it. The baseline first clears the entire destination with a memset. That memset took 44 µs of the 115 µs kernel.'],
          ['Change', 'Clear only the border. The incoming 224 × 224 image overwrites the interior of the destination as part of the copy, so zeros are needed only in the outer two pixels on each side.'],
          ['Why it helps', 'Zeroing touches only what the copy will not overwrite. A 228 × 228 plane contains 51,984 elements; the two-pixel border is 1,808 of them, about 3.5%. The diagram exaggerates the border for visibility, but the kernel now issues a far smaller memset.'],
          ['Measured result', 'Memset time falls from 44 µs to about 1 µs, and the pad_nchw kernel drops from 115 µs to 60 µs.'],
        ],
        diagram: {
          file: 'conv1-border-padding.svg',
          alt: 'Schematic of Conv1 border padding before and after: before, the entire 228 × 228 destination is zeroed (44 microseconds memset, 115 microseconds kernel); after, only the two-pixel copper border is zeroed while the 224 × 224 interior is overwritten by the copy (about 1 microsecond memset, 60 microseconds kernel).',
          caption: 'Schematic, not a profiler trace. Copper marks the region cleared by the memset; border thickness is exaggerated.',
        },
        profiler: {
          shots: [
            { label: 'Before', time: '115 µs', detail: 'Clear entire destination · memset 44 µs', image: 'projects/alexnet-profiler-pad-before.png', size: [2048, 281], alt: 'Neuron Explorer capture labeled 115.29 µs for pad_nchw: Sync is active briefly at the start and the Vector track runs almost continuously across the span.' },
            { label: 'After', time: '60 µs', detail: 'Clear border only · memset ≈1 µs', image: 'projects/alexnet-profiler-pad-after.png', size: [2048, 294], alt: 'Neuron Explorer capture labeled 60.62 µs for pad_nchw after border-only zeroing: the Vector track runs across a shorter span with Sync active near both ends.' },
          ],
        },
      },
      {
        id: 'conv2-spatial-tiling',
        index: '04',
        kicker: 'Conv2 · spatial tiling',
        title: 'Process more spatial positions per tile',
        outcome: { value: '217 → 144 µs', label: 'Conv2 kernel latency · 1.51× faster · HBM reads 5.2 → 5.9 MB' },
        lede: 'Conv2 mapped only 4 of 27 output rows to each weight tile. Increasing ROWS_PER_TILE gave each tile more spatial positions to amortize weight loads and matmul instructions, cutting the kernel from 217 µs to 144 µs.',
        points: [
          ['Bottleneck', 'Conv2 spent 177 µs of its 217 µs span in the tensor unit, with DMA active for 95 µs of the same span. ROWS_PER_TILE was 4, so each tile covered 4 of the 27 output rows—4 × 27 = 108 spatial positions—with a weight load and matmul sequence for each tile. The loop issued many small matmuls.'],
          ['Change', 'Increase ROWS_PER_TILE so each output-row tile covers more spatial positions. The exact new row count was not recorded in the lab notes; the larger tile in the diagram is illustrative, not a specification.'],
          ['Why it helps', 'Each weight tile is reused across more spatial positions, amortizing weight loads and matrix-multiply instructions across a larger batch of work. The tradeoff is visible in the measurements: HBM reads rose from 5.2 MB to 5.9 MB. Caching the entire input in SBUF saved only 6 µs more, which pointed to the tensor unit rather than input traffic as the real constraint.'],
          ['Measured result', 'Conv2 falls from 217 µs to 144 µs, a 1.51× kernel speedup. On the corresponding end-to-end benchmark the network moves from 2.817626 ms to 2.5305135 ms—10.19% lower latency, 1.113× speedup. That is a network-level measurement; the kernel’s 1.51× is not a whole-network speedup.'],
        ],
        diagram: {
          file: 'conv2-spatial-tiling.svg',
          alt: 'Schematic of Conv2 spatial tiling: before, 4 highlighted output rows cover 108 of 729 positions and take 217 microseconds with 5.2 MB of HBM reads; after, a larger tile highlights more rows and takes 144 microseconds with 5.9 MB of HBM reads, a 1.51 times kernel speedup.',
          caption: 'Schematic, not a profiler trace. Each square is one spatial position in the 27 × 27 output plane; dark squares are the positions processed per tile. The larger tile is illustrative—the new ROWS_PER_TILE was not recorded.',
        },
        profiler: {
          shots: [
            { label: 'Baseline', time: '217 µs', detail: 'Conv2 kernel · original capture', image: 'projects/alexnet-profiler-conv2-baseline.png', size: [2048, 259], alt: 'Neuron Explorer capture of the Conv2 baseline kernel: GP-SIMD, Scalar, and Tensor tracks run across the crop; the reported kernel time is 217 µs.' },
            { label: 'Baseline detail', time: '217 µs', detail: 'Expanded multi-engine view of the baseline', image: 'projects/alexnet-profiler-conv2-detail.png', size: [2018, 910], alt: 'Expanded multi-engine Neuron Explorer view of the Conv2 baseline: DMA, Tensor, TensorMatrix, Scalar, and GP-SIMD tracks with dense activity across the kernel.' },
          ],
          note: 'The supplied post-optimization Conv2 file is byte-identical to the baseline capture, so the 144 µs kernel is not shown as a separate trace here; its timing is the reported measurement from the profile notes.',
        },
      },
    ],
    failed: {
      index: '05',
      kicker: 'Negative results',
      title: 'What did not work',
      lede: 'Both alternatives attacked the same bottlenecks as the successful changes. Measuring them showed why the simpler layouts won.',
      items: [
        {
          context: 'FC1 · reversed operands',
          time: '544 µs',
          title: 'Make the weights stationary',
          text: 'The wider moving tile won, so the next experiment reversed the roles: keep the weights stationary and move the input instead. It measured 544 µs—slightly slower than the 539 µs baseline and far behind the 206 µs wider tile—so the transpose was discarded and the wider moving tile stayed.',
          shot: { label: 'Reversed operands', time: '544 µs', detail: 'FC1 · weights stationary, input moving', image: 'projects/alexnet-profiler-fc1-transpose.png', size: [2048, 450], alt: 'Neuron Explorer capture labeled 544.58 µs for fc1_relu with the reversed stationary and moving operands: GP-SIMD and Tensor tracks run across the span.' },
        },
        {
          context: 'Conv1 patch packing · DMA gather',
          time: '≈1,878 µs',
          title: 'Gather patches with DMA',
          text: 'The layout that won kept 11 filter offsets contiguous per channel because the vector unit cannot read across SBUF partitions. An alternative was to parallelize across the 121 filter offsets and gather the non-contiguous pixels with DMA. The resulting pack_rgb_patches kernel measured about 1,878 µs—more than four times the 440 µs baseline—so the contiguous 33-partition layout was the right tradeoff.',
          shot: { label: 'DMA-gather attempt', time: '≈1,878 µs', detail: 'pack_rgb_patches · gather instead of contiguous layout', image: 'projects/alexnet-profiler-pack-gather.png', size: [2048, 296], alt: 'Neuron Explorer capture labeled 1877.80 µs for pack_rgb_patches using a DMA gather: GP-SIMD is active across most of the span with intermittent Vector activity.' },
        },
      ],
    },
    links: [],
  },
  {
    slug: 'chocopy',
    title: 'ChocoPy compiler',
    subtitle: 'RISC-V code generation',
    category: 'Compilers',
    group: 'systems',
    description: 'A ChocoPy compiler from lexer to RV32I assembly, built independently.',
    stack: 'Python · ChocoPy · RV32I',
    metric: ['RV32I', 'Code generation target'],
    rowMetric: { value: 'RV32I', label: 'code generation target', block: true },
    media: { type: 'compiler' },
    sections: [
      { title: 'The full pipeline', text: 'I built the compiler end to end: lexing, parsing, semantic analysis, type inference, and RISC-V code generation. I completed the project on my own, and each stage turns the program into a smaller, more explicit representation for the next one.' },
      { title: 'Resolve and type-check before emitting code', text: 'Semantic analysis checks names, scopes, and types, and type inference supplies expression types that are not written in the source. Catching those errors before code generation keeps the backend focused on a well-typed syntax tree.' },
      { title: 'Walk typed trees to RV32I', text: 'Code generation lowers the typed syntax tree to RV32I assembly, turning expressions, variables, and control flow into instructions that follow the RISC-V calling convention.' },
    ],
    links: [['ChocoPy language spec', 'https://chocopy.org/']],
  },
  {
    slug: 'risc-v',
    title: 'A pipelined RISC-V core',
    subtitle: 'SkyWater 130 nm · three-stage Verilog core',
    category: 'Computer architecture',
    group: 'systems',
    description: 'From Verilog to a physical ASIC implementation.',
    stack: 'Verilog · SkyWater 130 nm · Cadence Innovus',
    metric: ['19.375 ns', 'Post-route critical path'],
    rowMetric: { value: '19.375', unit: 'ns', label: 'post-route critical path' },
    media: { type: 'layout' },
    diagram: { title: 'Follow an instruction', steps: pipeline, caption: 'Synchronous instruction and data memory sit at stage boundaries. A memory stall holds the architectural state so the operation can be replayed.' },
    sections: [
      { title: 'Three stages with synchronous memories', text: 'We combined decode with execute and memory with writeback. The instruction and data memories each take a cycle, so we treated them as part of the boundary between stages. We inserted a bubble every other cycle to handle data hazards and held state when memory stalled.' },
      { title: 'Handle a cache miss', text: 'The direct-mapped cache writes back a dirty line, refills from DRAM, and replays the request. A 512-bit line travels over a 128-bit DRAM interface in four beats. Separate metadata SRAM stores each line’s tag, valid bit, and dirty bit.' },
      { title: 'Trace the critical path', text: 'After place-and-route, the critical path crossed instruction-cache SRAM, the register file, ALU comparison logic, and data-cache control. Timing analysis showed a 19.375 ns path and 0.174 ns of slack. Splitting SRAM access from the ALU is a natural next experiment.' },
    ],
    gallery: [{ image: 'projects/riscv-routed.webp', alt: 'Placed and routed design showing a dense routing grid', caption: 'Routing view from the physical design tools.' }],
    links: [],
  },
  {
    slug: 'inference',
    title: 'LLM inference serving engine',
    category: 'ML infrastructure',
    group: 'current',
    status: 'In development',
    description: 'An in-progress project on scheduling generation requests and managing inference memory.',
    context: 'Independent project',
    stack: 'Inference scheduling · KV cache',
    media: { type: 'flow', title: 'A generation request', steps: servingFlow, caption: 'A simplified request path for the design study.' },
    sections: [
      { title: 'The scheduling question', text: 'Prefill processes the prompt, while decode repeatedly advances active requests by a token. I’m exploring how to schedule both when prompt lengths vary and some requests stay in the system much longer than others.' },
      { title: 'What I want to measure', text: 'I plan to track time to first token, inter-token latency, throughput, and cache occupancy. A fixed workload with mixed prompt and output lengths will make it possible to compare batching policies under the same conditions.' },
    ],
    links: [],
  },
  {
    slug: 'fieldhaven',
    title: 'Fieldhaven',
    category: 'Nature & mapping',
    group: 'creative',
    description: 'A field guide, sighting journal, and pocket collection for Bay Area bird species.',
    context: 'Independent project · Web app',
    stack: 'React · TypeScript · MapLibre GL JS',
    metric: ['100', 'Bay Area species in the catalog'],
    media: {
      type: 'video',
      portrait: true,
      sources: { webm: 'projects/fieldhaven-demo.webm', mp4: 'projects/fieldhaven-demo.mp4' },
      poster: 'projects/fieldhaven-demo-poster.webp',
      alt: 'Screen recording of the Fieldhaven app: the Bay Area habitat atlas, recording an Anna’s Hummingbird sighting, the new species screen, and the collection updating to 1 of 100 species',
      caption: 'A sighting in the live app: the Atlas, recording Anna’s Hummingbird, and the collection updating.',
    },
    sections: [
      { title: 'Design around a sighting', text: 'The identification flow narrows the catalog using observable traits. Confirming a sighting adds the bird to every relevant collection. One species record feeds the field guide, sighting flow, habitat views, and collection progress.' },
      { title: 'Turn habitat data into something you can browse', text: 'The MapLibre atlas layers six habitat types over a Bay Area map with terrain and hillshade. Habitat overlays change with zoom, and species views highlight compatible habitat based on documented preferences.' },
      { title: 'Keep the map in place', text: 'The atlas loads on first use and stays mounted when users switch views. Opening a species from a habitat sheet preserves the camera and lets the same sheet transition between the habitat and species.' },
    ],
    gallery: [{ image: 'projects/fieldhaven-museum.webp', alt: 'Fieldhaven Museum screen with Bay Area bird collections', caption: 'The Museum organizes sightings into overlapping collections.' }, { image: 'projects/fieldhaven-discover.webp', alt: 'Fieldhaven screen for recording a sighting by name or visual traits', caption: 'A sighting can begin with a name search or observable traits.' }],
    links: [['Open Fieldhaven', 'https://fieldhaven.pages.dev/']],
  },
  {
    slug: 'kasumi',
    title: 'Kasumi',
    category: 'Multiplayer game',
    group: 'creative',
    description: 'An aesthetic and technological twist on the card game Scrimish.',
    context: 'Independent project · Browser game',
    stack: 'JavaScript · WebSockets · Cloudflare Durable Objects',
    media: {
      type: 'video',
      sources: { webm: 'projects/kasumi-demo.webm', mp4: 'projects/kasumi-demo.mp4' },
      poster: 'projects/kasumi-demo-poster.webp',
      alt: 'Gameplay of a full Kasumi match against the computer, from the title screen through arranging a formation to the Victory screen',
      caption: 'A full match against the computer, from the title screen to the victory screen.',
    },
    sections: [
      { title: 'Keep the room authoritative', text: 'Each private room runs on a SQLite-backed Durable Object. It validates moves, applies the shared game rules, and sends each client a view with only the information that player can see. Face-down stacks are represented by counts.' },
      { title: 'Keep the same rules on both sides', text: 'The card and clash rules run in the browser for solo play and in the Worker for multiplayer. In a private room, the clients animate the server’s result before settling on the authoritative board.' },
      { title: 'Let rooms sleep between turns', text: 'The room accepts WebSockets with hibernation support. A returning seat can reconnect without losing the board, and an inactivity alarm reclaims idle rooms after 24 hours.' },
    ],
    links: [['Play Kasumi', 'https://kasumi.lucas-j-zheng.workers.dev/']],
  },
  {
    slug: 'reconstructing-color',
    title: 'Reconstructing color',
    category: 'Computational photography',
    group: 'creative',
    description: 'I aligned century-old glass-plate exposures to reconstruct full-color photographs.',
    stack: 'Python · NumPy · Image pyramids',
    media: { type: 'comparison', ...colorComparison },
    sections: [
      { title: 'Find the alignment at a smaller scale first', text: 'I built an image pyramid and searched for translations from coarse to fine. Each scale refined the best offset from the previous scale, so the full-resolution search could stay local.' },
      { title: 'Use edges when the exposures disagree', text: 'I compared Euclidean distance and normalized cross-correlation. Sobel gradient magnitudes helped match structures across channels when brightness differed. I published the aligned results and the measured offsets in the original write-up.' },
      { title: 'Treat color transfer as a separate experiment', text: 'Once the channels lined up, I tried color transfer as a separate enhancement. The example above shows an original grayscale exposure alongside that later color result.' },
    ],
    links: [['Read the original write-up', vision + 'p1.html'], ['Explore the computer vision collection', vision + 'index.html']],
  },
];

const archiveEntry = (title, kind, description, href, image, video) =>
  ({ title, kind, description, href, image, video });

export const education = {
  school: 'UC Berkeley',
  url: 'https://www.berkeley.edu/',
  degree: 'B.A. Computer Science (EECS Honors) and Data Science',
  period: 'Expected May 2028',
  gpa: 'GPA 3.96',
  awards: [
    { name: 'ICPC Pacific Northwest Regional', result: '15th and 19th place' },
  ],
  coursework: [
    {
      group: 'Systems',
      courses: [['CS 162', 'Operating Systems'], ['CS 168', 'Computer Networks'], ['CS 164', 'Compilers']],
    },
    {
      group: 'Architecture',
      courses: [['CS 152', 'Computer Architecture'], ['EECS 151/151LA', 'Digital Design & ASICs'], ['CS 61C', 'Machine Structures']],
    },
    {
      group: 'Machine learning',
      courses: [['CS 189', 'Machine Learning'], ['CS 180', 'Computer Vision'], ['DATA 100', 'Data Science'], ['EE 229A', 'Graduate Information Theory']],
    },
    {
      group: 'Algorithms',
      courses: [['EECS 126', 'Probability'], ['EECS 127', 'Optimization'], ['CS 170', 'Algorithms'], ['MATH 110', 'Linear Algebra'], ['MATH 128A', 'Numerical Analysis']],
    },
  ],
};

export const collections = [
  {
    slug: 'computer-vision',
    title: 'Computer vision',
    description: 'Image reconstruction, frequencies, flow models, mosaics, and experiments.',
    original: vision + 'index.html',
    external: true,
    cover: 'projects/valley.webp',
    items: [
      archiveEntry('Camera & perspective', 'Camera geometry', 'Perspective, focal length, and a practical dolly-zoom experiment.', vision + 'p0.html', 'archive/camera.webp'),
      archiveEntry('Reconstructing color', 'Image alignment', 'Coarse-to-fine reconstruction of the Prokudin-Gorskii glass plates.', vision + 'p1.html', 'projects/valley.webp'),
      archiveEntry('Filters & frequencies', 'Image blending', 'Hybrid images, Laplacian stacks, and a browser tool for building masks.', vision + 'p2.html', 'archive/frequencies.webp'),
      archiveEntry('Fun with flow models', 'Generative modeling', 'A class-conditioned U-Net for MNIST and experiments with a pretrained flow model.', vision + 'p3.html', 'archive/flow.webp'),
      archiveEntry('Mosaics & panoramas', 'Image stitching', 'Homographies, feature matching, and RANSAC for overlapping photographs.', vision + 'p4.html', 'archive/mosaic.webp'),
      archiveEntry('Worlds', 'Video restyling', 'A project on transforming a scene while keeping its filmed pedestrians.', 'https://cs-180-final-project-git-claude-36833c-garysun08-9898s-projects.vercel.app/writeup/', 'projects/worlds.webp'),
      archiveEntry('Experiments', 'Visual studies', 'Optical illusions, morphs, texture synthesis, and image analogies.', vision + 'experiments.html', 'archive/experiments.webp'),
    ],
    previews: [
      { type: 'pan', image: 'collections/panorama-loop.webp', alt: 'Closed-loop panorama of a Berkeley courtyard, scrolling continuously', },
      { type: 'blend', image: 'collections/blend-blended.webp', hard: 'collections/blend-hard.webp', alt: 'Lake and lava blended with multiresolution blending, cross-fading from a hard-mask composite', },
    ],
  },
  {
    slug: 'early-builds',
    title: 'Early work',
    description: 'Robotics, embedded systems, IoT, and hackathon projects.',
    original: early,
    external: true,
    cover: 'archive/hackbot.webp',
    items: [
      archiveEntry('Hackbot', 'Robotics', 'A mobile robot for autonomous driving, VR teleoperation, and LiDAR mapping.', early + 'hackbot.html', 'archive/hackbot.webp', 'archive/hackbot.mp4'),
      archiveEntry('Jetbot', 'Robotics', 'A remotely operated Jetson Nano robot with a customizable dashboard.', early + 'jetbot.html', 'archive/jetbot.webp', 'archive/jetbot.mp4'),
      archiveEntry('FlySafe', 'Embedded systems', 'An above-ground-level flight altimeter with an onboard module and dashboard.', early + 'flysafe.html', 'archive/flysafe.webp'),
      archiveEntry('Underwater360', 'Embedded video', 'A remotely controlled underwater 360° camera system and desktop livestream viewer.', early + 'underwater360.html', 'archive/underwater360.webp'),
      archiveEntry('EZCheck', 'IoT', 'Hardware modules and a dashboard for maker-lab tool access.', early + 'ezcheck.html', 'archive/ezcheck.webp'),
      archiveEntry('EZFind', 'IoT', 'Inventory finding and tracking for shared workspaces.', early + 'ezfind.html', 'archive/ezfind.webp'),
      archiveEntry('EZGimbal', 'Embedded systems', 'A remotely controllable three-axis stabilizing gimbal.', early + 'ezgimbal.html', 'archive/ezgimbal.webp', 'archive/ezgimbal.mp4'),
      archiveEntry('Pet Arduino', 'Edge AI', 'An interactive pet for the TensorFlow Lite for Microcontrollers challenge.', early + 'petarduino.html', 'archive/petarduino.webp'),
      archiveEntry('Bubby Bear', 'Hackathon', 'An interactive teddy bear that guides children through social and emotional learning activities.', 'https://devpost.com/software/bubbybear', 'archive/bubby.webp'),
      archiveEntry('ProfAI', 'Hackathon', 'A prototype for asking questions as you watch a lecture.', 'https://devpost.com/software/profai', 'archive/profai.webp'),
      archiveEntry('blockie.io', 'Game', 'An early browser multiplayer game.', early + 'blockie.html', 'archive/blockie.webp'),
      archiveEntry('Lectures', 'Demos', 'Talks and demonstrations from the original portfolio.', early + 'lectures.html'),
      archiveEntry('Course projects', 'Coursework', 'Earlier builds and experiments from coursework.', early + 'courses.html'),
    ],
    previews: [
      { type: 'image', image: 'archive/hackbot.webp', alt: 'Hackbot mobile robot', label: 'Hackbot' },
      { type: 'image', image: 'archive/jetbot.webp', alt: 'Jetbot Jetson Nano robot', label: 'Jetbot' },
      { type: 'image', image: 'archive/flysafe.webp', alt: 'FlySafe altimeter modules', label: 'FlySafe' },
      { type: 'image', image: 'archive/ezcheck.webp', alt: 'EZCheck hardware access modules', label: 'EZCheck' },
    ],
  },
];
