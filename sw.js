/* PONKEY service worker
   目的:
   ・「ホーム画面に追加」の要件(fetchハンドラ付きSW)を満たす
   ・オフラインでもアプリが開ける(DIALOGUE等は外部依存が少なく完全オフライン動作)
   方針:
   ・HTML(ドキュメント)は network-first → 更新を即反映、オフライン時はキャッシュ
   ・自前の JS/CSS も network-first (共通ライブラリ ponkey.js の更新を確実に配るため)
   ・フォント等の外部リソースは cache-first(変わらないので)
   ・DUET の Magenta/TensorFlow CDN は大きいのでキャッシュしない(要ネットのまま)
   ・JAM の Magenta RT 2 モデル (Hugging Face, 約450MB) は SW を通さない。jam.html 自身が CacheStorage
     `ponkey-mrt2-*` に置くので、activate で消さない (消すと版を上げるたびに全員が450MB 落とし直す)
   ・DUET / DUET 2 の AI モデル (models/melody_rnn, 約14MB) は下の cache-first で、初回に読んだときにキャッシュされる
     (CORE に入れるとインストールのたびに全員が14MB 落とすので入れない)
*/
const CACHE = 'ponkey-v285';
const CORE = [
  './', './index.html',
  './ponkey.js',                       // 全アプリ共通の BLE クライアント
  './lesson.html',
  './sync.html', './sequence.html', './loops.html', './groove.html', './groove-engine.js',
  './invaders.html', './invaders2.html', './trance.html', './trance-inst.js', './mood.html', './drawing.html', './scale.html', './dialogue.html', './duet.html', './duet2.html', './echo.html',
  './mirror.html', './step.html', './jam.html', './dance.html', './harmony.html', './wave.html', './sound-set.html', './arp.html', './arp2.html', './play.js', './play.css', './homing.html', './beeline.html', './cue.html', './acorns.html', './busker.html', './tutti.html', './dunes.html', './tonton.html', './attic.html', './snowball.html', './roost.html', './whisper.html', './solo.html', './bones.html', './parry.html', './puppet.html', './snap.html', './swans.html', './kettle.html', './parcel.html', './cups.html', './peek.html', './wire.html', './chairs.html', './shade.html', './bowl.html', './totem.html', './twang.html', './doze.html', './pour.html', './seesaw.html', './flip.html', './again.html', './suzu.html', './half.html', './claw.html', './dive.html', './gears.html', './curl.html', './honk.html', './stroke.html', './pillow.html', './rope.html', './parrot.html', './hatch.html', './swing.html', './potato.html', './karuta.html', './lander.html', './tops.html', './frogs.html', './safe.html', './parade.html', './juggle.html', './bubble.html', './circuit.html', './lift.html', './tiptoe.html', './tandem.html', './hush.html', './herd.html', './lantern.html', './whistler.html', './putt.html', './ski.html', './train.html', './drizzle.html', './hockey.html', './sonar.html', './sunrise.html', './cake.html', './pinball.html', './maestro.html', './comet.html', './domino.html', './hop.html', './game.js', './catnap.html', './life.html', './melt.html', './choir.html', './bouquet.html', './pendulum.html', './morse.html', './moles.html', './metro.html', './kaleido.html', './dice.html', './tales.html', './tide.html', './fishing.html', './mochi.html', './hanetsuki.html', './omikuji.html', './joya.html', './fireworks.html', './candles.html', './brush.html', './breeze.html', './daily.html', './loom.html', './windows.html', './tug.html', './chime.html', './slide.html', './pairs.html', './pocket.html', './lullaby.html', './namesong.html', './copycat.html', './garden.html', './round.html', './marble.html', './orbit.html', './ocarina.html', './ocarina-data.js', './bells.html', './bells-songs.js', './sound-set-engine.js',
  './songbook.html', './songbook.js',
  './ponkey-sound-guide.html',
  './manifest.json', './icon-192.png', './icon-512.png', './icon-180.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(CORE.map(u => c.add(u))))  // 1つ失敗しても他は続行
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && !k.startsWith('ponkey-mrt2')).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// network-first でも素の fetch(req) はブラウザの HTTP キャッシュを使う。GitHub Pages は max-age=600 なので、
// 直したのに最大10分 古い版が出続けた (2026-10-26 DRAWING)。no-cache = 毎回サーバーに確かめる (変わってなければ 304 で軽い)
const fresh = req => new Request(req, { cache: 'no-cache' });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // JAM のモデル (Hugging Face / その CDN) は大きいので SW を通さない (jam.html が自分でキャッシュする)
  if (/(^|\.)huggingface\.co$|(^|\.)hf\.co$/.test(url.host)) return;

  // HTMLドキュメント: network-first(新しい版を優先、ダメならキャッシュ)
  if (req.mode === 'navigate' || req.destination === 'document') {
    e.respondWith(
      fetch(fresh(req))
        .then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; })
        .catch(() => caches.match(req).then(m => m || caches.match('./index.html')))
    );
    return;
  }

  // 自前の JS/CSS/JSON は network-first。JSON は曲データ (songs/*/song.json・kit.json) を直したとき古いのが残らないように。cache-first だと ponkey.js を更新しても
  // CACHE バージョンを上げるまで利用者に古い版が配られ続ける (実際に起きた)
  if (url.origin === location.origin && /\.(js|css|json)$/.test(url.pathname)) {
    e.respondWith(
      fetch(fresh(req))
        .then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; })
        .catch(() => caches.match(req))
    );
    return;
  }

  // フォント等の静的: cache-first(なければ取得してランタイムキャッシュ)
  e.respondWith(
    caches.match(req).then(m => m || fetch(req).then(r => {
      const okToCache = r.ok && (url.origin === location.origin || /gstatic\.com$/.test(url.host));
      if (okToCache) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
      return r;
    }).catch(() => m))
  );
});
