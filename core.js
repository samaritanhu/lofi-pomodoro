/* Pure state and URL logic, shared by the page and Node's built-in tests. */
(function (root) {
  'use strict';
  const DURATIONS = { work: 25 * 60, short: 5 * 60, long: 15 * 60 };
  const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
  const PLAYLIST_ID = /^[A-Za-z0-9_-]{10,100}$/;
  const dayKey = now => {
    const d = new Date(now);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };
  function parseYouTube(value) {
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase();
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return null;
      if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'www.youtu.be'].includes(host)) return null;
      const parts = url.pathname.split('/').filter(Boolean);
      const id = host.endsWith('youtu.be') ? parts[0] : url.pathname === '/watch' ? url.searchParams.get('v') : ['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : null;
      if (id && VIDEO_ID.test(id)) return { type: 'video', id, url: `https://www.youtube.com/watch?v=${id}` };
      const list = url.searchParams.get('list');
      if (list && PLAYLIST_ID.test(list)) return { type: 'playlist', id: list, url: `https://www.youtube.com/playlist?list=${list}` };
      return null;
    } catch { return null; }
  }
  function initialTimer(now = Date.now()) {
    return { mode: 'work', remaining: DURATIONS.work, deadline: null, cycle: 0, completed: 0, day: dayKey(now) };
  }
  function restoreTimer(raw, now = Date.now()) {
    const fallback = initialTimer(now);
    if (!raw || !Object.hasOwn(DURATIONS, raw.mode)) return fallback;
    const state = { ...fallback, mode: raw.mode };
    state.remaining = Number.isFinite(raw.remaining) && raw.remaining >= 0 && raw.remaining <= DURATIONS[raw.mode] ? raw.remaining : DURATIONS[raw.mode];
    state.cycle = Number.isInteger(raw.cycle) && raw.cycle >= 0 && raw.cycle < 4 ? raw.cycle : 0;
    state.completed = raw.day === state.day && Number.isInteger(raw.completed) && raw.completed >= 0 ? Math.min(raw.completed, 10000) : 0;
    state.deadline = Number.isFinite(raw.deadline) && raw.deadline > 0 && raw.deadline <= now + DURATIONS[raw.mode] * 1000 ? raw.deadline : null;
    return state;
  }
  function remainingTime(state, now = Date.now()) {
    return state.deadline === null ? state.remaining : Math.max(0, Math.ceil((state.deadline - now) / 1000));
  }
  function setMode(state, mode) {
    return Object.hasOwn(DURATIONS, mode) ? { ...state, mode, remaining: DURATIONS[mode], deadline: null } : state;
  }
  function start(state, now = Date.now()) {
    return state.deadline !== null ? state : { ...state, deadline: now + state.remaining * 1000 };
  }
  function pause(state, now = Date.now()) {
    return { ...state, remaining: remainingTime(state, now), deadline: null };
  }
  function next(state, finished = false, now = Date.now()) {
    let updated = { ...state };
    if (state.day !== dayKey(now)) { updated.day = dayKey(now); updated.completed = 0; }
    if (state.mode !== 'work') return setMode(updated, 'work');
    if (finished) { updated.cycle = (state.cycle + 1) % 4; updated.completed += 1; }
    return setMode(updated, finished && updated.cycle === 0 ? 'long' : 'short');
  }
  function tick(state, now = Date.now()) {
    const ended = state.deadline !== null && state.deadline <= now;
    if (ended) return { state: next(state, true, now), ended: true };
    if (state.day !== dayKey(now)) return { state: { ...state, day: dayKey(now), completed: 0 }, ended: false };
    return { state, ended: false };
  }
  function validRecord(record) {
    return record && typeof record.key === 'string' && record.key.length < 120 && typeof record.title === 'string' && record.title.trim().length > 0 && record.title.length <= 80 && typeof record.artist === 'string' && record.artist.trim().length > 0 && record.artist.length <= 80 && typeof record.url === 'string' && !!parseYouTube(record.url);
  }
  function mergeRecords(defaults, saved) {
    const seeds = defaults.filter(validRecord);
    const keys = new Set(seeds.map(record => record.key));
    const urls = new Set(seeds.map(record => parseYouTube(record.url).url));
    const extras = [];
    for (const record of Array.isArray(saved) ? saved : []) {
      if (!validRecord(record) || keys.has(record.key) || urls.has(parseYouTube(record.url).url)) continue;
      keys.add(record.key); urls.add(parseYouTube(record.url).url); extras.push(record);
    }
    // New recommendations refresh built-in entries; personal additions stay intact.
    return [...seeds, ...extras];
  }
  function shelfPage(records, page, pageSize) {
    const size = Math.max(1, Math.floor(pageSize) || 1);
    const pages = Math.max(1, Math.ceil(records.length / size));
    const index = Math.max(0, Math.min(pages - 1, Math.floor(page) || 0));
    return { items: records.slice(index * size, (index + 1) * size), page: index, pages, start: index * size };
  }
  const api = { mergeRecords, shelfPage, DURATIONS, dayKey, parseYouTube, initialTimer, restoreTimer, remainingTime, setMode, start, pause, next, tick, validRecord };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ListeningRoomCore = api;
})(globalThis);
