const LINES = [
  { text: 'async function aboutYou(memory) {', cls: 'kw' },
  { text: '  doYou.think(', cls: 'fn' },
  { text: '    i.have.forgotten("about you")', cls: 'str', badge: '! memory still retained' },
  { text: '  );', cls: 'muted' },
  { text: '  andThereWas.something("bout you")', cls: 'green' },
  { text: '    .that(now => i.cantRemember());', cls: 'err' },
  { text: '  const sameDamnThing = that.made(', cls: 'kw' },
  { text: '    my.heart.surrender()', cls: 'fn' },
  { text: '  );', cls: 'muted' },
  { text: '  andI.miss(you, "on a train")', cls: 'green' },
  { text: '    .miss(you).in("the morning");', cls: 'green' },
  { text: '  i // ... neverKnow(what => {', cls: 'muted' },
  { text: '    return i.thinkAbout("you");', cls: 'cyan' },
  { text: '    // so don\'t let go...', cls: 'kw' },
  { text: '  });', cls: 'muted' },
  { text: '  forever.about(you);', cls: 'str' },
  { text: '}', cls: 'kw' }
];

const TERMINAL_LOGS = [
  '$ bun run aboutYou.ts',
  'warn memory reference "about you" cannot be freed',
  'err  ReferenceError: detail undefined, feeling persists',
  'info resolved -> return i.thinkAbout("you")',
  '✓ compiled by ILHXMCV in 96ms · 1 eternal memory retained'
];

const codeArea = document.getElementById('codeArea');
const terminalOutput = document.getElementById('terminalOutput');
const replayBtn = document.getElementById('replayBtn');
const audioBtn = document.getElementById('audioBtn');
const audioInput = document.getElementById('audioInput');
const bgAudio = document.getElementById('bgAudio');

let runId = 0;

function sleep(ms, currentRun) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (currentRun !== runId) reject(new Error('cancelled'));
      else resolve();
    }, ms);
  });
}

async function playAnimation() {
  const currentRun = ++runId;
  codeArea.innerHTML = '';
  terminalOutput.textContent = '';

  try {
    for (let i = 0; i < LINES.length; i++) {
      const item = LINES[i];
      const wrap = document.createElement('div');
      wrap.className = 'line-wrap';

      const line = document.createElement('div');
      line.className = 'line';

      const ln = document.createElement('span');
      ln.className = 'ln';
      ln.textContent = String(i + 1).padStart(2, '0');

      const content = document.createElement('span');
      content.className = item.cls || '';

      const cursor = document.createElement('span');
      cursor.className = 'cursor';

      const reflection = document.createElement('div');
      reflection.className = `reflection ${item.cls || ''}`;

      line.append(ln, content, cursor);
      wrap.append(line, reflection);
      codeArea.appendChild(wrap);

      let typed = '';
      for (const ch of item.text) {
        typed += ch;
        content.textContent = typed;
        reflection.textContent = item.text.trimStart() ? typed : '';
        await sleep(32, currentRun);
      }

      cursor.remove();

      if (item.badge) {
        const badge = document.createElement('span');
        badge.className = 'badge-warn';
        badge.textContent = item.badge;
        line.appendChild(badge);
      }

      await sleep(160, currentRun);
    }

    for (const log of TERMINAL_LOGS) {
      terminalOutput.textContent += (terminalOutput.textContent ? '\n' : '') + log;
      await sleep(450, currentRun);
    }
  } catch {
    // Dibatalkan saat replay atau ganti audio ditekan
  }
}

replayBtn?.addEventListener('click', () => {
  bgAudio.currentTime = 0;
  if (bgAudio.src) bgAudio.play().catch(() => {});
  playAnimation();
});

audioBtn?.addEventListener('click', () => {
  audioInput.value = '';
  audioInput.click();
});

audioInput?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (bgAudio.src) URL.revokeObjectURL(bgAudio.src);
  bgAudio.src = URL.createObjectURL(file);
  if (audioBtn) audioBtn.textContent = file.name.slice(0, 14);
  bgAudio.currentTime = 0;
  bgAudio.play().catch(() => {});
  playAnimation();
});

playAnimation();
