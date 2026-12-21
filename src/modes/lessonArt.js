// Compact landmarks share a baseline and inherit the activity's ink colour.
const scenes = {
  grammar:
    '<rect x="8" y="9" width="64" height="39" rx="4" fill="#156557"/><path d="M14 17h29M14 26h11m5 0h27M14 36h19" stroke="#fff"/><path d="M5 49h70" stroke="#ad713d" stroke-width="5"/><path d="m47 43 5-9 18-17 6 6-18 17Z" fill="#ffcb59"/>',
  vocab:
    '<path d="M6 48h68M6 8v40m68-40v40M16 44V14h10v30" fill="#ffc756"/><path fill="#ff9279" d="M27 44V7h11v37Z"/><path fill="#76cfbd" d="M39 44V18h9v26Z"/><path fill="#a3a0f7" d="m58 44-9-32 10-3 10 32Z"/><path stroke="#fff" d="M30 15h5m-5 4h5M18 35h6m33-5 6-2"/>',
  castle:
    '<path d="M40 24V3l17 5-17 5" fill="#ff8675"/><path fill="#a3b2ff" d="M12 50V24h56v26Z"/><path fill="#dce6ff" d="M8 50V13h6v6h5v-6h6v37Zm47 0V13h6v6h5v-6h6v37Z"/><path fill="#ffca6d" d="M32 50V38a8 8 0 0 1 16 0v12Z"/><path d="M16 28v5m48-5v5"/>',
  vault:
    '<rect x="11" y="6" width="58" height="45" rx="7" fill="#8ad4dd"/><rect x="15" y="11" width="50" height="35" rx="4" fill="#e3f9f5"/><circle cx="40" cy="28" r="13" fill="#ffcf72"/><path d="M40 19v18m-8-13 16 8m0-8-16 8M14 19h5m-5 18h5"/><circle cx="40" cy="28" r="4" fill="white"/>',
};
export function landmark(kind) {
  return `<svg aria-hidden="true" class="lesson-landmark" viewBox="0 0 80 56" stroke="currentColor" fill="none" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${scenes[kind]}</svg>`;
}
