// ===================== CONTENT =====================
// Everything still marked PLACEHOLDER is waiting for the band's real content.

// PLACEHOLDER: the big video next to the intro text. youtubeId is the part after v= in the YouTube link;
// without one, a dark placeholder tile is shown.
const MAIN_VIDEO = { title: 'Holding Back the Years (live)', youtubeId: '' };

// PLACEHOLDER: the videos in the Media section.
const VIDEOS = [
  { title: 'Stars (live)', youtubeId: '' },
  { title: 'Something Got Me Started (live)', youtubeId: '' },
];

// The eight members. PLACEHOLDER: their photos and bios. photo is a square picture, e.g. 'assets/naam.jpg' (360 x 360 is enough);
// without one, a grey circle is shown.
const BIO_PLACEHOLDER = 'Hier komt een korte bio van twee à drie zinnen: wie is het, wat speelt die al het langst en wat brengt die mee naar Simply Said. Zo lang mag een bio ongeveer zijn.';
const MEMBERS = [
  { name: 'Bryan', role: 'Leadzang', photo: '', bio: BIO_PLACEHOLDER },
  { name: 'Laurien', role: 'Achtergrondzang', photo: '', bio: BIO_PLACEHOLDER },
  { name: 'Xavier', role: 'Saxofoon', photo: '', bio: BIO_PLACEHOLDER },
  { name: 'Jos', role: 'Trompet', photo: '', bio: BIO_PLACEHOLDER },
  { name: 'Lorenz', role: 'Toetsen', photo: '', bio: BIO_PLACEHOLDER },
  { name: 'Ruben', role: 'Gitaar', photo: '', bio: BIO_PLACEHOLDER },
  { name: 'Michel', role: 'Bas', photo: '', bio: BIO_PLACEHOLDER },
  { name: 'Robin', role: 'Drums', photo: '', bio: BIO_PLACEHOLDER },
];

// PLACEHOLDER: the photo gallery. Each photo lives in assets/gallery/ as <name>-400.jpg, -720.jpg, -1080.jpg
// (the grid, by screen width) and <name>-xl.jpg (the enlarged view).
// [name, height when 720 wide, what's in the photo (alt text)]. Without a name, a grey tile of that shape is shown.
const GALLERY_DIR = 'assets/gallery/';
const PHOTOS = [
  ['', 480, 'Voorbeeldfoto'],
  ['', 960, 'Voorbeeldfoto'],
  ['', 405, 'Voorbeeldfoto'],
  ['', 540, 'Voorbeeldfoto'],
  ['', 720, 'Voorbeeldfoto'],
  ['', 540, 'Voorbeeldfoto'],
  ['', 480, 'Voorbeeldfoto'],
  ['', 900, 'Voorbeeldfoto'],
  ['', 480, 'Voorbeeldfoto'],
];

// ===================== AGENDA SETTINGS =====================

// The sheet holds the gigs of all bands. Only rows whose "Band" cell equals
// this label (not case sensitive) are shown.
const BAND_LABEL = 'Simply Said';

// "Published to the web" CSV link of the shared agenda sheet.
const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT6ql9eeunAAc-XCw5Gll8KzgT7UqEOuurBkcigpWr9mu80wfpu3tCT8HxdJNF_pJ3NhY4ikf2C7sfT/pub?gid=293892753&single=true&output=csv';

// Header names in the first row of the sheet (not case sensitive). Maps is optional.
const COLUMNS = {
  band: 'Band',
  date: 'Date',
  time: 'Time',
  project: 'Project',
  venue: 'Venue',
  city: 'Location',
  private: 'Private',
  tickets: 'Tickets',
  maps: 'Maps',
};

// Earlier shows are listed under "Hier speelden we al", newest first (private ones stay out).
// Once that list gets long, put the dates of the biggest shows here (as '2027-06-27'): only those stay in view,
// the others open with "Bekijk alle optredens". Empty: every earlier show is listed.
const FEATURED = [];

// ===================== HELPERS =====================

const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const WEEKDAYS = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Minimal CSV parser: handles quoted fields, escaped quotes and line breaks inside quotes.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

// Accepts 2026-12-12, 12/12/2026, 12-12-2026, 12.12.2026 (day first) and 2-digit years.
function parseDate(value) {
  const s = (value || '').trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
  if (m) {
    const year = Number(m[3]) < 100 ? 2000 + Number(m[3]) : Number(m[3]);
    return new Date(year, Number(m[2]) - 1, Number(m[1]));
  }
  return null;
}

function isoDate(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

// Only real web addresses; "www.site.be" or "site.be/x" gets https:// in front.
function parseUrl(value) {
  const v = (value || '').trim();
  if (/^https?:\/\/\S+$/i.test(v)) return v;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(v)) return 'https://' + v;
  return '';
}

// A grey picture with a photo icon, w x h, for photos that don't exist yet.
function placeholderImage(w, h) {
  const icon = Math.min(w, h) / 6;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">'
    + '<rect width="100%" height="100%" fill="#DCDCD9"/>'
    + '<g transform="translate(' + (w - icon) / 2 + ' ' + (h - icon) / 2 + ') scale(' + icon / 40 + ')" fill="none" stroke="#9A9AA0" stroke-width="1">'
    + '<rect x="4" y="7" width="32" height="26" rx="2"/><circle cx="14" cy="16" r="3"/><path d="M4 30 L15 21 L22 27 L29 20 L36 27"/></g></svg>';
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

// ===================== TITLE INTO THE MENU =====================

// Font size of the title once it sits in the menu bar: next to the pills, or under them when they don't fit side by side (phones).
const DOCKED_SIZE = 20;
const DOCKED_SIZE_STACKED = 15;
// In the bar the tagline sits under the title, just as wide as the title, but never smaller than this (px).
const TAGLINE_MIN_SIZE = 9;
// Space between the title and the tagline in the bar (px).
const LOCKUP_GAP = 2;

// The title and the tagline scroll with the page until you're DOCK_AT px down, then glide together into the menu bar
// in one smooth, timed move (the length and curve are --dock-time and --dock-ease in style.css). Meanwhile the hero
// closes up underneath them: the places they leave fold away and the rest of the page slides up with the same timing.
// Back above UNDOCK_AT px it all goes the other way. The gap between the two keeps them from flipping back and forth
// around one spot. A jump of more than INSTANT_AFTER px in one go (a restored scroll position, the End key) docks
// at once, without the glide.
const DOCK_AT = 24;
const UNDOCK_AT = 8;
const INSTANT_AFTER = 400;

// The glide runs on the graphics card (only transform changes), so the page's own scrolling never makes it stutter.
// It goes from wherever the text is drawn at that moment, also halfway through a glide the other way.
function setupTitleDock() {
  const root = document.documentElement;
  const header = document.getElementById('nav');
  const pill = document.getElementById('pill');
  const title = document.getElementById('title');
  const tagline = document.getElementById('tagline');
  if (!header || !pill || !title || !tagline || !title.animate) return;

  // the two pieces of text that travel, and where each one sits in the bar (filled in by measure)
  const travellers = [
    { el: title, vars: ['--dock-x', '--dock-y', '--dock-scale'], dock: null },
    { el: tagline, vars: ['--tag-x', '--tag-y', '--tag-scale'], dock: null },
  ];
  // everything under the hero buttons, which slides up (or down) as the hero closes (or opens)
  const content = ['.hero-photo', 'main', '.site-footer']
    .map((selector) => document.querySelector(selector))
    .filter(Boolean);
  // the Boek ons button and social icons: they fold away too (the menu has its own Boek ons), fading out while
  // they slide up with the content, and fading back in on the way down
  const actions = document.querySelector('.hero-actions');
  let contentGlides = [];
  let docked = false;

  function timing() {
    const style = getComputedStyle(root);
    return {
      duration: parseFloat(style.getPropertyValue('--dock-time')) || 0,
      easing: style.getPropertyValue('--dock-ease').trim() || 'ease-out',
    };
  }

  // Untouched sizes of a piece of text (offset sizes ignore transforms, so also while docked or gliding).
  // ink is the width of the letters alone: without the left padding that balances the letter-spacing,
  // and without the letter-spacing after the last letter.
  function size(el) {
    const style = getComputedStyle(el);
    const font = parseFloat(style.fontSize);
    const pad = parseFloat(style.paddingLeft);
    return { font, pad, width: el.offsetWidth, height: el.offsetHeight, ink: el.offsetWidth - 2 * pad };
  }

  function measure() {
    const width = root.clientWidth;
    const gutter = parseFloat(getComputedStyle(header).paddingRight);
    const menu = { left: pill.offsetLeft, top: pill.offsetTop, width: pill.offsetWidth, height: pill.offsetHeight };
    const t = size(title);
    const g = size(tagline);

    // the title at the given size with the tagline under it, as wide as the title where that's big enough to read
    function lockup(titleSize) {
      const ts = titleSize / t.font;
      const gs = Math.max(TAGLINE_MIN_SIZE / g.font, (t.ink * ts) / g.ink);
      return { ts, gs, width: Math.max(t.ink * ts, g.ink * gs), height: t.height * ts + LOCKUP_GAP + g.height * gs };
    }

    const row = gutter + lockup(DOCKED_SIZE).width + 24 + menu.width + gutter <= width;
    const L = lockup(row ? DOCKED_SIZE : DOCKED_SIZE_STACKED);
    let top, titleLeft, tagLeft, navHeight;
    if (row) {
      top = menu.top + menu.height / 2 - L.height / 2;   // the two lines centred next to the pills
      titleLeft = gutter;                                  // both lines start at the gutter
      tagLeft = gutter;
      navHeight = menu.top * 2 + menu.height;
    } else {
      top = menu.top + menu.height + 6;                    // under the pills, each line centred
      titleLeft = (width - t.ink * L.ts) / 2;
      tagLeft = (width - g.ink * L.gs) / 2;
      navHeight = top + L.height + 8;
    }

    // the padding sits before the first letter, so the box starts that much further left
    travellers[0].dock = { x: titleLeft - t.pad * L.ts, y: top, scale: L.ts, width: t.width };
    travellers[1].dock = { x: tagLeft - g.pad * L.gs, y: top + t.height * L.ts + LOCKUP_GAP, scale: L.gs, width: g.width };
    travellers.forEach((tr) => {
      root.style.setProperty(tr.vars[0], tr.dock.x + 'px');
      root.style.setProperty(tr.vars[1], tr.dock.y + 'px');
      root.style.setProperty(tr.vars[2], String(tr.dock.scale));
    });
    root.style.setProperty('--pill-shift', (row ? width - gutter - (menu.left + menu.width) : 0) + 'px');
    root.style.setProperty('--nav-h', Math.round(navHeight) + 'px');
  }

  function stopGlides() {
    travellers.forEach((tr) => { if (tr.glide) { tr.glide.cancel(); tr.glide = null; } });
    contentGlides.forEach((glide) => glide.cancel());
    contentGlides = [];
  }

  function transform(x, y, scale) {
    return 'translate(' + x + 'px, ' + y + 'px) scale(' + scale + ')';
  }

  // moveContent false: the hero closes up at once (used before the browser scrolls to a section, see below)
  function setDocked(value, animate, moveContent = animate) {
    if (value === docked) return;
    // where each piece of text and the content are drawn right now, also in the middle of a glide
    const before = travellers.map((tr) => tr.el.getBoundingClientRect());
    const contentBefore = content.length ? content[0].getBoundingClientRect().top : 0;
    const actionsBefore = actions ? actions.getBoundingClientRect().top : 0;
    stopGlides();
    docked = value;
    root.classList.toggle('is-docked', docked);
    const { duration, easing } = timing();
    if (!animate || !duration) return;

    if (moveContent && content.length) {
      // the content now sits higher (or lower) in the page; it starts where it was drawn and slides to its new place
      const shift = contentBefore - content[0].getBoundingClientRect().top;
      if (Math.abs(shift) > 0.5) {
        contentGlides = content.map((el) => el.animate(
          [{ transform: 'translateY(' + shift + 'px)' }, { transform: 'translateY(0px)' }],
          { duration, easing },
        ));
        if (actions) {
          // the buttons move along with the content: same distance, same timing; only their fade differs
          const y = (px) => 'translateY(' + px + 'px)';
          const keyframes = docked
            ? [
              { transform: y(actionsBefore - actions.getBoundingClientRect().top), opacity: 1, visibility: 'visible' },
              { opacity: 0, offset: 0.45 },
              { transform: y(actionsBefore - actions.getBoundingClientRect().top - shift), opacity: 0, visibility: 'visible' },
            ]
            : [
              { transform: y(shift), opacity: 0, visibility: 'visible' },
              { opacity: 0, offset: 0.35 },
              { transform: y(0), opacity: 1, visibility: 'visible' },
            ];
          contentGlides.push(actions.animate(keyframes, { duration, easing }));
        }
      }
    }

    travellers.forEach((tr, i) => {
      const r = before[i];
      const scale = r.width / tr.dock.width;
      let from, to;
      if (docked) {
        // fixed in the bar: the transform places it in the viewport
        from = transform(r.left, r.top, scale);
        to = transform(tr.dock.x, tr.dock.y, tr.dock.scale);
      } else {
        // back in the page: the transform is relative to its place there
        const home = tr.el.getBoundingClientRect();
        from = transform(r.left - home.left, r.top - home.top, scale);
        to = transform(0, 0, 1);
      }
      tr.glide = tr.el.animate([{ transform: from }, { transform: to }], { duration, easing });
    });
  }

  function onScroll() {
    const y = window.scrollY;
    if (!docked && y > DOCK_AT) setDocked(true, y <= DOCK_AT + INSTANT_AFTER);
    else if (docked && y < UNDOCK_AT) setDocked(false, true);
  }

  // A menu link clicked at the top of the page: the browser works out where the section is right after this click
  // handler, so the hero closes up first (at once), or the section would have moved up by the time the page gets there.
  // The title and tagline still glide.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    const id = link ? link.getAttribute('href').slice(1) : '';
    if (!docked && id && id !== 'top' && document.getElementById(id)) setDocked(true, true, false);
  });

  let queued = false;
  function remeasure() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      // a glide that is underway would aim at the old spot: finish it at once
      stopGlides();
      measure();
    });
  }

  measure();
  // opened halfway down the page: straight into the bar, without a glide
  setDocked(window.scrollY > DOCK_AT, false);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  if (document.fonts) document.fonts.ready.then(remeasure);
}

// ===================== MENU: CURRENT SECTION =====================

// The pill of the section you're reading lights up: the last section whose top has passed 40% of the screen
// height, and the last section once the page is scrolled to the bottom.
function setupScrollSpy() {
  const links = Array.from(document.querySelectorAll('.pill a'));
  const sections = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));

  function spy() {
    const line = window.innerHeight * 0.4;
    let current = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= line) current = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = sections.length - 1;
    links.forEach((a, i) => {
      if (i === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);
  spy();
}

// ===================== VIDEOS =====================

// A thumbnail until clicked, then the YouTube player. Only one video plays at a time: the players talk to the page
// through YouTube's postMessage protocol (enablejsapi=1), and whenever one starts playing the others pause.
const YT_HOST = 'https://www.youtube-nocookie.com';
const players = [];

function ytSend(frame, message) {
  if (frame.contentWindow) frame.contentWindow.postMessage(JSON.stringify(message), YT_HOST);
}

function pauseAllBut(current) {
  players.forEach((p) => { if (p.frame !== current) ytSend(p.frame, { event: 'command', func: 'pauseVideo', args: '' }); });
}

window.addEventListener('message', (e) => {
  if (e.origin !== YT_HOST || typeof e.data !== 'string') return;
  const player = players.find((p) => p.frame.contentWindow === e.source);
  if (!player) return;
  let data;
  try { data = JSON.parse(e.data); } catch (err) { return; }
  player.heard = true;
  const state = data.event === 'onStateChange' ? data.info
    : (data.event === 'initialDelivery' || data.event === 'infoDelivery') && data.info ? data.info.playerState : null;
  if (state === 1) pauseAllBut(player.frame); // 1 = playing
});

function playVideo(button, video) {
  const frame = document.createElement('iframe');
  const player = { frame, heard: false };
  frame.className = 'yt-iframe';
  frame.src = YT_HOST + '/embed/' + encodeURIComponent(video.youtubeId) + '?autoplay=1&rel=0&enablejsapi=1'
    + (/^https?:/.test(location.origin) ? '&origin=' + encodeURIComponent(location.origin) : '');
  frame.title = video.title || 'Video';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  // ask the player to report its state changes; it isn't ready right at load, so repeat until it answers
  frame.addEventListener('load', () => {
    let tries = 0;
    const timer = setInterval(() => {
      if (player.heard || ++tries > 40) { clearInterval(timer); return; }
      ytSend(frame, { event: 'listening', id: players.indexOf(player) + 1, channel: 'widget' });
    }, 250);
  });
  pauseAllBut(null);
  players.push(player);
  button.replaceWith(frame);
}

function videoBlock(video) {
  const block = el('div', 'video');
  const frame = el('div', 'video-frame');

  if (video.youtubeId) {
    const button = el('button', 'yt');
    button.type = 'button';
    button.setAttribute('aria-label', 'Video afspelen: ' + video.title);
    const thumb = new Image();
    const base = 'https://i.ytimg.com/vi/' + encodeURIComponent(video.youtubeId) + '/';
    thumb.src = base + 'hqdefault.jpg';
    thumb.srcset = base + 'hqdefault.jpg 480w, ' + base + 'maxresdefault.jpg 1280w';
    thumb.sizes = '(max-width: 860px) 100vw, 700px';
    thumb.alt = '';
    thumb.loading = 'lazy';
    thumb.referrerPolicy = 'no-referrer';
    // not every video has a large thumbnail; YouTube then sends a tiny grey one
    const smallOnly = () => { thumb.removeAttribute('srcset'); };
    thumb.addEventListener('error', smallOnly);
    thumb.addEventListener('load', () => { if (thumb.naturalWidth <= 120) smallOnly(); });
    const play = el('span', 'play');
    play.setAttribute('aria-hidden', 'true');
    button.append(thumb, play);
    button.addEventListener('click', () => playVideo(button, video));
    frame.append(button);
  } else {
    frame.classList.add('video-placeholder');
    const play = el('span', 'play');
    play.setAttribute('aria-hidden', 'true');
    frame.append(el('span', 'video-label', 'Hier komt de video'), play);
  }

  block.append(frame);
  if (video.title) block.append(el('p', 'caption', video.title));
  return block;
}

function renderVideos() {
  const main = document.getElementById('main-video');
  if (main) main.append(videoBlock(MAIN_VIDEO));
  const list = document.getElementById('videos');
  if (list) VIDEOS.forEach((video) => list.append(videoBlock(video)));
}

// ===================== THE BAND =====================

const PERSON_ICON = '<svg aria-hidden="true" width="64" height="64" viewBox="0 0 40 40" fill="none" stroke="#9A9AA0" stroke-width="1.3"><circle cx="20" cy="15" r="6.5"/><path d="M7 35c1.6-7 6.6-10.5 13-10.5S31.4 28 33 35"/></svg>';

function renderMembers() {
  const host = document.getElementById('members');
  if (!host) return;
  MEMBERS.forEach((member) => {
    const card = el('article', 'member');
    const avatar = el('div', 'avatar');
    if (member.photo) {
      const img = new Image(360, 360);
      img.src = member.photo;
      img.alt = member.name + ', ' + member.role.toLowerCase();
      img.loading = 'lazy';
      img.decoding = 'async';
      avatar.append(img);
    } else {
      avatar.innerHTML = PERSON_ICON;
    }
    card.append(avatar, el('h3', '', member.name), el('p', 'role', member.role), el('p', 'bio', member.bio));
    host.append(card);
  });
}

// ===================== AGENDA =====================

const PIN = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"></path><circle cx="12" cy="9.5" r="2.5"></circle></svg>';

function showMessage(host, line, sub) {
  host.textContent = '';
  const p = el('p', 'state', line);
  if (sub) p.append(el('span', 'sub', sub));
  host.append(p);
}

function renderShows(host, shows) {
  if (shows.length === 0) {
    showMessage(host, 'Er staan momenteel geen optredens gepland.', 'Kom binnenkort nog eens terug.');
    return;
  }
  host.textContent = '';
  shows.forEach((show) => {
    const d = show.date;
    const card = el('article', 'show');

    const date = el('div', 'date');
    date.append(el('span', 'w', WEEKDAYS[d.getDay()]), el('span', 'd', String(d.getDate())), el('span', 'm', MONTHS[d.getMonth()]));
    if (show.time) date.append(el('span', 't', show.time + ' uur'));
    card.append(date);

    const info = el('div', 'info');
    const heading = el('h3', '', show.project || 'Optreden');
    if (show.isPrivate) heading.append(el('span', 'priv', 'Privé'));
    info.append(heading);
    if (!show.isPrivate) {
      const where = [show.venue, show.city].filter(Boolean).join(', ');
      if (where) {
        // a Maps column in the sheet wins; otherwise search Google Maps for venue + place
        const place = el('p', 'where');
        const link = el('a', 'where-link');
        link.href = parseUrl(show.maps) || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(where);
        link.target = '_blank';
        link.rel = 'noopener';
        link.setAttribute('aria-label', where + ' op de kaart');
        link.insertAdjacentHTML('beforeend', PIN);
        link.append(el('span', '', where));
        place.append(link);
        info.append(place);
      }
    }
    card.append(info);

    const tickets = parseUrl(show.tickets);
    if (tickets) {
      const link = el('a', 'tix', 'Tickets');
      link.href = tickets;
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute('aria-label', 'Tickets voor ' + (show.project || 'dit optreden'));
      card.append(link);
    }
    host.append(card);
  });
}

function setupPast() {
  const box = document.getElementById('past');
  const list = document.getElementById('past-list');
  const more = document.getElementById('past-more');

  function setOpen(open) {
    list.querySelectorAll('.folded').forEach((li) => { li.hidden = !open; });
    more.setAttribute('aria-expanded', open ? 'true' : 'false');
    more.textContent = open ? 'Toon minder' : 'Bekijk alle optredens';
  }
  more.addEventListener('click', () => setOpen(more.getAttribute('aria-expanded') !== 'true'));

  return function renderPast(shows) {
    list.textContent = '';
    // without any featured show among them, all shows are simply listed
    const anyFeatured = shows.some((s) => FEATURED.includes(isoDate(s.date)));
    let folded = 0;
    shows.forEach((show) => {
      const d = show.date;
      const li = el('li');
      if (anyFeatured && !FEATURED.includes(isoDate(d))) { li.className = 'folded'; folded++; }
      li.append(el('span', 'past-date', d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear()));
      const what = show.project || 'Optreden';
      const info = el('span', 'past-info');
      info.append(el('span', 'past-what', what));
      // the venue is left out when it only repeats the name of the event
      const where = [show.venue, show.city].filter((v) => v && v !== what).join(', ');
      if (where) info.append(el('span', 'past-where', where));
      li.append(info);
      list.append(li);
    });
    if (folded) setOpen(false);
    more.hidden = !folded;
    box.hidden = shows.length === 0;
  };
}

async function loadAgenda() {
  const host = document.getElementById('shows');
  if (!host) return;
  const renderPast = setupPast();

  try {
    const response = await fetch(SHEET_CSV_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);

    const rows = parseCsv((await response.text()).replace(/^﻿/, ''));
    const header = rows.shift().map((h) => h.trim().toLowerCase());
    const col = {};
    Object.keys(COLUMNS).forEach((key) => { col[key] = header.indexOf(COLUMNS[key].toLowerCase()); });
    if (col.band === -1 || col.date === -1) {
      throw new Error('Columns "' + COLUMNS.band + '" and "' + COLUMNS.date + '" not found in the sheet');
    }
    const cell = (row, key) => (col[key] === -1 ? '' : (row[col[key]] || '').trim());

    // every show of this band, oldest first
    const shows = rows
      .filter((row) => cell(row, 'band').toLowerCase() === BAND_LABEL.toLowerCase())
      .map((row) => ({
        date: parseDate(cell(row, 'date')),
        time: cell(row, 'time'),
        project: cell(row, 'project'),
        venue: cell(row, 'venue'),
        city: cell(row, 'city'),
        isPrivate: cell(row, 'private').toUpperCase() === 'TRUE',
        tickets: cell(row, 'tickets'),
        maps: cell(row, 'maps'),
      }))
      .filter((show) => show.date)
      .sort((a, b) => a.date - b.date || a.time.localeCompare(b.time));

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    renderShows(host, shows.filter((s) => s.date >= today));
    renderPast(shows.filter((s) => s.date < today && !s.isPrivate).reverse());
  } catch (error) {
    console.error('script.js: could not load the agenda', error);
    showMessage(host, 'De agenda kon niet geladen worden.', 'Probeer het later opnieuw.');
  }
}

// ===================== PHOTOS + ENLARGED VIEW =====================

function setupGallery() {
  const grid = document.getElementById('photos');
  const lb = document.getElementById('lb');
  const lbImg = document.getElementById('lb-img');
  const lbCount = document.getElementById('lb-count');
  if (!grid || !lb) return;

  const bigSrc = (photo) => (photo[0] ? GALLERY_DIR + photo[0] + '-xl.jpg' : placeholderImage(720, photo[1]));
  let current = 0;
  let lastFocus = null;

  PHOTOS.forEach((photo, i) => {
    const button = el('button', 'ph');
    button.type = 'button';
    button.setAttribute('aria-label', 'Foto ' + (i + 1) + ' van ' + PHOTOS.length + ' vergroten');
    const img = new Image(720, photo[1]);
    if (photo[0]) {
      const base = GALLERY_DIR + photo[0] + '-';
      img.src = base + '720.jpg';
      img.srcset = base + '400.jpg 400w, ' + base + '720.jpg 720w, ' + base + '1080.jpg 1080w';
      img.sizes = '(max-width: 1000px) 50vw, 390px';
      img.loading = 'lazy';
      img.onerror = () => { button.hidden = true; };
    } else {
      img.src = placeholderImage(720, photo[1]);
    }
    img.alt = photo[2];
    button.append(img);
    button.addEventListener('click', () => open(i));
    grid.append(button);
  });

  function show(i) {
    current = (i + PHOTOS.length) % PHOTOS.length;
    lbImg.src = bigSrc(PHOTOS[current]);
    lbImg.alt = PHOTOS[current][2];
    lbCount.textContent = (current + 1) + ' / ' + PHOTOS.length;
    // fetch the photos on either side now, so the next swipe or click shows them instantly
    [current + 1, current - 1].forEach((j) => { new Image().src = bigSrc(PHOTOS[(j + PHOTOS.length) % PHOTOS.length]); });
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lb.querySelector('.lb-close').focus();
  }

  function close() {
    lb.hidden = true;
    lbImg.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
  lb.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });

  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
    else if (e.key === 'Tab') {
      // keep keyboard focus on the buttons of the enlarged view while it is open
      const buttons = lb.querySelectorAll('button');
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (!lb.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // swipe left/right on phones
  let touchX = null;
  let touchY = null;
  lb.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }
  }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    const dy = e.changedTouches[0].clientY - touchY;
    touchX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(dx < 0 ? current + 1 : current - 1);
  });
}

// ===================== INIT =====================

if (typeof document !== 'undefined') {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // links that have no address yet (social media) do nothing instead of jumping to the top
  document.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

  setupTitleDock();
  setupScrollSpy();
  renderVideos();
  renderMembers();
  setupGallery();
  loadAgenda();
}
