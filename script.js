const pages = [...document.querySelectorAll('.page')];
const steps = [...document.querySelectorAll('.step')];
const toName = document.getElementById('toName');
const fromName = document.getElementById('fromName');
const tryPanel = document.getElementById('tryPanel');
const senderInput = document.getElementById('newSender');
const recipientInput = document.getElementById('newRecipient');
const shareLink = document.getElementById('shareLink');
const siteContent = document.getElementById('siteContent');
const siteContentToggle = document.getElementById('siteContentToggle');

siteContentToggle.addEventListener('click', () => {
  const isOpen = siteContent.classList.toggle('is-open');
  siteContentToggle.setAttribute('aria-expanded', String(isOpen));
  siteContentToggle.innerHTML = isOpen
    ? 'Hide card information <span aria-hidden="true">−</span>'
    : 'More about this card <span aria-hidden="true">＋</span>';
});

let audioContext;
let musicTimer;
let musicStep = 0;
let musicGain;
let musicStarted = false;
const melody = [
  [659.25, 392, 0.38], [659.25, 392, 0.38], [659.25, 392, 0.7],
  [659.25, 392, 0.38], [659.25, 392, 0.38], [659.25, 392, 0.7],
  [659.25, 523.25, 0.38], [783.99, 523.25, 0.38], [523.25, 440, 0.38], [587.33, 440, 0.38], [659.25, 392, 0.8],
  [698.46, 349.23, 0.38], [698.46, 349.23, 0.38], [698.46, 349.23, 0.38], [698.46, 349.23, 0.38],
  [698.46, 349.23, 0.38], [659.25, 392, 0.38], [659.25, 392, 0.38], [659.25, 392, 0.3], [659.25, 392, 0.25],
  [659.25, 392, 0.38], [587.33, 440, 0.38], [587.33, 440, 0.38], [659.25, 392, 0.38], [587.33, 440, 0.7], [783.99, 392, 0.7]
];

function playMusicNote(frequency, start, duration, volume) {
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + 0.025);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope);
  envelope.connect(musicGain);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

function playMusicStep() {
  if (!audioContext || audioContext.state !== 'running') return;
  const [note, harmony, length] = melody[musicStep % melody.length];
  const now = audioContext.currentTime;
  playMusicNote(note, now, length * 0.82, 0.045);
  playMusicNote(note * 2, now, length * 0.58, 0.006);
  if (harmony) playMusicNote(harmony, now, length * 0.85, 0.012);
  musicStep += 1;
  musicTimer = window.setTimeout(playMusicStep, length * 1000);
}

async function startChristmasMusic() {
  if (musicStarted) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  musicStarted = true;
  try {
    audioContext ??= new AudioContextClass();
    await audioContext.resume();
    if (audioContext.state !== 'running') return;

    musicGain = audioContext.createGain();
    musicGain.gain.value = 0.28;
    musicGain.connect(audioContext.destination);
    musicStep = 0;
    playMusicStep();
  } catch {
    musicStarted = false;
  }
}

window.addEventListener('pagehide', () => {
  if (musicTimer) window.clearTimeout(musicTimer);
  if (audioContext?.state === 'running') audioContext.suspend();
});

const params = new URLSearchParams(window.location.search);
const sender = params.get('from')?.trim() || 'Someone who cares';
const recipient = params.get('to')?.trim() || 'you';
fromName.textContent = sender;
toName.textContent = recipient;

function showPage(number) {
  pages.forEach((page, index) => {
    const isCurrent = index === number - 1;
    page.hidden = !isCurrent;
    page.classList.toggle('active', isCurrent);
  });
  steps.forEach((step, index) => {
    step.classList.toggle('active', index === number - 1);
    step.classList.toggle('complete', index < number - 1);
  });
}

document.getElementById('openLetter').addEventListener('click', () => {
  showPage(2);
  startChristmasMusic();
});
const winterScene = document.querySelector('.winter-scene');
let revealTimer;

function revealWish() {
  if (winterScene.classList.contains('card-coming')) return;
  document.getElementById('openWish').disabled = true;
  winterScene.classList.add('card-coming');
  revealTimer = window.setTimeout(() => showPage(4), 850);
}

document.getElementById('toScene').addEventListener('click', () => showPage(3));
document.getElementById('openWish').addEventListener('click', revealWish);

document.getElementById('tryYourself').addEventListener('click', () => {
  tryPanel.hidden = !tryPanel.hidden;
  if (!tryPanel.hidden) {
    senderInput.value = sender === 'Someone who cares' ? '' : sender;
    recipientInput.value = recipient === 'you' ? '' : recipient;
    tryPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    senderInput.focus();
  }
});

document.getElementById('makeLink').addEventListener('click', () => {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';

  const newSender = senderInput.value.trim();
  const newRecipient = recipientInput.value.trim();
  if (newSender) url.searchParams.set('from', newSender);
  if (newRecipient) url.searchParams.set('to', newRecipient);

  shareLink.value = url.href;
  const hint = document.querySelector('#linkResult .hint');
  hint.textContent = url.protocol === 'file:'
    ? 'This is a local file link and only works on your device. Publish the card online first to share a link that opens in other browsers.'
    : 'Share this full link. It opens in a browser when the card page is available online.';
  document.getElementById('linkResult').hidden = false;
});

document.getElementById('copyLink').addEventListener('click', async () => {
  shareLink.select();
  try {
    await navigator.clipboard.writeText(shareLink.value);
    document.getElementById('copyLink').textContent = 'Copied!';
  } catch {
    document.execCommand('copy');
    document.getElementById('copyLink').textContent = 'Copy link';
  }
});
