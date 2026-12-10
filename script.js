'use strict';
const Core = window.ListeningRoomCore;
const $ = id => document.getElementById(id);
const store = {
  get(key, fallback) { try { const value = localStorage.getItem(`museum.${key}`); return value === null ? fallback : JSON.parse(value); } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(`museum.${key}`, JSON.stringify(value)); } catch { /* Private browsing may not allow storage. */ } }
};
const DEFAULT_RECORDS = window.MuseumRecords;
let records = Core.mergeRecords(DEFAULT_RECORDS, store.get('records', null));
records = records.map(record => ({ ...record, art: ['billie', 'tao', 'lofi', 'wine', 'olive', 'blue', 'ochre'].includes(record.art) ? record.art : 'wine' }));
let selectedKey = store.get('selected', records[0].key);
if (!records.some(record => record.key === selectedKey)) selectedKey = records[0].key;
let shelfIndex = 0;
const shelfSize = () => window.matchMedia('(max-width: 800px)').matches ? 2 : window.matchMedia('(max-width: 1100px)').matches ? 3 : 4;
let timer = Core.restoreTimer(store.get('timer', null));
let toastTimeout;
let sound = null;
let ambientType = null;
let player = null;
let playerReady = false;
let playerLoading = false;
let playerFailed = false;
let musicPlaying = false;
let apiTimeout;
let musicVolume = Number(store.get('volume', 65));
if (!Number.isFinite(musicVolume) || musicVolume < 0 || musicVolume > 100) musicVolume = 65;
const currentRecord = () => records.find(record => record.key === selectedKey) || records[0];

function toast(message, undo) {
  clearTimeout(toastTimeout);
  const el = $('toast');
  el.replaceChildren(document.createTextNode(message));
  if (undo) {
    const button = document.createElement('button'); button.textContent = 'Undo'; button.className = 'undo-button';
    button.addEventListener('click', () => { undo(); el.hidden = true; }); el.append(button);
  }
  el.hidden = false;
  toastTimeout = setTimeout(() => { el.hidden = true; }, undo ? 10000 : 4500);
}
function saveTimer() { store.set('timer', timer); }
function renderTimer() {
  const seconds = Core.remainingTime(timer);
  const minutesText = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secondsText = String(seconds % 60).padStart(2, '0');
  const colon = document.createElement('span'); colon.textContent = ':';
  $('timeDisplay').replaceChildren(minutesText, colon, secondsText);
  const running = timer.deadline !== null;
  $('startLabel').textContent = running ? 'Pause session' : seconds < Core.DURATIONS[timer.mode] ? 'Resume session' : timer.mode === 'work' ? 'Begin session' : 'Begin break';
  $('startButton').querySelector('.play-symbol').textContent = running ? 'Ⅱ' : '▶';
  $('timerStatus').textContent = running ? (timer.mode === 'work' ? 'A little headspace' : 'Take your time') : seconds < Core.DURATIONS[timer.mode] ? 'On a little pause' : 'Ready when you are';
  $('timerStatus').classList.toggle('running', running);
  $('timerNote').textContent = timer.mode === 'work' ? 'You don’t have to do it all. Just this bit.' : 'Unclench your jaw. Let your shoulders drop.';
  document.querySelectorAll('[data-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === timer.mode)));
  $('sessionLabel').textContent = `SESSION ${String(timer.cycle + 1).padStart(2, '0')} / 04`;
  $('completedLabel').textContent = `${timer.completed} finished today`;
  [...$('sessionDots').children].forEach((dot, index) => dot.classList.toggle('done', index < timer.cycle));
  const progress = Math.min(100, Math.max(0, (1 - seconds / Core.DURATIONS[timer.mode]) * 100));
  $('timerProgress').setAttribute('aria-valuenow', String(Math.round(progress)));
  $('timerProgress').firstElementChild.style.width = `${progress}%`;
  document.title = running ? `${minutesText}:${secondsText} · ${timer.mode === 'work' ? 'Focus' : 'Rest'} — Muséum` : 'Muséum — a little listening room';
}
function chime() {
  try {
    if (!sound?.ctx || sound.ctx.state !== 'running') return;
    [523.25, 659.25, 783.99].forEach((frequency, index) => {
      const ctx = sound.ctx, oscillator = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime + index * .18;
      oscillator.connect(gain); gain.connect(ctx.destination); oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(.07, t + .04); gain.gain.exponentialRampToValueAtTime(.001, t + .6);
      oscillator.start(t); oscillator.stop(t + .65); oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    });
  } catch { /* A silent completion still updates the timer and message. */ }
}
function syncTimer() {
  const result = Core.tick(timer);
  if (result.state !== timer) { timer = result.state; saveTimer(); }
  if (result.ended) { chime(); toast(timer.mode === 'work' ? 'Ready for another little session?' : 'That’s one finished. Time to take a breath.'); }
  renderTimer();
  return result.ended;
}
function toggleTimer() {
  syncTimer();
  try { sound ||= new SoundEngine(); sound._boot(); } catch { /* Timer works without audio. */ }
  timer = timer.deadline === null ? Core.start(timer) : Core.pause(timer);
  saveTimer(); renderTimer();
}
$('startButton').addEventListener('click', toggleTimer);
$('resetButton').addEventListener('click', () => { timer = Core.setMode(timer, timer.mode); saveTimer(); renderTimer(); });
$('skipButton').addEventListener('click', () => { if (syncTimer()) return; timer = Core.next(timer, false); saveTimer(); renderTimer(); toast('Skipped. Only finished focus sessions count.'); });
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => { syncTimer(); timer = Core.setMode(timer, button.dataset.mode); saveTimer(); renderTimer(); }));
document.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.repeat || event.altKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]')) return;
  if (event.target.closest('input,textarea,select,button,a,[contenteditable]')) return;
  event.preventDefault(); toggleTimer();
});
document.addEventListener('visibilitychange', syncTimer);
setInterval(syncTimer, 1000);
let previousIntention = store.get('intention', null);
if (previousIntention === null) { try { previousIntention = localStorage.getItem('intention'); } catch {} }
$('intentionInput').value = typeof previousIntention === 'string' ? previousIntention.slice(0, 120) : '';
$('intentionInput').addEventListener('input', event => store.set('intention', event.target.value));
$('intentionInput').addEventListener('keydown', event => { if (event.key === 'Enter') { event.target.blur(); toast('One thing at a time. You’ve got this.'); } });

function element(tag, className, text) {
  const el = document.createElement(tag); if (className) el.className = className; if (text !== undefined) el.textContent = text; return el;
}
function renderShelf() {
  $('recordShelf').replaceChildren();
  const page = Core.shelfPage(records, shelfIndex, shelfSize());
  shelfIndex = page.page;
  $('shelfPage').textContent = `${page.page + 1} / ${page.pages}`;
  $('previousRecords').disabled = page.page === 0;
  $('nextRecords').disabled = page.page === page.pages - 1;
  page.items.forEach((record, offset) => {
    const index = page.start + offset;
    const item = element('div', 'record-item');
    const button = element('button', 'record-select'); button.type = 'button'; button.title = `${record.title} — ${record.artist}`;
    button.setAttribute('aria-pressed', String(record.key === selectedKey)); button.setAttribute('aria-label', `Select ${record.title} by ${record.artist}`);
    const cover = element('span', 'mini-cover'); cover.dataset.art = record.art; cover.setAttribute('aria-hidden', 'true');
    cover.append(element('small', '', 'MUSÉUM / SELECTS'), element('b', '', record.sleeve || record.title), element('small', '', record.artist));
    const info = element('span', 'record-info');
    info.append(element('small', '', `NO. ${String(index + 1).padStart(2, '0')} / ${record.kind || (Core.parseYouTube(record.url).type === 'playlist' ? 'PLAYLIST' : 'YOUR PICK')}`), element('strong', '', record.title), element('span', '', record.artist));
    if (record.key === selectedKey) info.append(element('em', '', '◉ ON THE TURNTABLE'));
    button.append(cover, info); button.addEventListener('click', () => { selectRecord(record.key); if (window.matchMedia('(max-width: 800px)').matches) setRoomView('listen'); }); item.append(button);
    if (record.custom) {
      const remove = element('button', 'remove-record', '×'); remove.setAttribute('aria-label', `Remove ${record.title}`);
      remove.addEventListener('click', () => {
        const originalIndex = records.indexOf(record); records = records.filter(candidate => candidate.key !== record.key);
        if (selectedKey === record.key) selectRecord(records[0].key); else renderShelf();
        store.set('records', records);
        toast('Record removed.', () => { records.splice(Math.min(originalIndex, records.length), 0, record); store.set('records', records); renderShelf(); });
      }); item.append(remove);
    }
    $('recordShelf').append(item);
  });
}
function renderRecord() {
  const record = currentRecord();
  $('recordStage').dataset.art = record.art;
  $('recordNumber').textContent = `SIDE A · ${String(records.indexOf(record) + 1).padStart(2, '0')}`;
  const sleeveText = record.sleeve || record.artist;
  $('sleeveName').textContent = sleeveText;
  $('sleeveCaption').textContent = record.title;
  document.querySelector('.sleeve-bottom').textContent = record.caption || 'A PERSONAL FAVORITE';
  $('recordTitle').textContent = record.title;
  $('recordArtist').textContent = `${record.artist}${record.credit ? ` · ${record.credit}` : ''}`;
  $('recordNote').textContent = record.note || 'Your own little discovery.';
  const source = Core.parseYouTube(record.url);
  $('sourceLink').href = record.url.startsWith('https://music.youtube.com/') ? source.url.replace('www.youtube.com', 'music.youtube.com') : source.url;
  $('sourceLink').textContent = record.url.startsWith('https://music.youtube.com/') ? 'YouTube Music ↗' : 'YouTube ↗';
  $('playbackRate').replaceChildren(new Option('1× speed', '1')); $('playbackRate').disabled = true;
  delete $('playbackRate').dataset.rates;
  renderShelf();
}
function setPlaying(value) {
  musicPlaying = value;
  $('vinyl').classList.toggle('playing', value);
  $('musicButton').setAttribute('aria-label', value ? 'Pause music' : 'Play music');
  $('musicButton').firstElementChild.textContent = value ? 'Ⅱ' : '▶';
}
function loadRecord(autoplay) {
  playerFailed = false;
  const source = Core.parseYouTube(currentRecord().url);
  if (source.type === 'playlist') player[autoplay ? 'loadPlaylist' : 'cuePlaylist']({ listType: 'playlist', list: source.id });
  else player[autoplay ? 'loadVideoById' : 'cueVideoById'](source.id);
}
function selectRecord(key) {
  const wasPlaying = musicPlaying;
  // Recreate on selection so a failed playlist can never resume the previous song.
  clearTimeout(apiTimeout);
  if (player) { try { player.destroy(); } catch {} }
  player = null; playerReady = false; playerLoading = false; playerFailed = false;
  if (!$('youtubePlayer')) { const host = document.createElement('div'); host.id = 'youtubePlayer'; $('videoArea').prepend(host); }
  $('videoArea').hidden = true; $('recordStage').hidden = false; $('musicButton').disabled = false;
  selectedKey = key; shelfIndex = Math.floor(records.findIndex(record => record.key === key) / shelfSize()); store.set('selected', key); setPlaying(false); renderRecord();
  $('playbackStatus').textContent = 'PICKED FOR THIS MOMENT';
  if (wasPlaying) beginPlayback();
}
function syncRates() {
  if (!playerReady) return;
  if (playerFailed) { $('playbackRate').disabled = true; return; }
  const rates = player.getAvailablePlaybackRates?.() || [1];
  const currentRate = player.getPlaybackRate?.() || 1;
  const signature = rates.join(',');
  if ($('playbackRate').dataset.rates !== signature) {
    $('playbackRate').replaceChildren(...rates.map(rate => new Option(`${rate}×${rate < 1 ? ' slow' : rate === 1 ? ' speed' : ''}`, String(rate))));
    $('playbackRate').dataset.rates = signature;
  }
  $('playbackRate').value = String(currentRate);
  $('playbackRate').disabled = rates.length <= 1;
  $('playbackRate').title = rates.length <= 1 ? 'This video only supports normal speed' : 'Choose a playback speed';
}
function playerError(event) {
  if (event?.target && typeof event?.data === 'number' && event.target !== player) return;
  if (typeof event?.data === 'number') console.warn('[Muséum] YouTube playback error:', event.data);
  playerFailed = true;
  if (!playerReady && player) {
    try { player.destroy(); } catch {}
    player = null;
    if (!$('youtubePlayer')) { const host = document.createElement('div'); host.id = 'youtubePlayer'; $('videoArea').prepend(host); }
  }
  clearTimeout(apiTimeout); playerLoading = false; $('musicButton').disabled = false;
  setPlaying(false); $('playbackRate').disabled = true;
  const restricted = [101, 150].includes(event?.data);
  $('playbackStatus').textContent = restricted ? 'PLAY THIS ONE ON YOUTUBE ↗' : 'UNAVAILABLE HERE · TRY YOUTUBE ↗';
  toast(restricted ? 'YouTube isn’t allowing this record to play here. Use the YouTube link below.' : 'This record couldn’t load here. Try again or open it on YouTube.');
}
window.onYouTubeIframeAPIReady = function () {
  if (!playerLoading || player) return;
  const initialKey = selectedKey;
  const source = Core.parseYouTube(currentRecord().url);
  player = new YT.Player('youtubePlayer', {
    width: '100%', height: '240',
    ...(source.type === 'video' ? { videoId: source.id } : {}),
    playerVars: { playsinline: 1, controls: 1, rel: 0, origin: location.origin, ...(source.type === 'playlist' ? { listType: 'playlist', list: source.id } : {}) },
    events: {
      onReady(event) {
        if (event.target !== player) return;
        clearTimeout(apiTimeout); playerReady = true; playerLoading = false; $('musicButton').disabled = false;
        event.target.setVolume(musicVolume);
        if (selectedKey !== initialKey) loadRecord(true); else event.target.playVideo();
        if (!playerFailed) $('playbackStatus').textContent = 'PRESS PLAY IF YOUR BROWSER ASKS';
      },
      onStateChange(event) {
        if (event.target !== player) return;
        if (event.data === YT.PlayerState.PLAYING) { setPlaying(true); $('playbackStatus').textContent = 'NOW PLAYING · MAKE YOURSELF AT HOME'; }
        else if ([YT.PlayerState.PAUSED, YT.PlayerState.ENDED, YT.PlayerState.CUED].includes(event.data)) { setPlaying(false); $('playbackStatus').textContent = event.data === YT.PlayerState.ENDED ? 'A GOOD RECORD DESERVES ANOTHER SPIN' : 'READY WHEN YOU ARE'; }
        else if (event.data === YT.PlayerState.BUFFERING) $('playbackStatus').textContent = 'FINDING THE GROOVE…';
        syncRates();
      },
      onPlaybackRateChange: syncRates,
      onAutoplayBlocked() { setPlaying(false); $('playbackStatus').textContent = 'TAP PLAY IN THE VIDEO'; },
      onError: playerError
    }
  });
};
function beginPlayback() {
  if (!['http:', 'https:'].includes(location.protocol)) {
    $('playbackStatus').textContent = 'OPEN ON YOUTUBE ↗';
    toast('For music in this preview, use the YouTube link. Embedded playback needs an HTTP preview.');
    return;
  }
  if (playerReady) { if (playerFailed) loadRecord(true); else musicPlaying ? player.pauseVideo() : player.playVideo(); return; }
  if (playerLoading) return;
  $('videoArea').hidden = false; $('recordStage').hidden = true; playerLoading = true; playerFailed = false; $('musicButton').disabled = true; $('playbackStatus').textContent = 'PUTTING THE RECORD ON…';
  apiTimeout = setTimeout(playerError, 15000);
  if (window.YT?.Player) window.onYouTubeIframeAPIReady();
  else {
    document.getElementById('youtubeApi')?.remove();
    const script = document.createElement('script'); script.id = 'youtubeApi'; script.src = 'https://www.youtube.com/iframe_api'; script.onerror = playerError; document.head.append(script);
  }
}
$('musicButton').addEventListener('click', beginPlayback);
$('musicVolume').value = musicVolume; $('musicVolumeLabel').textContent = `${musicVolume}%`;
$('musicVolume').addEventListener('input', event => { musicVolume = Number(event.target.value); $('musicVolumeLabel').textContent = `${musicVolume}%`; store.set('volume', musicVolume); if (playerReady) player.setVolume(musicVolume); });
$('playbackRate').addEventListener('change', event => { if (playerReady) player.setPlaybackRate(Number(event.target.value)); });

document.querySelectorAll('[data-sound]').forEach(button => button.addEventListener('click', () => {
  try {
    sound ||= new SoundEngine();
    const next = ambientType === button.dataset.sound ? null : button.dataset.sound;
    if (next) { sound.setVolume(Number($('ambientVolume').value) / 100); sound.play(next); } else sound.pause();
    ambientType = next;
    document.querySelectorAll('[data-sound]').forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate.dataset.sound === ambientType)));
  } catch { toast('Audio isn’t available in this browser. The timer still works.'); }
}));
$('ambientVolume').addEventListener('input', event => { $('ambientVolumeLabel').textContent = `${event.target.value}%`; sound?.setVolume(Number(event.target.value) / 100); });
$('addRecordButton').addEventListener('click', () => { $('formError').textContent = ''; $('recordDialog').showModal(); });
$('closeRecordDialog').addEventListener('click', () => $('recordDialog').close());
$('aboutButton').addEventListener('click', () => $('aboutDialog').showModal());
$('closeAboutDialog').addEventListener('click', () => $('aboutDialog').close());
$('recordForm').addEventListener('submit', event => {
  event.preventDefault();
  const source = Core.parseYouTube($('recordUrl').value.trim());
  if (!source) { $('formError').textContent = 'Use a YouTube video or playlist link (youtube.com or youtu.be).'; return; }
  const title = $('newTitle').value.trim(), artist = $('newArtist').value.trim();
  if (!title || !artist) { $('formError').textContent = 'Give this record a title and an artist.'; return; }
  if (records.length >= 100) { $('formError').textContent = 'Your shelf holds 100 records. Remove one to make room.'; return; }
  const duplicate = records.find(record => Core.parseYouTube(record.url).url === source.url);
  if (duplicate) { selectRecord(duplicate.key); $('recordDialog').close(); toast('Already on your shelf. Put it on the turntable.'); return; }
  const record = { key: `record-${typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)}`, title, artist, url: source.url, art: $('recordColor').value, custom: true };
  records.push(record); store.set('records', records); selectRecord(record.key); $('recordDialog').close(); $('recordForm').reset(); toast('A new favorite, right at home.');
});
$('previousRecords').addEventListener('click', () => { shelfIndex -= 1; renderShelf(); });
$('nextRecords').addEventListener('click', () => { shelfIndex += 1; renderShelf(); });
window.addEventListener('resize', () => { renderShelf(); });
function setRoomView(view) {
  document.body.dataset.view = view;
  document.querySelectorAll('.mobile-tabs [data-view]').forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.view === view)));
}
document.querySelectorAll('.mobile-tabs [data-view]').forEach(button => button.addEventListener('click', () => setRoomView(button.dataset.view)));
// Keep a restored or newly added selection visible on its own shelf page.
shelfIndex = Math.floor(records.findIndex(record => record.key === selectedKey) / shelfSize());
renderRecord(); syncTimer();
