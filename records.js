/* A one-time selection from the user's YouTube Music "Listen again" and liked
   songs, reviewed December 9, 2026. Public album/track links only; no account IDs,
   private playlist IDs, credentials, or automated listening-history collection. */
(function (root) {
  const records = [
    { key: 'tao-peace', title: '太平盛世', artist: '陶喆 · David Tao', credit: 'full album', url: 'https://music.youtube.com/playlist?list=OLAK5uy_nnHS1Z_thhHIkzectGZ4Zf54u4X6B_iuE', art: 'wine', sleeve: '太平\n盛世', note: 'From your rotation · Susan 说 / 她的歌', caption: 'DAVID TAO / ON REPEAT', kind: 'ALBUM' },
    { key: 'jixi', title: '冀西南林路行', artist: '万能青年旅店', credit: 'full album', url: 'https://music.youtube.com/playlist?list=OLAK5uy_nZSrCZQvkrv-FCYvcxwY5azyX8FDjU2Ys', art: 'olive', sleeve: '冀西南\n林路行', note: 'From your rotation · settle into the whole record.', caption: 'OMNIPOTENT YOUTH SOCIETY', kind: 'ALBUM' },
    { key: 'aaa-live', title: 'AAA LIVE', artist: 'HYUKOH × 落日飞车', credit: 'live album', url: 'https://music.youtube.com/playlist?list=OLAK5uy_kz-GNT2jxjErZ8N1rJO4RnrKSBMwaJcfw', art: 'ochre', sleeve: 'AAA\nLIVE', note: 'From your rotation · a little live-room energy.', caption: 'HYUKOH / SUNSET ROLLERCOASTER', kind: 'LIVE ALBUM' },
    { key: 'khalil-four', title: '四人游', artist: '方大同 × 薛凯琪', credit: '爱爱爱', url: 'https://music.youtube.com/watch?v=Kyds6CZBdfM', art: 'blue', sleeve: '四人游', note: 'From your likes · one more time.', caption: 'KHALIL FONG / FIONA SIT', kind: 'LIKED TRACK' },
    { key: 'tinashe-bb', title: 'BB/ANG3L', artist: 'Tinashe', credit: 'full album', url: 'https://music.youtube.com/playlist?list=OLAK5uy_lNPkPUio0nYvVMhq7dnYxgyC2_3-R2M8I', art: 'wine', sleeve: 'BB/\nANG3L', note: 'From your rotation · Needs is in your likes, too.', caption: 'TINASHE / AFTER HOURS', kind: 'ALBUM' },
    { key: 'sza-lana', title: 'SOS Deluxe: LANA', artist: 'SZA', credit: 'full album', url: 'https://music.youtube.com/playlist?list=OLAK5uy_nLK1VCuvYYj93exmzQm-HmmXxseh3Wm7I', art: 'olive', sleeve: 'SZA\nLANA', note: 'From your likes · the home of What Do I Do.', caption: 'SZA / SOS DELUXE', kind: 'ALBUM' },
    { key: 'david-tao', title: '黑色柳丁', artist: '陶喆 · David Tao', credit: 'full album', url: 'https://music.youtube.com/playlist?list=OLAK5uy_mebyylun1SqiZDJizMM3yAMemdqrwOuS4', art: 'tao', sleeve: '黑色\n柳丁', note: 'From your library · 讨厌红楼梦 / 月亮代表谁的心', caption: 'DAVID TAO / BLACK TANGERINE', kind: 'ALBUM' },
    { key: 'lee-2', title: 'Lo-fi of Lee 2', artist: 'Lee', credit: 'full album', url: 'https://music.youtube.com/playlist?list=OLAK5uy_nGUFB2fXHFXX8vi7A3lLF1nQGMHjUf_wU', art: 'lofi', sleeve: 'Lo-fi\nof Lee 2', note: 'From your rotation · a familiar place to focus.', caption: 'LEE / QUIET HOURS', kind: 'ALBUM' },
    { key: 'billie-rain', title: 'sings you to sleep', artist: 'Billie Eilish', credit: 'rain mix by raindrops…', url: 'https://www.youtube.com/watch?v=guGu1QVU1G4', art: 'billie', sleeve: 'Billie\nEilish', note: 'From your likes · this mix already includes rain.', caption: 'SOFT RAIN & LATE NIGHTS', kind: 'RAIN MIX' },
    { key: 'satellite', title: 'Satellite', artist: '落日飞车 × 窦靖童', credit: 'QUIT QUIETLY', url: 'https://music.youtube.com/watch?v=4hZ2pKtjfgE', art: 'blue', sleeve: 'Satellite', note: 'From your likes · a softer landing.', caption: 'SUNSET ROLLERCOASTER / LEAH DOU', kind: 'LIKED TRACK' },
    { key: 'tinashe-used-to', title: 'Like I Used To', artist: 'Tinashe', credit: 'single', url: 'https://music.youtube.com/watch?v=36rApCT7CeI', art: 'ochre', sleeve: 'Like I\nUsed To', note: 'From your likes · keep it on repeat.', caption: 'TINASHE / A PERSONAL FAVORITE', kind: 'LIKED TRACK' },
    { key: 'lofi-girl', title: 'a quiet afternoon', artist: 'Lofi Girl', credit: 'lofi hip hop radio', url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk', art: 'lofi', sleeve: 'Quiet\nhours.', note: 'Your original radio station, still here.', caption: 'BEATS TO STUDY / RELAX TO', kind: 'RADIO' }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = records;
  else root.MuseumRecords = records;
})(globalThis);
