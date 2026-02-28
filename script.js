/* ═══════════════════════════════════════════════════════════════
   MUSÉUM LOFI — script.js
   Pomodoro engine · YouTube IFrame player · Ambient canvas
   ═══════════════════════════════════════════════════════════════ */

'use strict';

/* ── Quotes ─────────────────────────────────────────────────── */
const QUOTES = [
  '"Rest is not idleness." — John Lubbock',
  '"She took a deep breath and let it all go." — Unknown',
  '"The present moment always will have been." — Unknown',
  '"Do what you can, with what you have, where you are." — T. Roosevelt',
  '"There is virtue in work and there is virtue in rest." — Alan Watts',
  '"Simplicity is the ultimate sophistication." — Leonardo da Vinci',
  '"Let the beauty of what you love be what you do." — Rumi',
  '"In the middle of difficulty lies opportunity." — Einstein',
  '"She leaves a little sparkle wherever she goes." — Unknown',
  '"Focus on the journey, not the destination." — Greg Anderson',
];

/* ── Stations ────────────────────────────────────────────────── */
const STATIONS = [
  {
    id: 'jfKfPfyJRdk',  // Lofi Girl — live study beats
    title: 'lofi hip hop radio',
    sub: 'beats to study / relax to',
  },
  {
    id: 'UnmORRjAu3M',  // User-referenced stream
    title: 'Dreamy Jazz Lofi',
    sub: 'soft jazz for focus',
  },
  {
    id: '5yx6BWlEVcY',  // Chillhop Radio
    title: 'Chillhop Radio',
    sub: 'jazzy & lofi vibes',
  },
];

/* ── Timer config ────────────────────────────────────────────── */
const MODES = {
  work:  { label: 'Focus',       minutes: 25, color: '#8e7aac' },
  short: { label: 'Short Break', minutes: 5,  color: '#7fa898' },
  long:  { label: 'Long Break',  minutes: 15, color: '#c9a96e' },
};
const TOTAL_SESSIONS = 4;
const CIRCUMFERENCE = 2 * Math.PI * 96; // r=96

/* ── State ───────────────────────────────────────────────────── */
let currentMode    = 'work';
let timerRunning   = false;
let secondsLeft    = MODES.work.minutes * 60;
let totalSeconds   = MODES.work.minutes * 60;
let sessionIndex   = parseInt(localStorage.getItem('sessionIndex') || '0', 10);
let intervalId     = null;

let ytPlayer       = null;
let ytReady        = false;
let musicPlaying   = false;
let currentStation = parseInt(localStorage.getItem('station') || '0', 10);
let volume         = 70;

/* ── DOM refs ────────────────────────────────────────────────── */
const timeDisplay   = document.getElementById('timeDisplay');
const modeLabel     = document.getElementById('modeLabel');
const ringProgress  = document.getElementById('ringProgress');
const btnStartPause = document.getElementById('btnStartPause');
const btnReset      = document.getElementById('btnReset');
const btnSkip       = document.getElementById('btnSkip');
const iconPlay      = document.getElementById('iconPlay');
const iconPause     = document.getElementById('iconPause');
const sessionDots   = document.querySelectorAll('.dot');
const sessionCount  = document.getElementById('sessionCount');
const modeBtns      = document.querySelectorAll('.mode-btn');

const musicPlayBtn   = document.getElementById('musicPlayBtn');
const musicIconPlay  = document.getElementById('musicIconPlay');
const musicIconPause = document.getElementById('musicIconPause');
const volumeSlider   = document.getElementById('volumeSlider');
const waveBars       = document.getElementById('waveBars');
const vinyl          = document.querySelector('.art-vinyl');
const nowPlayingTitle= document.getElementById('nowPlayingTitle');
const stationBtns    = document.querySelectorAll('.station-btn');
const dailyQuote     = document.getElementById('dailyQuote');

/* ══════════════════════════════════════════════════════════════
   POMODORO TIMER
   ══════════════════════════════════════════════════════════════ */

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function updateRing() {
  const ratio = secondsLeft / totalSeconds;
  const offset = CIRCUMFERENCE * (1 - ratio);
  ringProgress.style.strokeDashoffset = offset;
  ringProgress.style.stroke = MODES[currentMode].color;
}

function updateDisplay() {
  timeDisplay.textContent = formatTime(secondsLeft);
  modeLabel.textContent   = MODES[currentMode].label;
  updateRing();
  updateSessionUI();
}

function updateSessionUI() {
  sessionDots.forEach((dot, i) => {
    dot.classList.remove('active', 'done');
    if (i < sessionIndex) dot.classList.add('done');
    if (i === sessionIndex) dot.classList.add('active');
  });
  sessionCount.textContent = `${sessionIndex + 1} / ${TOTAL_SESSIONS}`;
}

function setMode(mode) {
  currentMode  = mode;
  secondsLeft  = MODES[mode].minutes * 60;
  totalSeconds = MODES[mode].minutes * 60;

  modeBtns.forEach(btn => {
    const isActive = btn.dataset.mode === mode;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive);
  });

  stopTimer();
  updateDisplay();
}

function startTimer() {
  timerRunning = true;
  iconPlay.style.display  = 'none';
  iconPause.style.display = '';

  intervalId = setInterval(() => {
    if (secondsLeft <= 0) {
      clearInterval(intervalId);
      timerRunning = false;
      onTimerEnd();
      return;
    }
    secondsLeft--;
    updateDisplay();
  }, 1000);
}

function stopTimer() {
  clearInterval(intervalId);
  timerRunning = false;
  iconPlay.style.display  = '';
  iconPause.style.display = 'none';
}

function onTimerEnd() {
  stopTimer();
  playChime();

  if (currentMode === 'work') {
    sessionIndex = (sessionIndex + 1) % TOTAL_SESSIONS;
    localStorage.setItem('sessionIndex', sessionIndex);

    if (sessionIndex === 0) {
      setMode('long');
      notify('Long Break Time!', 'You completed all 4 sessions. Take a long rest 🍵');
    } else {
      setMode('short');
      notify('Short Break!', 'Take a 5-minute breather ✨');
    }
  } else {
    setMode('work');
    notify('Back to Focus!', 'Ready for the next session 🌸');
  }
}

function notify(title, body) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '' });
  }
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.22;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      osc.start(t);
      osc.stop(t + 0.65);
    });
  } catch (_) { /* AudioContext not available */ }
}

/* ── Timer event listeners ────── */
btnStartPause.addEventListener('click', () => {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
  timerRunning ? stopTimer() : startTimer();
});

btnReset.addEventListener('click', () => {
  setMode(currentMode);
});

btnSkip.addEventListener('click', () => {
  onTimerEnd();
});

modeBtns.forEach(btn => {
  btn.addEventListener('click', () => setMode(btn.dataset.mode));
});

/* ══════════════════════════════════════════════════════════════
   YOUTUBE PLAYER
   ══════════════════════════════════════════════════════════════ */

// Called by YT IFrame API when ready
window.onYouTubeIframeAPIReady = function () {
  ytPlayer = new YT.Player('ytPlayer', {
    height: '1',
    width: '1',
    videoId: STATIONS[currentStation].id,
    playerVars: {
      autoplay: 0,
      controls: 0,
      modestbranding: 1,
      rel: 0,
      fs: 0,
      iv_load_policy: 3,
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
      onError: onPlayerError,
    },
  });
};

function onPlayerReady(event) {
  ytReady = true;
  event.target.setVolume(volume);
  updateStationUI();
}

function onPlayerStateChange(event) {
  // YT.PlayerState: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
  const state = event.data;
  if (state === YT.PlayerState.PLAYING) {
    setMusicPlaying(true);
  } else if (state === YT.PlayerState.PAUSED || state === YT.PlayerState.ENDED) {
    setMusicPlaying(false);
    // Live streams sometimes end — auto-re-seek restart
    if (state === YT.PlayerState.ENDED) {
      setTimeout(() => { if (ytPlayer && ytReady) ytPlayer.playVideo(); }, 2000);
    }
  }
}

function onPlayerError() {
  // Silently try the next station
  console.warn('YouTube player error — trying next station');
}

function setMusicPlaying(playing) {
  musicPlaying = playing;
  musicIconPlay.style.display  = playing ? 'none' : '';
  musicIconPause.style.display = playing ? '' : 'none';
  waveBars.classList.toggle('paused', !playing);
  vinyl.classList.toggle('playing', playing);
}

function switchStation(idx) {
  currentStation = idx;
  localStorage.setItem('station', idx);
  updateStationUI();

  if (ytReady && ytPlayer) {
    ytPlayer.loadVideoById(STATIONS[idx].id);
    if (musicPlaying) ytPlayer.playVideo();
    else ytPlayer.cueVideoById(STATIONS[idx].id);
  }
}

function updateStationUI() {
  stationBtns.forEach((btn, i) => {
    btn.classList.toggle('active', i === currentStation);
  });
  nowPlayingTitle.textContent = STATIONS[currentStation].title;
}

musicPlayBtn.addEventListener('click', () => {
  if (!ytReady || !ytPlayer) return;
  if (musicPlaying) {
    ytPlayer.pauseVideo();
  } else {
    ytPlayer.playVideo();
  }
});

stationBtns.forEach((btn, i) => {
  btn.addEventListener('click', () => switchStation(i));
});

volumeSlider.addEventListener('input', (e) => {
  volume = parseInt(e.target.value, 10);
  if (ytReady && ytPlayer) ytPlayer.setVolume(volume);
  // Update slider gradient
  volumeSlider.style.background = `linear-gradient(to right, var(--lavender-mid) 0%, var(--lavender-mid) ${volume}%, rgba(43,36,39,0.15) ${volume}%)`;
});

/* ══════════════════════════════════════════════════════════════
   AMBIENT CANVAS — Floating bokeh petals
   ══════════════════════════════════════════════════════════════ */

const canvas = document.getElementById('bgCanvas');
const ctx2d  = canvas.getContext('2d');

// Palette for bokeh
const BOKEH_COLORS = [
  'rgba(232,200,190,PAL)',   // blush
  'rgba(186,178,212,PAL)',   // lavender
  'rgba(181,201,191,PAL)',   // sage
  'rgba(201,169,110,PAL)',   // gold
  'rgba(205,160,154,PAL)',   // rose
];

function randomBokehColor(alpha) {
  const c = BOKEH_COLORS[Math.floor(Math.random() * BOKEH_COLORS.length)];
  return c.replace('PAL', alpha.toFixed(2));
}

class Bokeh {
  constructor() { this.reset(true); }
  reset(init = false) {
    this.x = Math.random() * canvas.width;
    this.y = init ? Math.random() * canvas.height : canvas.height + 60;
    this.r = 12 + Math.random() * 40;
    this.alpha = 0.04 + Math.random() * 0.1;
    this.color = randomBokehColor(this.alpha);
    this.speed = 0.18 + Math.random() * 0.35;
    this.drift = (Math.random() - 0.5) * 0.3;
    this.wobblePeriod = 180 + Math.random() * 360;
    this.wobbleAmp   = 0.5 + Math.random() * 1.5;
    this.t = Math.random() * 1000;
    this.blurR = this.r * (0.7 + Math.random() * 0.6);
  }
  update() {
    this.y -= this.speed;
    this.x += this.drift + Math.sin(this.t / this.wobblePeriod * Math.PI * 2) * this.wobbleAmp;
    this.t++;
    if (this.y + this.r < -20) this.reset();
  }
  draw() {
    ctx2d.save();
    ctx2d.filter = `blur(${this.blurR}px)`;
    ctx2d.beginPath();
    ctx2d.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx2d.fillStyle = this.color;
    ctx2d.fill();
    ctx2d.restore();
  }
}

let bokehParticles = [];

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  bokehParticles = Array.from({ length: 28 }, () => new Bokeh());
}

function animateBokeh() {
  ctx2d.clearRect(0, 0, canvas.width, canvas.height);
  bokehParticles.forEach(b => { b.update(); b.draw(); });
  requestAnimationFrame(animateBokeh);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
animateBokeh();

/* ══════════════════════════════════════════════════════════════
   INIT
   ══════════════════════════════════════════════════════════════ */

// Set quote
dailyQuote.textContent = QUOTES[Math.floor(Math.random() * QUOTES.length)];

// Restore station preference
updateStationUI();

// Initial display
updateDisplay();

// Restore volume slider gradient
volumeSlider.dispatchEvent(new Event('input'));
