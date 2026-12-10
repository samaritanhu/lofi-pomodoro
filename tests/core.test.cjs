const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../core.js');
const NOW = new Date(2026, 11, 9, 12).getTime();

test('elapsed wall time survives background throttling and reload', () => {
  const running = Core.start(Core.initialTimer(NOW), NOW);
  const afterEightMinutes = NOW + 8 * 60 * 1000 + 500;
  assert.equal(Core.remainingTime(running, afterEightMinutes), 17 * 60);
  const restored = Core.restoreTimer(JSON.parse(JSON.stringify(running)), afterEightMinutes);
  assert.equal(Core.remainingTime(restored, afterEightMinutes), 17 * 60);
});
test('pause freezes the remaining time and resume uses a new deadline', () => {
  const running = Core.start(Core.initialTimer(NOW), NOW);
  const paused = Core.pause(running, NOW + 121000);
  assert.equal(Core.remainingTime(paused, NOW + 600000), 1379);
  assert.equal(Core.start(paused, NOW + 600000).deadline, NOW + 600000 + 1379000);
});
test('focus completes exactly at zero, once, even after a long background delay', () => {
  const running = Core.start(Core.initialTimer(NOW), NOW);
  const result = Core.tick(running, NOW + 1500000);
  assert.equal(result.ended, true);
  assert.equal(result.state.completed, 1);
  assert.equal(result.state.mode, 'short');
  assert.equal(Core.tick(result.state, NOW + 9000000).ended, false);
  assert.equal(Core.tick(result.state, NOW + 9000000).state.completed, 1);
});
test('four completed focus sessions lead to a long break', () => {
  let state = Core.initialTimer(NOW);
  for (let i = 0; i < 4; i++) {
    state = Core.next(state, true, NOW);
    assert.equal(state.mode, i === 3 ? 'long' : 'short');
    if (i !== 3) state = Core.next(state, true, NOW);
  }
  assert.equal(state.cycle, 0); assert.equal(state.completed, 4);
});
test('skipping does not inflate completions or advance the four-session cycle', () => {
  let state = Core.initialTimer(NOW);
  for (let i = 0; i < 12; i++) state = Core.next(state, false, NOW);
  assert.equal(state.completed, 0); assert.equal(state.cycle, 0); assert.equal(state.mode, 'work');
});
test('daily totals reset at the users local midnight', () => {
  const state = { ...Core.initialTimer(NOW), completed: 3 };
  const tomorrow = new Date(2026, 11, 10, 0, 1).getTime();
  assert.equal(Core.tick(state, tomorrow).state.completed, 0);
});
test('corrupted persisted timer values have safe defaults', () => {
  assert.equal(Core.restoreTimer({ mode: '__proto__' }, NOW).mode, 'work');
  const state = Core.restoreTimer({ mode: 'short', remaining: -500, cycle: 100, deadline: Infinity, completed: 'oops' }, NOW);
  assert.equal(state.remaining, 300); assert.equal(state.cycle, 0); assert.equal(state.deadline, null); assert.equal(state.completed, 0);
});
test('video URLs normalize while dropping tracking parameters', () => {
  const expected = 'guGu1QVU1G4';
  for (const url of [`https://youtu.be/${expected}?si=tracking`, `https://www.youtube.com/watch?v=${expected}&t=50`, `https://m.youtube.com/shorts/${expected}`, `https://music.youtube.com/watch?v=${expected}`]) {
    assert.equal(Core.parseYouTube(url).id, expected);
    assert.equal(Core.parseYouTube(url).url, `https://www.youtube.com/watch?v=${expected}`);
  }
});
test('playlist URLs are supported without pretending they are one video', () => {
  const result = Core.parseYouTube('https://www.youtube.com/playlist?list=PLabcdefghijk12345');
  assert.equal(result.type, 'playlist'); assert.equal(result.id, 'PLabcdefghijk12345');
});
test('links cannot navigate to lookalikes or executable schemes', () => {
  for (const url of ['javascript:alert(1)', 'https://youtube.com.evil.test/watch?v=guGu1QVU1G4', 'https://evil.test/youtube.com/watch?v=guGu1QVU1G4', 'https://youtube.com@evil.test/watch?v=guGu1QVU1G4', 'https://user:password@youtube.com/watch?v=guGu1QVU1G4', 'https://youtube.com:8888/watch?v=guGu1QVU1G4', 'https://youtube.com/watch?v=bad', 'https://youtube.com/watch?v=<script>', 'file:///tmp/music']) assert.equal(Core.parseYouTube(url), null, url);
});
test('invalid stored records are rejected before rendering', () => {
  assert.equal(Core.validRecord({key:'x',title:'test',artist:'test',url:'javascript:alert(1)'}), false);
  assert.equal(Core.validRecord({key:'x',title:'test',artist:'test',url:'https://youtu.be/guGu1QVU1G4'}), true);
});

const recommendations = require('../records.js');
test('every recommended record has a valid public source, without account playlist IDs', () => {
  assert.equal(recommendations.length, 12);
  assert.equal(new Set(recommendations.map(record => record.key)).size, recommendations.length);
  for (const record of recommendations) {
    assert.equal(Core.validRecord(record), true, record.title);
    assert.ok(!record.url.includes('list=LM'), record.title);
  }
});
test('new recommendations reach an existing browser while personal additions survive', () => {
  const custom = { key: 'my-track', title: 'My favorite', artist: 'Me', url: 'https://youtu.be/123456789ab', custom: true };
  const oldTao = { key: 'david-tao', title: '黑色柳丁', artist: '陶喆', url: 'https://www.youtube.com/watch?v=VC4KT__tx5g' };
  const merged = Core.mergeRecords(recommendations, [oldTao, custom, null]);
  assert.equal(merged.length, 13);
  assert.equal(merged.find(record => record.key === 'david-tao').credit, 'full album');
  assert.deepEqual(merged.find(record => record.key === 'my-track'), custom);
});
test('migration does not duplicate the same recording under another URL form', () => {
  const duplicate = { key: 'another-billie', title: 'Billie', artist: 'Billie', url: 'https://youtu.be/guGu1QVU1G4?si=tracking', custom: true };
  assert.equal(Core.mergeRecords(recommendations, [duplicate]).length, recommendations.length);
});
test('a growing collection stays paged and deleting the last page never strands the shelf', () => {
  const list = Array.from({length: 13}, (_, index) => index);
  assert.deepEqual(Core.shelfPage(list, 0, 4).items, [0, 1, 2, 3]);
  assert.deepEqual(Core.shelfPage(list, 3, 4).items, [12]);
  const shrunk = Core.shelfPage(list.slice(0, 12), 3, 4);
  assert.equal(shrunk.page, 2); assert.deepEqual(shrunk.items, [8, 9, 10, 11]);
  assert.equal(Core.shelfPage(list, 0, 2).items.length, 2);
  assert.equal(Core.shelfPage([], 99, 4).page, 0);
});
