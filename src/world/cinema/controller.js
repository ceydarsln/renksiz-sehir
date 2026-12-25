import { captionParts, cueAt, parseSubtitles } from '../../core/lexicon/subtitles.js';

const stamp = (t) => [Math.floor(t/60), Math.floor(t%60)].map(x => String(x).padStart(2,'0')).join(':');

export function createCinema(root, read) {
  root.innerHTML = `<div class="film-head">
      <h1>Sinema<span aria-hidden="true">✦</span></h1>
      <div class="film-files">
        <button type="button" data-file="sample" hidden>Örnek filme dön</button>
        <button type="button" data-file="video">Video seç</button>
        <button type="button" data-file="subs">Altyazı seç</button>
        <input hidden type="file" id="film-video" accept="video/*">
        <input hidden type="file" id="film-subs" accept=".srt,.vtt,text/vtt">
      </div>
    </div>
    <div class="film-grid">
      <section class="screen">
        <video controls playsinline preload="metadata" aria-label="Film"></video>
        <div class="caption" lang="en" aria-live="off"></div>
        <div class="movie-tools">
          <button type="button" class="again-line">↺ Repliği dinle</button>
          <label>Hız <select aria-label="Oynatma hızı">
            <option value="0.6">0,6×</option><option value="0.8">0,8×</option><option value="1" selected>1×</option><option value="1.25">1,25×</option>
          </select></label>
          <button type="button" class="hide-sub" aria-pressed="false">Altyazıyı gizle</button>
        </div>
      </section>
      <aside class="script-list">
        <h2></h2>
        <p class="film-info"></p>
        <div class="film-lines" aria-label="Replikler"></div>
        <div class="study-links"></div>
      </aside>
    </div>
    <p class="film-status" role="status"></p>
    <p class="film-guide">Bir repliğe dokunarak tekrar dinle. Yeşil kelimeleri daha önce öğrendin. Kendi videon için İngilizce SRT veya VTT altyazısı seçebilirsin. Dosyaların bu cihazda kalır.</p>`;
  const get = s => root.querySelector(s);
  const video = get('video');
  const lines = get('.film-lines');
  const caption = get('.caption');
  const links = get('.study-links');
  const status = get('.film-status');
  const repeat = get('.again-line');
  const mask = get('.hide-sub');
  const sample = get('[data-file="sample"]');
  let cues = [], url, current = -1, endAt = null, generation = 0, last = -1;
  let animation = 0;
  // Oynatıcının kendi zaman çubuğuyla gezinmeye başlayınca tek satır tekrarı biter.
  video.addEventListener('pointerdown', () => { endAt = null; });
  video.addEventListener('keydown', () => { endAt = null; });
  function paint(index, force = false) {
    if (index === current && !force) return;
    current = index;
    const cue = cues[index];
    if (cue) last = index;
    repeat.disabled = last === -1;
    lines.querySelector('[aria-current]')?.removeAttribute('aria-current');
    caption.replaceChildren();
    links.replaceChildren();
    if (!cue) return;
    const row = lines.children[index];
    row.setAttribute('aria-current', 'true');
    if (!lines.matches(':hover') && !lines.contains(document.activeElement)) {
      const y = row.offsetTop;
      if (y < lines.scrollTop || y + row.offsetHeight > lines.scrollTop + lines.clientHeight)
        lines.scrollTop = y - lines.clientHeight / 3;
    }
    for (const part of captionParts(cue.text, read().words)) {
      if (!part.learned) caption.append(part.text);
      else {
        const known = document.createElement('mark');
        known.textContent = part.text;
        caption.append(known);
      }
    }
    for (const play of cue.plays) {
      const a = document.createElement('a');
      a.href = '#tiyatro/' + play.id;
      a.textContent = 'Deyimi çalış →';
      const phrase = document.createElement('span');
      phrase.lang = 'en';
      phrase.textContent = play.phrase;
      links.append(phrase, a);
    }
  }
  function refresh() {
    if (endAt !== null && video.currentTime >= endAt) {
      const index = current;
      video.pause();
      endAt = null;
      if (index >= 0) video.currentTime = Math.max(cues[index].start, cues[index].end - .04);
      return;
    }
    paint(cueAt(cues,video.currentTime));
  }
  function track() {
    cancelAnimationFrame(animation);
    refresh();
    if (!video.paused) animation = requestAnimationFrame(track);
  }
  video.addEventListener('play',track);
  video.addEventListener('pause',() => { cancelAnimationFrame(animation); });
  video.addEventListener('seeked',refresh);
  video.addEventListener('timeupdate',refresh);
  video.addEventListener('error', () => { status.textContent = 'Bu video açılamadı. Tarayıcının desteklediği bir dosya seçebilirsin.'; });
  function loadLines(next) {
    cues = next;
    last = -1;
    endAt = null;
    lines.replaceChildren();
    const fragment = document.createDocumentFragment();
    cues.forEach((cue, i) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.dataset.index = i;
      const clock = document.createElement('time');
      clock.textContent = stamp(cue.start);
      const text = document.createElement('span');
      text.lang = 'en';
      text.textContent = cue.text;
      row.append(clock, text);
      if (cue.plays.length) {
        const badge = document.createElement('small');
        badge.textContent = 'Deyim';
        row.append(badge);
      }
      fragment.append(row);
    });
    lines.append(fragment);
    const count = new Set(cues.flatMap(c => c.plays)).size;
    get('.film-info').textContent = cues.length ? `${cues.length} replik · ${count} deyim` : 'Replikleri görmek için SRT veya VTT altyazısı seç.';
    mask.disabled = !cues.length;
    lines.scrollTop = 0;
    mask.setAttribute('aria-pressed','false');
    mask.textContent = 'Altyazıyı gizle';
    caption.classList.remove('concealed');
    paint(cueAt(cues, video.currentTime),true);
    if (!video.currentTime && cues[0]?.start < .6) paint(0);
  }
  function source(file, movie = file) {
    video.pause();
    if (url) URL.revokeObjectURL(url);
    get('[data-file="subs"]').disabled = false;
    url = URL.createObjectURL(movie);
    video.poster = file ? '' : 'media/party.png';
    video.src = url;
    get('h2').textContent = file ? file.name : 'Yağmurda Sürpriz';
    get('select').value = '1';
    video.playbackRate = 1;
    sample.hidden = !file;
    status.textContent = '';
    loadLines([]);
  }
  async function demo() {
    const version = ++generation;
    get('[data-file="subs"]').disabled = true;
    video.pause();
    status.textContent = 'Film açılıyor…';
    try {
      // Basit statik sunucular HTTP Range desteği vermeyebilir. Kısa filmi
      // tek seferde alıp dosya gibi açmak, her repliğe doğru zamanda atlatır.
      const [movie, response] = await Promise.all([fetch('media/party.mp4'), fetch('media/party-en.vtt')]);
      if (!movie.ok || !response.ok) throw Error();
      const [blob, raw] = await Promise.all([movie.blob(), response.text()]);
      if (generation !== version) return;
      source(null, blob);
      loadLines(parseSubtitles(raw));
    } catch {
      if (generation !== version) return;
      get('[data-file="subs"]').disabled = !url;
      status.textContent = 'Film açılamadı. Yeniden denemek için örnek filme dön.';
      sample.hidden = false;
    }
  }
  async function replay(index) {
    const cue = cues[index];
    if (!cue || cue.start >= video.duration) {
      status.textContent = 'Bu replik videonun süresi dışında. Altyazının doğru filme ait olduğunu kontrol et.';
      return;
    }
    status.textContent = '';
    endAt = cue.end;
    video.currentTime = cue.start + .001;
    paint(index,true);
    try { await video.play(); }
    catch (e) { if (e.name !== 'AbortError') status.textContent = 'Videoyu oynatıcıdan başlatıp tekrar dene.'; }
  }
  sample.addEventListener('click',demo);
  for (const kind of ['video','subs']) {
    const input = get('#film-' + kind);
    get('[data-file="' + kind + '"]').addEventListener('click', () => input.click());
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      input.value = '';
      const version = ++generation;
      if (kind === 'video') return source(file);
      try {
        const next = parseSubtitles(await file.text());
        if (version !== generation) return;
        if (!next.length) throw Error();
        loadLines(next);
        sample.hidden = false;
        status.textContent = file.name + ' yüklendi.';
      } catch {
        if (version === generation) status.textContent = 'Geçerli bir altyazı bulunamadı. Zaman kodlu SRT veya WebVTT dosyası seç.';
      }
    });
  }
  lines.addEventListener('click', e => {
    const row = e.target.closest('[data-index]');
    if (row) replay(Number(row.dataset.index));
  });
  repeat.addEventListener('click', () => replay(last));
  get('select').addEventListener('change', e => { video.playbackRate = Number(e.target.value); });
  mask.addEventListener('click', () => {
    const hidden = caption.classList.toggle('concealed');
    mask.setAttribute('aria-pressed', String(hidden));
    mask.textContent = hidden ? 'Altyazıyı göster' : 'Altyazıyı gizle';
  });
  return {
    open() {
      if (!url) demo();
      else paint(current,true);
    },
    pause() { video.pause(); endAt = null; },
  };
}
