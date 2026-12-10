// Emma-i models SubMIT can run locally, best first. Only models that give useful answers are
// listed; tiny or heavily compressed variants were left out on purpose. All licences allow
// commercial use (Apache-2.0 or MIT). GGUF files
// quantised by bartowski; sizes and SHA-256 come from the Hugging Face LFS metadata and every
// download is verified against them before it is used.
const os = require('node:os');

const MODELS = [
  {
    id: 'qwen3-4b-instruct-2507',
    name: 'Qwen3 4B Instruct (2507)',
    summary: 'Best quality. Strong reasoning, document analysis and drafting.',
    quality: 5,
    speed: 'Slow on 4-core laptops, good on modern PCs',
    repo: 'bartowski/Qwen_Qwen3-4B-Instruct-2507-GGUF',
    file: 'Qwen_Qwen3-4B-Instruct-2507-Q4_K_M.gguf',
    size: 2497280736,
    sha256: '2fde00ce69dd4899c70d020845e2638353015bba0fdf161b3eb965f2bca4464e',
    license: 'Apache-2.0 (Qwen/Qwen3-4B-Instruct-2507)',
    minRamGb: 7.5,
    context: 8192,
    thinking: false,
  },
  {
    id: 'phi-4-mini-instruct',
    name: 'Phi-4 mini Instruct',
    summary: 'Very good. Strong at structured answers, summaries and maths.',
    quality: 4,
    speed: 'Slow on 4-core laptops, good on modern PCs',
    repo: 'bartowski/microsoft_Phi-4-mini-instruct-GGUF',
    file: 'microsoft_Phi-4-mini-instruct-Q4_K_M.gguf',
    size: 2491874688,
    sha256: '01999f17c39cc3074afae5e9c539bc82d45f2dd7faa3917c66cbef76fce8c0c2',
    license: 'MIT (microsoft/Phi-4-mini-instruct)',
    minRamGb: 7.5,
    context: 8192,
    thinking: false,
  },
  {
    id: 'smollm3-3b',
    name: 'SmolLM3 3B',
    summary: 'Good. Clear writing and multilingual (incl. French and Portuguese).',
    quality: 4,
    speed: 'Moderate',
    repo: 'bartowski/HuggingFaceTB_SmolLM3-3B-GGUF',
    file: 'HuggingFaceTB_SmolLM3-3B-Q4_K_M.gguf',
    size: 1915305792,
    sha256: '519732558d5fa7420ab058e1b776dcfe73da78013c2fe59c7ca43c325ef89132',
    license: 'Apache-2.0 (HuggingFaceTB/SmolLM3-3B)',
    minRamGb: 6,
    context: 8192,
    thinking: true,
  },
  {
    id: 'qwen3-1.7b',
    name: 'Qwen3 1.7B',
    summary: 'Balanced. Solid answers on modest PCs.',
    quality: 3,
    speed: 'About 25-70 s per answer on a 2-core laptop',
    repo: 'bartowski/Qwen_Qwen3-1.7B-GGUF',
    file: 'Qwen_Qwen3-1.7B-Q4_K_M.gguf',
    size: 1282439584,
    sha256: '72c5c3cb38fa32d5256e2fe30d03e7a64c6c79e668ad84057e3bd66e250b24fb',
    license: 'Apache-2.0 (Qwen/Qwen3-1.7B)',
    minRamGb: 3.5,
    context: 4096,
    thinking: true, // hybrid model: thinking is switched off for fast answers
  },
  {
    id: 'reasoning-0.5b',
    name: 'Reasoning 0.5B (built in)',
    summary: 'Basic fallback only: fast, but often wrong or repetitive. Switch to a larger model when you can.',
    quality: 1,
    speed: 'Fast on any PC',
    repo: 'bartowski/Reasoning-0.5b-GGUF',
    file: 'Reasoning-0.5b-Q4_K_M.gguf',
    size: 397806080,
    sha256: 'd64ca01789ee360bfb45f21b59db1e961de71d247034504d15e267ef8bb2b610',
    license: 'Apache-2.0 (KingNish/Reasoning-0.5b, Qwen2.5-0.5B-Instruct)',
    minRamGb: 0,
    context: 4096,
    thinking: false,
    bundled: true,
  },
];

const BUNDLED_ID = 'reasoning-0.5b';

function totalRamGb() {
  return os.totalmem() / 1024 ** 3;
}

// The largest model this PC has memory for; the app, database and Windows need the rest.
function recommended(ramGb = totalRamGb()) {
  return MODELS.find((m) => ramGb >= m.minRamGb) || MODELS.find((m) => m.id === BUNDLED_ID);
}

function byId(id) {
  return MODELS.find((m) => m.id === id) || null;
}

module.exports = { MODELS, BUNDLED_ID, recommended, byId, totalRamGb };
