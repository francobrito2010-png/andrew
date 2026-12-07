/* Surco — tocadiscos para la TV con el teléfono como control remoto.
   Sin servidor propio: TV y teléfono se hablan a través de ntfy.sh (relay público, gratis).
   En la misma máquina también usa BroadcastChannel (útil para probar en dos pestañas). */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const qs = new URLSearchParams(location.search);
const RELAY = 'https://ntfy.sh/';
const BASE = location.origin + location.pathname;
const PALETTES = [
  ['#3f8f98', '#e2453c'], ['#2c3e66', '#f0a23b'], ['#5b3a7a', '#ef5f8f'],
  ['#1f6f5c', '#f2c14e'], ['#7a2e2e', '#e98a4f'], ['#244a7a', '#41c1c9']
];
const DEMOS = [
  {k: 'mp3', id: '0', t: 'Horizonte de cobre', a: 'Downtempo · Demo'},
  {k: 'mp3', id: '1', t: 'Luz de medianoche', a: 'Ambient · Demo'},
  {k: 'mp3', id: '2', t: 'Pulso nocturno', a: 'Electrónica · Demo'},
  {k: 'mp3', id: '3', t: 'Jardín interior', a: 'Lo-fi · Demo'}
];
const ICON_PLAY = 'M8 5v14l11-7z', ICON_PAUSE = 'M6 5h4v14H6zm8 0h4v14h-4z';
const rid = () => Math.random().toString(36).slice(2, 10);
const fmt = s => !isFinite(s) || s < 0 ? '0:00' : Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

function thumb(it) {
  if (!it) return '';
  if (it.k === 'mp3') return 'art/' + it.id + '.webp';
  if (it.img) return it.img;
  if (it.k === 'yt' && it.id) return 'https://i.ytimg.com/vi/' + it.id + '/hqdefault.jpg';
  return '';
}
const srcName = it => ({mp3: 'Demo local', yt: 'YouTube', sp: 'Spotify'})[it?.k] || '';

/* ---------- canal de comunicación ---------- */
function channel(code) {
  const seen = new Set();
  const subs = {};
  let bc = null;
  try { bc = new BroadcastChannel('surco-' + code); bc.onmessage = e => deliver(e.data.topic, e.data.msg); } catch (_) {}
  function deliver(topic, msg) {
    if (!msg || seen.has(msg._i)) return;
    seen.add(msg._i);
    (subs[topic] || []).forEach(f => f(msg));
  }
  const full = t => 'surco-' + code + '-' + t;
  return {
    send(topic, msg) {
      msg._i = rid();
      seen.add(msg._i);
      const body = JSON.stringify(msg);
      bc && bc.postMessage({topic, msg});
      return fetch(RELAY + full(topic), {method: 'POST', body}).then(r => r.ok, () => false);
    },
    listen(topic, fn, onState) {
      (subs[topic] = subs[topic] || []).push(fn);
      let es, retry = 1000;
      const open = () => {
        es = new EventSource(RELAY + full(topic) + '/sse');
        es.onopen = () => { retry = 1000; onState && onState(true); };
        es.onmessage = e => {
          try { const d = JSON.parse(e.data); if (d.event === 'message') deliver(topic, JSON.parse(d.message)); } catch (_) {}
        };
        es.onerror = () => {
          onState && onState(false);
          if (es.readyState === 2) { setTimeout(open, retry); retry = Math.min(retry * 2, 15000); }
        };
      };
      if ('EventSource' in window) open();
    }
  };
}

/* ---------- qué vista mostrar ---------- */
const remoteCode = (qs.get('r') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
if (remoteCode) startRemote(remoteCode);
else if (qs.has('tv') || matchMedia('(min-width: 900px)').matches) startTV();
else startJoin();

function startJoin() {
  $('join').hidden = false;
  $('joinForm').onsubmit = e => {
    e.preventDefault();
    const c = $('joinCode').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length === 6) location.href = BASE + '?r=' + c;
  };
}

/* =================================================================
   PANTALLA TV
   ================================================================= */
function startTV() {
  $('tv').hidden = false;
  document.title = 'Surco · TV';
  let code = localStorage.getItem('surco.code');
  if (!code) {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    code = Array.from({length: 6}, () => A[Math.floor(Math.random() * A.length)]).join('');
    localStorage.setItem('surco.code', code);
  }
  const link = BASE + '?r=' + code;
  $('code').textContent = code;
  drawQR(link);

  const saved = JSON.parse(localStorage.getItem('surco.state') || 'null');
  const S = {
    q: saved?.q?.length ? saved.q : DEMOS.slice(),
    i: Math.min(saved?.i || 0, (saved?.q?.length || 4) - 1),
    vol: saved?.vol ?? 80,
    playing: false,
    big: false
  };
  const save = () => localStorage.setItem('surco.state', JSON.stringify({q: S.q, i: S.i, vol: S.vol}));

  const tv = $('tv'), audio = $('audio');
  const ch = channel(code);
  let unlocked = false, yt = null, ytReady = false, ytQueued = null, sp = null, spReady = null;
  let pos = 0, dur = 0, lastPhone = 0;

  /* --- reproductores --- */
  function loadYT() {
    if (window.YT || loadYT.p) return;
    loadYT.p = 1;
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.append(s);
    window.onYouTubeIframeAPIReady = () => {
      yt = new YT.Player('yt', {
        width: '100%', height: '100%',
        playerVars: {autoplay: 1, controls: 0, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3},
        events: {
          onReady: () => { ytReady = true; yt.setVolume(S.vol); if (ytQueued) { ytQueued(); ytQueued = null; } },
          onStateChange: e => {
            if (cur()?.k !== 'yt') return;
            if (e.data === 1) setPlaying(true);
            else if (e.data === 2) setPlaying(false);
            else if (e.data === 0) next(true);
            if (e.data === 1 && cur().list) { // en listas actualiza el título
              const d = yt.getVideoData?.();
              if (d?.title) { cur().t = d.title; cur().a = d.author || 'YouTube'; cur().id = d.video_id || cur().id; render(); }
            }
          },
          onError: () => { flash('Este video no permite reproducirse fuera de YouTube. Saltando…'); setTimeout(() => next(true), 1500); }
        }
      });
    };
  }
  function loadSP() {
    if (spReady) return spReady;
    spReady = new Promise(res => {
      window.onSpotifyIframeApiReady = API => res(API);
      const s = document.createElement('script');
      s.src = 'https://open.spotify.com/embed/iframe-api/v1';
      document.head.append(s);
    });
    return spReady;
  }
  function stopAll() {
    audio.pause();
    try { ytReady && yt.stopVideo(); } catch (_) {}
    try { sp && sp.pause(); } catch (_) {}
  }

  const cur = () => S.q[S.i];
  function play(i, autostart = true) {
    if (i != null) S.i = (i + S.q.length) % S.q.length;
    const it = cur();
    if (!it) return;
    stopAll();
    pos = 0; dur = 0;
    tv.classList.remove('src-yt', 'src-sp', 'src-mp3');
    tv.classList.add('src-' + it.k);
    if (it.k === 'mp3') {
      audio.src = 'music/' + it.id + '.mp3';
      audio.volume = S.vol / 100;
      if (autostart) audio.play().catch(() => showStart());
    } else if (it.k === 'yt') {
      loadYT();
      const go = () => {
        if (it.list) yt.loadPlaylist({list: it.list, listType: 'playlist', index: 0});
        else autostart ? yt.loadVideoById(it.id) : yt.cueVideoById(it.id);
        yt.setVolume(S.vol);
      };
      ytReady ? go() : (ytQueued = go);
    } else if (it.k === 'sp') {
      loadSP().then(API => {
        const uri = 'spotify:' + it.type + ':' + it.id;
        if (sp) { sp.loadUri(uri); autostart && setTimeout(() => sp.play(), 600); return; }
        API.createController($('sp'), {uri, width: '100%', height: 152}, c => {
          sp = c;
          sp.addListener('ready', () => autostart && sp.play());
          sp.addListener('playback_update', e => {
            if (cur()?.k !== 'sp') return;
            pos = e.data.position / 1000; dur = e.data.duration / 1000;
            setPlaying(!e.data.isPaused);
            if (dur && pos >= dur - 0.5 && !e.data.isPaused) next(true);
          });
        });
      });
    }
    render(); save(); push();
  }
  function toggle() {
    const it = cur();
    if (!it) return;
    if (it.k === 'mp3') {
      if (!audio.src) return play();
      audio.paused ? audio.play().catch(showStart) : audio.pause();
    } else if (it.k === 'yt' && ytReady) {
      yt.getPlayerState() === 1 ? yt.pauseVideo() : yt.playVideo();
    } else if (it.k === 'sp' && sp) sp.togglePlay();
    else play();
  }
  function pause() { if (S.playing) toggle(); }
  function resume() { if (!S.playing) toggle(); }
  function next(auto) {
    const it = cur();
    if (it?.k === 'yt' && it.list && ytReady && !auto) { yt.nextVideo(); return; }
    if (auto && S.i === S.q.length - 1) { setPlaying(false); return; }
    play(S.i + 1);
  }
  function prev() {
    const it = cur();
    if (it?.k === 'yt' && it.list && ytReady) { yt.previousVideo(); return; }
    if (pos > 4) { seek(0); return; }
    play(S.i - 1);
  }
  function seek(p) {
    const it = cur();
    if (it.k === 'mp3' && audio.duration) audio.currentTime = p * audio.duration;
    else if (it.k === 'yt' && ytReady) yt.seekTo(p * yt.getDuration(), true);
    else if (it.k === 'sp' && sp && dur) sp.seek(p * dur);
  }
  function setVol(v) {
    S.vol = Math.max(0, Math.min(100, v | 0));
    audio.volume = S.vol / 100;
    try { ytReady && yt.setVolume(S.vol); } catch (_) {}
    save();
  }
  function setPlaying(on) {
    if (S.playing === on) return;
    S.playing = on;
    tv.classList.toggle('playing', on);
    tv.classList.toggle('paused', !on);
    $('tvPlayIcon').setAttribute('d', on ? ICON_PAUSE : ICON_PLAY);
    push();
  }
  audio.onplay = () => setPlaying(true);
  audio.onpause = () => setPlaying(false);
  audio.onended = () => next(true);

  /* --- pantalla --- */
  let hue = -1;
  function render() {
    const it = cur() || {};
    $('tTitle').textContent = it.t || 'Surco';
    const L = Math.max(...(it.t || 'Surco').split(' ').map(w => w.length), (it.t || '').length / 3);
    $('tTitle').style.fontSize = Math.min(5.6, 46 / Math.max(L, 1)) + 'vw';
    $('tArtist').textContent = it.a || '';
    $('tSrc').textContent = srcName(it);
    const img = thumb(it);
    const lab = $('label');
    lab.style.backgroundImage = img ? 'url("' + img + '")' : '';
    lab.classList.toggle('img', !!img);
    const h = S.i % PALETTES.length;
    if (h !== hue) {
      hue = h;
      tv.style.setProperty('--c1', PALETTES[h][0]);
      tv.style.setProperty('--c2', PALETTES[h][1]);
    }
    const ol = $('tQueue');
    ol.innerHTML = '';
    // muestra hasta 6 temas alrededor del actual
    const start = Math.max(0, Math.min(S.i - 1, S.q.length - 6));
    S.q.slice(start, start + 6).forEach((q, j) => {
      const n = start + j;
      const li = document.createElement('li');
      if (n === S.i) li.className = 'cur';
      li.innerHTML = '<span class="n"></span><span class="th"></span><span class="tx"><b></b><small></small></span><span class="eq"><i></i><i></i><i></i></span>';
      li.querySelector('.n').textContent = String(n + 1).padStart(2, '0');
      const t = thumb(q); if (t) li.querySelector('.th').style.backgroundImage = 'url("' + t + '")';
      li.querySelector('b').textContent = q.t;
      li.querySelector('small').textContent = q.a || srcName(q);
      ol.append(li);
    });
    tv.classList.toggle('bigvideo', S.big && it.k === 'yt');
  }
  function flash(msg) { $('tSrc').textContent = msg; }

  setInterval(() => {
    const it = cur();
    if (!it) return;
    if (it.k === 'mp3') { pos = audio.currentTime; dur = audio.duration || 0; }
    else if (it.k === 'yt' && ytReady) { try { pos = yt.getCurrentTime(); dur = yt.getDuration(); } catch (_) {} }
    $('tEl').textContent = fmt(pos);
    $('tDur').textContent = fmt(dur);
    $('tBar').style.width = dur ? (pos / dur * 100) + '%' : '0';
  }, 500);

  /* --- comunicación con el teléfono --- */
  let pushT = 0;
  function push() {
    clearTimeout(pushT);
    pushT = setTimeout(() => {
      if (Date.now() - lastPhone > 6 * 3600e3) return; // nadie conectado: no gastes mensajes
      ch.send('tv', {s: {q: S.q.slice(0, 40), i: S.i, playing: S.playing, vol: S.vol, big: S.big}, pos, dur, at: Date.now()});
    }, 250);
  }
  setInterval(() => { if (S.playing) push(); }, 20000);

  ch.listen('ph', m => {
    lastPhone = Date.now();
    $('tvConn').textContent = 'Teléfono conectado';
    $('tvConn').parentElement.classList.add('on');
    $('pair').classList.add('small');
    switch (m.c) {
      case 'hello': break;
      case 'toggle': unlocked ? toggle() : showStart(); break;
      case 'play': resume(); break;
      case 'pause': pause(); break;
      case 'next': next(); break;
      case 'prev': prev(); break;
      case 'goto': play(m.i); break;
      case 'seek': seek(m.p); break;
      case 'vol': setVol(m.v); break;
      case 'video': S.big = !S.big; render(); break;
      case 'add':
        if (m.now) { S.q.splice(S.i + 1, 0, m.item); play(S.i + 1); }
        else { S.q.push(m.item); render(); save(); }
        break;
      case 'remove':
        if (S.q.length <= 1) break;
        S.q.splice(m.i, 1);
        if (m.i < S.i) S.i--;
        else if (m.i === S.i) { S.i = Math.min(S.i, S.q.length - 1); play(S.i, S.playing); }
        render(); save();
        break;
      case 'reset': S.q = DEMOS.slice(); play(0, false); break;
    }
    push();
  });

  /* --- inicio y control remoto físico de la TV --- */
  function showStart() { $('start').hidden = false; $('startBtn').focus(); }
  $('startBtn').onclick = () => {
    unlocked = true;
    $('start').hidden = true;
    loadYT();
    play(S.i);
  };
  document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => ({prev, next: () => next(), toggle})[b.dataset.k]());
  document.addEventListener('keydown', e => {
    if (!$('start').hidden) return;
    const k = e.key;
    if (k === 'MediaPlayPause' || k === ' ' ) { toggle(); e.preventDefault(); }
    else if (k === 'MediaTrackNext' || k === 'ArrowRight' && !document.activeElement.matches('button')) next();
    else if (k === 'MediaTrackPrevious' || k === 'ArrowLeft' && !document.activeElement.matches('button')) prev();
    else if (k === 'ArrowUp' && !document.activeElement.matches('button')) setVol(S.vol + 5);
    else if (k === 'ArrowDown' && !document.activeElement.matches('button')) setVol(S.vol - 5);
    else if (k === 'Enter' && !document.activeElement.matches('button')) toggle();
  });
  render();
  setPlaying(false);
  tv.classList.add('paused');
  if (qs.has('auto')) $('startBtn').click(); else showStart();
}

function drawQR(text) {
  const box = $('qr');
  const fallback = () => {
    box.innerHTML = '<img alt="Código QR" src="https://api.qrserver.com/v1/create-qr-code/?margin=0&size=300x300&data=' + encodeURIComponent(text) + '">';
  };
  const tryDraw = (n) => {
    if (window.qrcode) {
      const q = qrcode(0, 'M'); q.addData(text); q.make();
      box.innerHTML = q.createSvgTag({cellSize: 4, margin: 0, scalable: true});
    } else if (n > 0) setTimeout(() => tryDraw(n - 1), 300);
    else fallback();
  };
  tryDraw(10);
}

/* =================================================================
   TELÉFONO (CONTROL REMOTO)
   ================================================================= */
function startRemote(code) {
  $('remote').hidden = false;
  document.title = 'Surco · Control';
  const ch = channel(code);
  let st = null, pos = 0, dur = 0, at = 0, heard = 0;
  const pill = $('rConn');
  const setConn = (cls, txt) => { pill.className = 'pill ' + cls; pill.lastElementChild.textContent = txt; };
  const send = m => ch.send('ph', m).then(ok => { if (!ok) msg('No se pudo enviar. Revisa tu conexión.', true); });

  ch.listen('tv', m => {
    if (!m.s) return;
    st = m.s; pos = m.pos || 0; dur = m.dur || 0; at = Date.now(); heard = Date.now();
    setConn('on', 'TV conectada · ' + code);
    render();
  }, open => {
    if (open) { setConn('', 'Buscando la TV…'); send({c: 'hello'}); }
  });
  // si la TV no responde, insiste
  setInterval(() => {
    if (Date.now() - heard > 45000) { setConn(heard ? 'off' : '', heard ? 'Sin respuesta de la TV' : 'Buscando la TV…'); send({c: 'hello'}); }
  }, 15000);

  function render() {
    const it = st.q[st.i] || {};
    $('rTitle').textContent = it.t || '—';
    $('rArtist').textContent = it.a || srcName(it);
    const img = thumb(it);
    $('rLabel').style.backgroundImage = img ? 'url("' + img + '")' : '';
    $('rDisc').classList.toggle('on', st.playing);
    $('rPlayIcon').setAttribute('d', st.playing ? ICON_PAUSE : ICON_PLAY);
    if (document.activeElement !== $('rVol')) $('rVol').value = st.vol;
    $('rVideo').hidden = it.k !== 'yt';
    $('rVideo').textContent = st.big ? 'Ver tocadiscos en TV' : 'Ver video en TV';
    const ol = $('rList');
    ol.innerHTML = '';
    st.q.forEach((q, n) => {
      const li = document.createElement('li');
      if (n === st.i) li.className = 'cur';
      li.innerHTML = '<span class="th"></span><span class="tx"><b></b><small></small></span><button class="x" aria-label="Quitar">×</button>';
      const t = thumb(q); if (t) li.querySelector('.th').style.backgroundImage = 'url("' + t + '")';
      li.querySelector('b').textContent = (n === st.i ? '▶ ' : '') + q.t;
      li.querySelector('small').textContent = q.a || srcName(q);
      li.querySelector('.tx').onclick = () => send({c: 'goto', i: n});
      li.querySelector('.x').onclick = () => send({c: 'remove', i: n});
      ol.append(li);
    });
  }
  setInterval(() => {
    if (!st) return;
    const p = st.playing ? pos + (Date.now() - at) / 1000 : pos;
    $('rBar').style.width = dur ? Math.min(100, p / dur * 100) + '%' : '0';
  }, 500);

  document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    if (navigator.vibrate) navigator.vibrate(12);
    if (b.dataset.c === 'toggle' && st) { st.playing = !st.playing; render(); }
    send({c: b.dataset.c});
  });
  $('rBar').parentElement && $('rBar').parentElement.addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect();
    send({c: 'seek', p: (e.clientX - r.left) / r.width});
  });
  let vt = 0;
  $('rVol').oninput = e => { clearTimeout(vt); vt = setTimeout(() => send({c: 'vol', v: +e.target.value}), 350); };
  $('rVideo').onclick = () => send({c: 'video'});

  const msg = (t, err) => { $('rMsg').textContent = t; $('rMsg').className = 'msg' + (err ? ' err' : ''); };
  $('rPaste').onclick = async () => {
    try { $('rUrl').value = (await navigator.clipboard.readText()).trim(); msg(''); }
    catch (_) { msg('Mantén pulsado el cuadro y elige «Pegar».', true); $('rUrl').focus(); }
  };
  async function add(now) {
    const item = parseLink($('rUrl').value.trim());
    if (!item) { msg('Ese enlace no es de YouTube ni de Spotify.', true); return; }
    msg('Buscando título…');
    try {
      const r = await fetch('https://noembed.com/embed?url=' + encodeURIComponent(item.url));
      const d = await r.json();
      if (d.title) item.t = d.title.slice(0, 90);
      if (d.author_name) item.a = d.author_name.slice(0, 60);
      if (item.k === 'sp' && d.thumbnail_url) item.img = d.thumbnail_url;
    } catch (_) {}
    delete item.url;
    await send({c: 'add', item, now});
    msg(now ? '▶ Sonando en la TV' : '＋ Añadido a la cola');
    $('rUrl').value = '';
  }
  $('rNow').onclick = () => add(true);
  $('rQueue').onclick = () => add(false);
}

function parseLink(raw) {
  let u;
  try { u = new URL(raw); } catch (_) { return null; }
  const h = u.hostname.replace(/^(www|m|music)\./, '');
  if (h === 'youtu.be' || h === 'youtube.com' || h === 'youtube-nocookie.com') {
    let id = h === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v');
    if (!id) { const m = u.pathname.match(/\/(shorts|embed|live)\/([\w-]{11})/); if (m) id = m[2]; }
    const list = u.searchParams.get('list');
    if (id && /^[\w-]{11}$/.test(id.slice(0, 11))) return {k: 'yt', id: id.slice(0, 11), t: 'YouTube', a: 'YouTube', url: u.href};
    if (list) return {k: 'yt', list, id: '', t: 'Lista de YouTube', a: 'YouTube', url: u.href};
    return null;
  }
  if (h === 'open.spotify.com') {
    const m = u.pathname.match(/(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
    if (m) return {k: 'sp', type: m[1], id: m[2], t: 'Spotify', a: 'Spotify', url: 'https://open.spotify.com/' + m[1] + '/' + m[2]};
  }
  return null;
}
})();
