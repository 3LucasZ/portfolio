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

export const latency = {
  label: 'AlexNet FC1 latency',
  baseline: 539,
  tuned: 206,
  unit: 'µs',
  detail: 'AWS Trainium2 · one kernel tuning experiment',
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
    subtitle: 'AWS Trainium2 · NKI kernels',
    category: 'Accelerator performance',
    group: 'systems',
    description: 'Profiling and optimizing neural network kernels.',
    stack: 'Python · Neuron Kernel Interface · Neuron Explorer',
    metric: ['539 → 206 µs', 'FC1 kernel latency'],
    rowMetric: { value: '539 → 206', unit: 'µs', label: 'FC1 kernel latency' },
    media: { type: 'benchmark' },
    sections: [
      { title: 'Tell compute and movement apart', text: 'Neuron Explorer showed which parts of a kernel spent time on tensor compute, vector operations, transfers, or dispatch. Increasing spatial tiling lowered full-model latency from 2.818 ms to 2.531 ms in an early correct run, while increasing HBM traffic in the convolution I profiled.' },
      { title: 'Widen the weight tile', text: 'I widened the moving weight tile in the first fully connected layer from 128×128 to 128×512. FC1 fell from 539 µs to 206 µs in that experiment. Swapping the stationary and moving operands in a follow-up experiment performed worse.' },
      { title: 'Reduce packing overhead', text: 'Reorganizing RGB patch packing across more vector lanes and zeroing padding in bulk brought the packing step from 440 µs to 70 µs across the measured iterations.' },
    ],
    links: [['Lab 6 assignment', 'https://cs152.org/lab/lab6/']],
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
