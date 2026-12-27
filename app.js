/*
 BACKEND HANDOFF
 - Set CONFIG.minecraftFormUrl to a Google Forms responder viewform URL and CONFIG.artTicketUrl
   to the Discord ticket panel's message link. Verify the form signed out before publishing.
 - Integrate Supabase Auth. Replace the demo adapter below with authenticated calls to list
   released challenges, load the player's progress and submit an answer; all unlocking,
   solution comparison and scoring must run on the server.
*/
const APP_VERSION = 75;
if (window.location.search && /^\?v=\d+$/.test(window.location.search)) {
  history.replaceState(null, '', window.location.pathname + window.location.hash);
}
try {
  const prevVer = localStorage.getItem('wbe-app-version');
  if (prevVer !== String(APP_VERSION)) {
    localStorage.removeItem('winter-burrow-ui-v2');
    sessionStorage.removeItem('wbe-unlocked-word');
    localStorage.setItem('wbe-app-version', String(APP_VERSION));
  }
} catch {}

async function checkForNewBuild() {
  try {
    const res = await fetch(`./version.json?_=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    const serverVer = Number(data?.version || 0);
    if (serverVer > APP_VERSION && sessionStorage.getItem('wbe-reloaded-ver') !== String(serverVer)) {
      sessionStorage.setItem('wbe-reloaded-ver', String(serverVer));
      await fetch(window.location.pathname, { cache: 'reload' }).catch(() => {});
      window.location.reload();
    }
  } catch {}
}
checkForNewBuild();
setInterval(() => { if (document.visibilityState === 'visible') checkForNewBuild(); }, 60000);

const CONFIG = {
  minecraftFormUrl: '',
  artTicketUrl: '',
  discordClientId: '1584213479739367538',
  discordGuildId: '1389929201578278922',
  discordRoleId: '1583925773109039198',
  discordRoleName: 'Christmas Participants',
  discordInviteUrl: 'https://discord.gg/gFFer2wm5',
  discordVerifyEndpoint: 'https://grkldzxhvdwiumdwdlus.supabase.co/functions/v1/wbe-discord-auth',
  supabaseUrl: 'https://grkldzxhvdwiumdwdlus.supabase.co',
  supabasePublishableKey: 'sb_publishable_wrjdlii7lmNwAaIq9NUYXg_0XigjCji'
};

const puzzles = [
  {
    id: 'day-1',
    day: 20,
    title: 'Day 1',
    type: 'mcq',
    prompt: "What is Nanase Ruvvi's favorite game series?",
    options: ['Final Fantasy', 'The Legend of Zelda', 'Silent Hill', 'Resident Evil'],
    embedUrl: 'https://www.youtube.com/embed/Qb1FrarWGiY?si=__uYDYrenlf-fB2k',
    liveUrl: 'https://www.youtube.com/live/Qb1FrarWGiY?si=sI36ywXuGi_9CVMj',
    image: '',
    code: 'Fragment 1'
  },
  {
    id: 'day-2',
    day: 21,
    locked: false,
    title: 'Day 2',
    type: 'mcq',
    prompt: 'Who inspired Ruvvi to become a VTuber?',
    options: ['A Famous Streamer', 'An Anime Character', 'A Friend', 'Her Older Sibling'],
    embedUrl: 'https://www.youtube.com/embed/8Csjv6uOqXk?si=mT2owf-8VFUDX2he',
    liveUrl: 'https://www.youtube.com/live/8Csjv6uOqXk?si=0EvggINwBik1dkLV',
    image: '',
    code: 'Fragment 2'
  },
  {
    id: 'day-3',
    day: 22,
    locked: false,
    title: 'Day 3',
    type: 'mcq',
    prompt: "What is Ruvvi's favorite anime?",
    options: ['Demon Slayer', 'Haikyuu', 'Jujutsu Kaisen', 'Attack on Titan'],
    embedUrl: 'https://www.youtube.com/embed/og340e6hg5I?si=21dGnyqRgGiHvQpw',
    liveUrl: 'https://www.youtube.com/live/og340e6hg5I',
    image: '',
    code: 'Fragment 3'
  },
  {
    id: 'day-4',
    day: 23,
    locked: false,
    title: 'Day 4',
    type: 'mcq',
    prompt: 'Which song cover did she want to make?',
    options: ['Idol', 'Stay With Me', 'Racing Into the Night', 'Gurenge'],
    embedUrl: 'https://www.youtube.com/embed/wpnCGHaHIdI?si=2ks2mglJMlnGfB3a',
    liveUrl: 'https://www.youtube.com/live/wpnCGHaHIdI?si=2ks2mglJMlnGfB3a',
    image: '',
    code: 'Fragment 4'
  },
  {
    id: 'day-5',
    day: 24,
    locked: false,
    title: 'Day 5',
    type: 'mcq',
    prompt: 'What type of content is Ruvvi planning to stream on YouTube?',
    options: ['Vlogging', 'Music', 'Art', 'Travel'],
    embedUrl: 'https://www.youtube.com/embed/hlWCc6l-tbk?si=5QAOmpvbRvneYwNX',
    liveUrl: 'https://www.youtube.com/live/hlWCc6l-tbk?si=5QAOmpvbRvneYwNX',
    image: '',
    code: 'Fragment 5'
  },
  {
    id: 'day-6',
    day: 25,
    locked: false,
    title: 'Day 6',
    type: 'mcq',
    prompt: 'What type of game does Ruvvi want to make?',
    options: ['Battle Royale', 'Metroidvania', 'Visual Novel', 'Farming Simulator'],
    embedUrl: 'https://www.youtube.com/embed/RfSBVhh5J98?si=FzEkXAncynqKW5SU',
    liveUrl: 'https://www.youtube.com/live/RfSBVhh5J98?si=FzEkXAncynqKW5SU',
    image: '',
    code: 'Fragment 6'
  }
];

const rooms = [
  {
    id: 'lounge',
    title: 'Christmas Lounge',
    dateLabel: '20 Dec',
    type: 'secret',
    prompt: 'Find the hidden objects and read their first letters in numbered order. Whose name unlocks the next clue?',
    image: 'assets/hunt-clue-1.jpg',
    imageAlt: 'Find the hidden objects clue sheet'
  },
  {
    id: 'workshop',
    title: 'Ornament Workshop',
    dateLabel: '21–22 Dec',
    locked: false,
    type: 'secret',
    prompt: 'Find the missing letter in each row. Read your answers from top to bottom to reveal the clue.',
    image: 'assets/hunt-clue-2.jpg',
    imageAlt: 'Missing Letters #2 clue sheet'
  },
  {
    id: 'spire',
    title: 'Lookout Spire',
    dateLabel: '23–24 Dec',
    locked: false,
    type: 'secret',
    prompt: 'One special word is hidden within the grid. Can you find it?',
    image: 'assets/hunt-clue-3.jpg',
    imageAlt: 'The Christmas Word Hunt clue sheet'
  },
  {
    id: 'vault',
    title: 'Winter Vault',
    dateLabel: '25 Dec',
    locked: false,
    type: 'secret',
    prompt: "Solve Ruvvi's Christmas Crossword and read the highlighted yellow column from top to bottom to unlock the final word.",
    image: 'assets/hunt-clue-4.jpg?v=74',
    imageAlt: "Ruvvi's Christmas Crossword clue sheet"
  }
];

const demoScores = [
  { name: 'Demo player A', score: 3 },
  { name: 'Demo player B', score: 2 },
  { name: 'Demo player C', score: 1 }
];

const $ = id => document.getElementById(id);
const node = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

const stateKey = 'winter-burrow-ui-v2';
function readProgress() {
  try {
    const v = JSON.parse(localStorage.getItem(stateKey));
    return {
      puzzles: Array.isArray(v?.puzzles) ? v.puzzles : [],
      wrongPuzzles: Array.isArray(v?.wrongPuzzles) ? v.wrongPuzzles : [],
      rooms: Array.isArray(v?.rooms) ? v.rooms : [],
      wrongRooms: Array.isArray(v?.wrongRooms) ? v.wrongRooms : [],
      puzzleAttempts: (v?.puzzleAttempts && typeof v.puzzleAttempts === 'object') ? v.puzzleAttempts : {}
    };
  } catch {
    return { puzzles: [], wrongPuzzles: [], rooms: [], wrongRooms: [], puzzleAttempts: {} };
  }
}
const state = readProgress();
function writeProgress() {
  try { localStorage.setItem(stateKey, JSON.stringify(state)); } catch {}
}

const adapter = {
  async submitAnswer({ answer, outcome }) {
    await new Promise(resolve => setTimeout(resolve, 240));
    if (outcome === 'offline') throw new Error('Simulated connection error');
    return answer.trim() && outcome === 'accept' ? { accepted: true } : { accepted: false };
  }
};

let selected = null, focusedTile = null, episode = 0, freshId = '';
let huntTimerInterval = null, huntSecondsLeft = 100;

function stopHuntTimer() {
  if (huntTimerInterval) {
    clearInterval(huntTimerInterval);
    huntTimerInterval = null;
  }
}

function updateHuntTimerUi() {
  const bar = $('hunt-timer-bar');
  const txt = $('hunt-timer-text');
  const fill = $('hunt-timer-fill');
  if (!bar || !txt || !fill) return;
  txt.textContent = `${huntSecondsLeft}s`;
  fill.style.width = `${Math.max(0, huntSecondsLeft)}%`;
  bar.classList.toggle('is-urgent', huntSecondsLeft <= 20);
}

function startHuntTimer(item) {
  stopHuntTimer();
  huntSecondsLeft = 100;
  const bar = $('hunt-timer-bar');
  if (bar) bar.hidden = false;
  updateHuntTimerUi();

  huntTimerInterval = setInterval(async () => {
    huntSecondsLeft--;
    updateHuntTimerUi();
    if (huntSecondsLeft <= 0) {
      stopHuntTimer();
      $('check-answer').disabled = true;
      $('answer').disabled = true;
      feedback('Time’s up! Counted as no submission.', 'error');
      if (CONFIG.discordVerifyEndpoint) {
        try {
          await fetch(CONFIG.discordVerifyEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(CONFIG.supabasePublishableKey ? { apikey: CONFIG.supabasePublishableKey } : {})
            },
            body: JSON.stringify({
              action: 'submit_room',
              userId: discordUser?.userId || null,
              sessionId: discordUser?.sessionId || null,
              discordId: discordUser?.discordId || '',
              handle: discordUser?.handle || 'Guest',
              roomId: item.id,
              answer: '',
              timedOut: true,
              remainingSeconds: 0
            })
          });
        } catch {}
      }
    }
  }, 1000);
}
const doorSvg = key => '<svg class="door-graphic" viewBox="0 0 80 94" aria-hidden="true"><path d="M9 89V36a31 31 0 0 1 62 0v53Z" fill="#6f3c46" stroke="#4d2931" stroke-width="2"/><g class="door-leaf" fill="#ae737d" stroke="#fff0d5" stroke-width="1.4"><path d="M13 87V36a27 27 0 0 1 54 0v51Z"/><path d="M23 75V38a17 17 0 0 1 34 0v37ZM16 86h48" fill="none"/><circle cx="58" cy="55" r="2" fill="#f5da9b"/></g><path d="M6 89h68v3H6Z" fill="#a77b5a"/>' + (
  key === 'locked' ? '<path d="M34 52v-5a6 6 0 0 1 12 0v5" stroke="#fff2dd" fill="none" stroke-width="2"/><rect x="32" y="51" width="16" height="12" rx="2" fill="#fff2dd"/>' :
  key === 'complete' ? '<circle cx="40" cy="52" r="12" fill="#236b47" stroke="#b9ebd0"/><path d="m34 52 4 4 8-9" stroke="#fff" stroke-width="2.4" fill="none"/>' :
  key === 'wrong' ? '<circle cx="40" cy="52" r="12" fill="#a8203e" stroke="#f7c8d2"/><path d="m35 47 10 10m0-10-10 10" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>' :
  '<path d="m40 40 2 8 8 2-8 2-2 8-2-8-8-2 8-2Z" fill="#ffe5a1"/>') + '</svg>';

function openChallenge(kind, item, b) {
  selected = { kind, item };
  episode++;
  focusedTile = b;
  const isMcq = item.type === 'mcq' && Array.isArray(item.options);
  const isSecret = item.type === 'secret';
  $('challenge-label').textContent = isMcq
    ? 'Advent clue sheet · Multiple Choice'
    : isSecret
      ? (item.id === 'vault' ? 'Hunt 04 · 25 Dec' : item.id === 'spire' ? 'Hunt 03 · 23–24 Dec' : item.id === 'workshop' ? 'Hunt 02 · 21–22 Dec' : 'Hunt 01 · 20–25 Dec')
      : kind === 'puzzles' ? 'Advent clue sheet · preview' : 'Hunt clue sheet · preview';
  $('challenge-title').textContent = item.title;
  $('challenge-prompt').textContent = item.prompt;
  const clueBox = $('clue-image');
  if (item.embedUrl) {
    clueBox.className = 'clue-art has-video';
    const lbl = node('span', 'Watch the live for clue', 'clue-video-label');
    const iframe = document.createElement('iframe');
    iframe.className = 'clue-video-frame';
    iframe.src = item.embedUrl;
    iframe.title = 'YouTube video player';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    const ytLink = node('a', 'Watch on YouTube ↗', 'clue-video-link');
    ytLink.href = item.liveUrl || item.embedUrl;
    ytLink.target = '_blank';
    ytLink.rel = 'noopener noreferrer';
    clueBox.replaceChildren(lbl, iframe, ytLink);
  } else {
    clueBox.className = 'clue-art';
    clueBox.replaceChildren(item.image ? Object.assign(node('img'), { src: item.image, alt: item.imageAlt || 'Clue illustration' }) : node('span', 'Clue artwork will appear here'));
  }

  const done = state[kind].includes(item.id);
  const puzzleUsed = kind === 'puzzles' ? Number(state.puzzleAttempts?.[item.id] || 0) : 0;
  const puzzleLeft = Math.max(0, 2 - puzzleUsed);
  const limitHit = kind === 'puzzles' && !done && puzzleLeft <= 0;
  $('answer-form').hidden = done || limitHit;
  $('text-answer-fields').hidden = isMcq;
  const timerBar = $('hunt-timer-bar');
  if (kind === 'rooms' && !done) {
    startHuntTimer(item);
  } else {
    stopHuntTimer();
    if (timerBar) timerBar.hidden = true;
  }
  const outcomeWrap = $('demo-outcome')?.closest('label');
  if (outcomeWrap) outcomeWrap.hidden = isSecret;
  const ansInput = $('answer');
  if (ansInput) ansInput.disabled = false;
  if (ansInput && ansInput.previousSibling) {
    ansInput.previousSibling.textContent = isSecret ? 'Enter the secret word' : 'Your sample answer';
  }
  if (ansInput) ansInput.placeholder = isSecret ? 'Type the secret word…' : 'Try any sample text';
  const mcqBox = $('mcq-options');
  mcqBox.hidden = !isMcq;
  if (isMcq) {
    mcqBox.replaceChildren(...item.options.map((opt, idx) => {
      const lbl = node('label', '', 'mcq-option');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'mcq-choice';
      radio.value = opt;
      radio.id = 'mcq-opt-' + idx;
      lbl.append(radio, node('span', opt));
      return lbl;
    }));
  } else {
    mcqBox.replaceChildren();
  }

  $('answer').value = '';
  $('check-answer').disabled = false;
  $('check-answer').textContent = (isMcq || isSecret) ? 'Submit Answer' : 'Try demo answer';
  feedback(
    done
      ? 'Already completed in this browser.'
      : limitHit
        ? 'No attempts left (2/2 attempts used).'
        : isMcq
          ? `Select the correct answer to unlock ${item.code}. (${puzzleLeft} ${puzzleLeft === 1 ? 'attempt' : 'attempts'} left)`
          : isSecret
            ? 'Solve the clue image and enter the secret word.'
            : 'No official answers are checked in this demo.',
    done ? 'ok' : limitHit ? 'error' : ''
  );
  $('challenge').showModal();
}

function feedback(text, tone) {
  const box = $('answer-feedback');
  box.dataset.tone = tone;
  if (tone === 'ok') {
    const icon = node('span', '✓', 'fb-icon ok');
    icon.setAttribute('aria-hidden', 'true');
    box.replaceChildren(icon, node('span', text));
  } else if (tone === 'error') {
    const icon = node('span', '✕', 'fb-icon err');
    icon.setAttribute('aria-hidden', 'true');
    box.replaceChildren(icon, node('span', text));
  } else {
    box.textContent = text;
  }
}

function renderPuzzles() {
  const now = new Date();
  const day = now.getMonth() === 11 ? now.getDate() : 25;
  $('puzzle-count').textContent = puzzles.filter(p => state.puzzles.includes(p.id)).length + ' of 6 fragments collected';
  $('puzzle-grid').replaceChildren(...puzzles.map(p => {
    const done = state.puzzles.includes(p.id);
    const wrong = !done && state.wrongPuzzles.includes(p.id);
    const isAdminUnlocked = Boolean(p.adminPreview && discordUser?.isAdmin);
    const locked = !isAdminUnlocked && (Boolean(p.locked) || (p.day > day && !done));
    const key = done ? 'complete' : locked ? 'locked' : wrong ? 'wrong' : 'open';
    const b = node('button', '', 'door');
    b.type = 'button'; b.disabled = locked; b.dataset.state = key; b.dataset.clueId = p.id;
    b.innerHTML = doorSvg(key);
    const badgeLabel = done ? '✓ Solved' : locked ? 'Locked' : wrong ? '✕ Wrong' : 'Available';
    b.append(node('strong', p.title), node('small', p.day + ' Dec'), node('span', badgeLabel, 'badge'));
    b.addEventListener('click', () => { b.classList.add('opening'); openChallenge('puzzles', p, b); });
    return b;
  }));
  const ordLabels = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
  const grid = $('puzzle-image-grid');
  if (grid) {
    grid.replaceChildren(...puzzles.map((p, i) => {
      const done = state.puzzles.includes(p.id);
      const slot = node('div', '', 'puzzle-slot' + (done ? ' unlocked' : ''));
      if (done) {
        const img = document.createElement('img');
        img.src = `assets/puzzle-piece-${i + 1}.png`;
        img.alt = `Puzzle piece ${i + 1}`;
        slot.append(img);
      } else {
        slot.textContent = ordLabels[i] || String(i + 1);
      }
      return slot;
    }));
  }
  $('fragment-strip').replaceChildren(...puzzles.map((p, i) => {
    const done = state.puzzles.includes(p.id);
    const wrong = !done && state.wrongPuzzles.includes(p.id);
    const f = node(
      'span',
      done ? '✓' : wrong ? '✕' : String(i + 1),
      'fragment' + (done ? ' sealed' : wrong ? ' wrong' : '') + (freshId === p.id ? ' fresh' : '')
    );
    f.setAttribute('aria-label', p.code + (done ? ' collected' : wrong ? ' wrong attempt' : ' missing'));
    return f;
  }));
}

function renderRooms() {
  const board = $('rooms');
  board.querySelectorAll('.room').forEach(e => e.remove());
  for (const [i, p] of rooms.entries()) {
    const done = state.rooms.includes(p.id);
    const wrong = !done && state.wrongRooms.includes(p.id);
    const isAdminUnlocked = Boolean(p.adminPreview && discordUser?.isAdmin);
    const locked = !isAdminUnlocked && (Boolean(p.locked) || (i > 0 && !state.rooms.includes(rooms[i - 1].id)));
    const b = node('button', '', 'room');
    b.type = 'button'; b.disabled = locked;
    b.dataset.state = done ? 'complete' : locked ? 'locked' : wrong ? 'wrong' : 'open';
    b.dataset.clueId = p.id;
    const badgeText = done ? '✓ Cleared' : locked ? 'Locked' : wrong ? '✕ Wrong' : 'Current hunt';
    b.append(node('small', `Hunt 0${i + 1} · ${p.dateLabel || ''}`), node('strong', p.title), node('span', badgeText, 'badge'));
    b.addEventListener('click', () => openChallenge('rooms', p, b));
    board.append(b);
  }
  const banner = $('hunt-secret-banner');
  const wordEl = $('hunt-secret-word');
  if (banner && wordEl) {
    const words = [];
    if (state.rooms.includes('lounge')) words.push('RUVVI');
    if (state.rooms.includes('workshop')) words.push('IS THE');
    if (state.rooms.includes('spire')) words.push('CHRISTMAS');
    if (state.rooms.includes('vault')) words.push('BUNNY');
    const unlocked = words.length > 0;
    banner.hidden = !unlocked;
    if (unlocked) {
      wordEl.textContent = sessionStorage.getItem('wbe-unlocked-word') || words.join(' ');
    }
  }
  for (const [i, path] of [...board.querySelectorAll('.trail')].entries()) {
    path.classList.toggle('cleared', state.rooms.includes(rooms[i].id));
  }
}

/* Live date automatically unlocks each day's puzzle (20–25 Dec) */

$('answer-form').addEventListener('submit', async e => {
  e.preventDefault();
  if (!selected) return;
  const ticket = episode, { kind, item } = selected;
  const isMcq = item.type === 'mcq';
  const isSecret = item.type === 'secret';
  const answer = isMcq
    ? (document.querySelector('input[name="mcq-choice"]:checked')?.value || '')
    : $('answer').value.trim();

  if (!answer) {
    feedback(isMcq ? 'Please select one of the options.' : 'Enter an answer to continue.', 'error');
    if (!isMcq) $('answer').focus();
    return;
  }

  $('check-answer').disabled = true;
  $('check-answer').textContent = 'Checking…';
  feedback('Checking your answer…', '');
  try {
    let result;
    if (isMcq || isSecret) {
      if ((kind === 'puzzles' || item.id === 'workshop' || item.id === 'spire' || item.id === 'vault') && CONFIG.supabaseUrl && CONFIG.supabasePublishableKey) {
        const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/rpc/submit_challenge_answer`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: CONFIG.supabasePublishableKey,
            'Content-Profile': 'fiesta',
            'Accept-Profile': 'fiesta'
          },
          body: JSON.stringify({
            p_user_id: discordUser?.userId || null,
            p_session_id: discordUser?.sessionId || null,
            p_discord_id: discordUser?.discordId || '',
            p_handle: discordUser?.handle || 'Guest',
            p_kind: isSecret ? 'rooms' : 'puzzles',
            p_item_id: item.id,
            p_answer: answer,
            p_remaining_seconds: isSecret ? huntSecondsLeft : 0,
            p_timed_out: false
          })
        });
        if (!res.ok) throw new Error('Submission failed');
        result = await res.json();
      } else if (CONFIG.discordVerifyEndpoint) {
        const res = await fetch(CONFIG.discordVerifyEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(CONFIG.supabasePublishableKey ? { apikey: CONFIG.supabasePublishableKey } : {})
          },
          body: JSON.stringify({
            action: isSecret ? 'submit_room' : 'submit_puzzle',
            userId: discordUser?.userId || null,
            sessionId: discordUser?.sessionId || null,
            discordId: discordUser?.discordId || '',
            handle: discordUser?.handle || 'Guest',
            ...(isSecret ? { roomId: item.id, remainingSeconds: huntSecondsLeft, timedOut: false } : { puzzleId: item.id }),
            answer
          })
        });
        if (!res.ok) throw new Error('Submission failed');
        result = await res.json();
      } else {
        result = { accepted: false };
      }
    } else {
      result = await adapter.submitAnswer({ kind, id: item.id, answer, outcome: $('demo-outcome').value });
    }

    if (ticket !== episode) return;
    if (kind === 'rooms') stopHuntTimer();
    if (kind === 'puzzles' && !isMcq && !result.alreadySolved) {
      // fallback count if demo adapter
    }
    if (kind === 'puzzles' && typeof result.attemptsUsed === 'number') {
      state.puzzleAttempts = state.puzzleAttempts || {};
      state.puzzleAttempts[item.id] = result.attemptsUsed;
    } else if (kind === 'puzzles' && isMcq) {
      state.puzzleAttempts = state.puzzleAttempts || {};
      state.puzzleAttempts[item.id] = Number(state.puzzleAttempts[item.id] || 0) + 1;
    }
    if (!result.accepted) {
      const leftNow = kind === 'puzzles'
        ? (typeof result.attemptsLeft === 'number' ? result.attemptsLeft : Math.max(0, 2 - Number(state.puzzleAttempts?.[item.id] || 0)))
        : null;
      if (kind === 'puzzles' && !state.wrongPuzzles.includes(item.id)) {
        state.wrongPuzzles.push(item.id);
      } else if (kind === 'rooms' && !state.wrongRooms.includes(item.id)) {
        state.wrongRooms.push(item.id);
      }
      writeProgress();
      renderPuzzles();
      renderRooms();
      if (kind === 'puzzles' && (result.limitReached || leftNow <= 0)) {
        $('answer-form').hidden = true;
        feedback('Wrong Answer! No attempts left (2/2 used).', 'error');
        $('close-clue').focus();
        return;
      }
      const remNote = kind === 'puzzles' ? ` (${leftNow} ${leftNow === 1 ? 'attempt' : 'attempts'} left)` : '';
      feedback(((isMcq || isSecret || kind === 'rooms') ? 'Wrong Answer!' : 'Wrong answer! This is the demo retry state.') + remNote, 'error');
      if (!isMcq) $('answer').select();
      return;
    }
    if (!state[kind].includes(item.id)) state[kind].push(item.id);
    if (result.unlockedWord) {
      try { sessionStorage.setItem('wbe-unlocked-word', result.unlockedWord); } catch {}
      const wordEl = $('hunt-secret-word');
      if (wordEl) wordEl.textContent = result.unlockedWord;
    }
    if (kind === 'puzzles') {
      state.wrongPuzzles = state.wrongPuzzles.filter(id => id !== item.id);
    } else if (kind === 'rooms') {
      state.wrongRooms = state.wrongRooms.filter(id => id !== item.id);
    }
    freshId = item.id; writeProgress(); renderPuzzles(); renderRooms(); syncLiveLeaderboard();
    broadcastRealtimeSync('progress_updated');
    if (!isMcq && !isSecret) {
      logActivityToSupabase(kind === 'puzzles' ? 'puzzle_solved' : 'room_cleared', kind === 'puzzles' ? 'puzzles' : 'hunt', { id: item.id });
    }
    $('answer-form').hidden = true;
    const ptsText = result.pointsEarned ? ` (+${result.pointsEarned} pts)` : '';
    const puzzlePtsText = result.puzzlePointsEarned
      ? ` (+${result.puzzlePointsEarned} pts${result.sameDayBonus ? ' · Same-day bonus!' : ''})`
      : '';
    feedback(
      (isSecret || kind === 'rooms')
        ? `Correct Answer!${ptsText}`
        : `Congratulations, your answer is correct!${puzzlePtsText}`,
      'ok'
    );
    $('close-clue').focus();
  } catch {
    if (ticket === episode) feedback('Couldn’t check that answer. You can try again.', 'error');
  } finally {
    if (ticket === episode) {
      $('check-answer').disabled = false;
      $('check-answer').textContent = (isMcq || isSecret) ? 'Submit Answer' : 'Try demo answer';
    }
  }
});

$('challenge').addEventListener('close', () => {
  stopHuntTimer();
  const id = selected?.item.id; episode++; selected = null;
  document.querySelector('[data-clue-id="' + (id || 'none') + '"]')?.focus();
  focusedTile?.classList.remove('opening');
});

function link(url, text) {
  const a = node('a', text, 'btn');
  a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  return a;
}

const MC_DISCORD_URL = 'https://discord.gg/GbHfXCt3h';

function renderMcRegistrationSuccess(mount, ign, edition) {
  if (!mount) return;
  mount.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'mc-registered-card';
  wrap.style.cssText = 'display:grid;gap:12px;justify-items:start;';
  const head = document.createElement('div');
  head.style.cssText = 'display:flex;align-items:center;gap:12px;';
  const tick = node('span', '✓', 'fb-icon ok');
  tick.setAttribute('aria-hidden', 'true');
  tick.style.cssText = 'width:38px;height:38px;font-size:1.25rem;';
  const title = document.createElement('h3');
  title.textContent = 'Your registration was successful!';
  head.append(tick, title);

  const sub = node('p', 'Check our Discord for further updates.', 'muted');
  const meta = ign ? node('span', `Registered IGN: ${ign}${edition ? ` · ${edition}` : ''}`, 'badge') : null;
  const btn = node('a', 'View Discord', 'btn primary');
  btn.href = MC_DISCORD_URL;
  btn.target = '_blank';
  btn.rel = 'noopener noreferrer';

  wrap.append(head, sub);
  if (meta) wrap.append(meta);
  wrap.append(btn);
  mount.append(wrap);
}

async function syncMcRegistrationState() {
  const mount = $('minecraft-form');
  if (!mount || !discordUser?.discordId || !CONFIG.supabaseUrl || !CONFIG.supabasePublishableKey) return;
  try {
    const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/rpc/get_mc_registration`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: CONFIG.supabasePublishableKey,
        'Content-Profile': 'fiesta',
        'Accept-Profile': 'fiesta'
      },
      body: JSON.stringify({ p_discord_id: String(discordUser.discordId) })
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.registered) {
      renderMcRegistrationSuccess(mount, data.minecraftIgn, data.edition);
    }
  } catch {}
}

function setupForms() {
  let form;
  try {
    const u = new URL(CONFIG.minecraftFormUrl);
    if (u.origin === 'https://docs.google.com' && /^\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[\w-]+\/viewform\/?$/.test(u.pathname)) form = u;
  } catch {}
  const mount = $('minecraft-form');
  if (mount) {
    mount.innerHTML = `
      <h3>Minecraft PvP Registration</h3>
      <p class="muted spaced">Submit your Minecraft IGN to join the Minecraft PvP event at Blockwood Terminal. Submissions sync live to the Master Dashboard.</p>
      <form id="mc-reg-form" class="spaced" style="display:grid;gap:12px;max-width:480px;">
        <label style="display:grid;gap:4px;">
          <span style="font-weight:600;font-size:0.88rem;">Minecraft Username (IGN)</span>
          <input id="mc-ign-input" type="text" required maxlength="32" placeholder="e.g. RuvviBuilder" style="padding:10px 12px;border-radius:8px;border:1px solid var(--line);font:inherit;">
        </label>
        <label style="display:grid;gap:4px;">
          <span style="font-weight:600;font-size:0.88rem;">Minecraft Edition</span>
          <select id="mc-edition-select" style="padding:10px 12px;border-radius:8px;border:1px solid var(--line);font:inherit;background:#fff;">
            <option value="Java Edition">Java Edition</option>
            <option value="Bedrock Edition">Bedrock Edition</option>
          </select>
        </label>
        <label style="display:grid;gap:4px;">
          <span style="font-weight:600;font-size:0.88rem;">Notes (Optional)</span>
          <input id="mc-notes-input" type="text" maxlength="120" placeholder="Team preference or timezone…" style="padding:10px 12px;border-radius:8px;border:1px solid var(--line);font:inherit;">
        </label>
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <button type="submit" id="mc-reg-submit" class="btn primary">Register for Minecraft PvP</button>
          <span id="mc-reg-status" class="muted" role="status" aria-live="polite"></span>
        </div>
      </form>
    `;
    $('mc-reg-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      const ign = ($('mc-ign-input')?.value || '').trim();
      const edition = $('mc-edition-select')?.value || 'Java Edition';
      const notes = ($('mc-notes-input')?.value || '').trim();
      const btn = $('mc-reg-submit');
      const status = $('mc-reg-status');
      if (!ign) return;
      if (btn) btn.disabled = true;
      if (status) status.textContent = 'Submitting registration…';
      try {
        const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/rpc/submit_mc_registration`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: CONFIG.supabasePublishableKey,
            'Content-Profile': 'fiesta',
            'Accept-Profile': 'fiesta'
          },
          body: JSON.stringify({
            p_discord_id: discordUser?.discordId || '',
            p_discord_handle: discordUser?.handle || 'Guest',
            p_minecraft_ign: ign,
            p_game_mode: edition,
            p_notes: notes
          })
        });
        if (!res.ok) throw new Error('Registration failed');
        renderMcRegistrationSuccess(mount, ign, edition);
        broadcastRealtimeSync('progress_updated');
        if (discordUser?.isAdmin) loadAdminDashboard();
      } catch {
        if (status) status.textContent = 'Could not submit registration. Please try again.';
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }
  const artBtn = $('art-discord-btn');
  if (artBtn && CONFIG.discordInviteUrl) artBtn.href = CONFIG.discordInviteUrl;
  syncMcRegistrationState();
}

/* ==================== ROUTE MAP, LIVE TRAIN TRACKER & RIDE TRANSITIONS ==================== */
const links = [...document.querySelectorAll('[data-page]')];
const views = [...document.querySelectorAll('[data-view]')];
const ids = {
  puzzles: 'puzzles-title', hunt: 'hunt-title', art: 'art-title',
  minecraft: 'mc-title', admin: 'admin-title', credits: 'credits-title', schedule: 'schedule-title', team: 'team-title'
};
const destinations = {
  puzzles:   { num: '01', station: 'Advent Hall',           event: 'Ruvvi’s Puzzles',         x: 20 },
  hunt:      { num: '02', station: 'Lookout Spire Station', event: 'Christmas Treasure Hunt', x: 62.5 },
  art:       { num: '03', station: 'Ornament Junction',     event: 'Christmas Art Contest',   x: 40.5 },
  minecraft: { num: '04', station: 'Blockwood Terminal',    event: 'Minecraft PvP',           x: 79.5 }
};

const counter = $('ticket-counter');
const mapEl = $('map');
const rideScreen = $('ride-screen');
const liveTrain = $('live-train-marker');
let current, currentStation = null, currentTrainX = 8;
let mapGlideTimer = null, rideTimer = null, rideAnimFrame = null, rideTarget = null;

function updateLiveTrain(stationKey) {
  if (!liveTrain) return;
  if (!stationKey || !destinations[stationKey]) {
    liveTrain.hidden = true;
    document.querySelectorAll('.route-stop[data-page]').forEach(el => el.classList.remove('is-current'));
    return;
  }
  const targetX = destinations[stationKey].x;
  liveTrain.hidden = false;
  liveTrain.classList.remove('is-facing-left');
  liveTrain.style.setProperty('--train-x', targetX + '%');
  $('train-here-pill').textContent = 'CURRENT';
  document.querySelectorAll('.route-stop[data-page]').forEach(el => {
    el.classList.toggle('is-current', el.dataset.page === stationKey);
  });
}

function cancelRide() {
  clearTimeout(mapGlideTimer);
  clearTimeout(rideTimer);
  if (rideAnimFrame) { cancelAnimationFrame(rideAnimFrame); rideAnimFrame = null; }
  rideTarget = null;
  rideScreen.classList.remove('is-running');
  rideScreen.hidden = true;
}

function navigate(focus = false) {
  const requested = location.hash.slice(1);
  const page = Object.hasOwn(ids, requested) ? requested : null;
  const next = page || (requested === 'map' ? 'map' : 'tickets');

  if (page && destinations[page]) {
    currentStation = page;
    $('current-station-pill').textContent = `Current stop: ${destinations[page].num} · ${destinations[page].station}`;
    logActivityToSupabase('visit_station', page, { station: destinations[page].station });
  } else if (page) {
    $('current-station-pill').textContent = 'Winter Burrow Express';
  }

  counter.hidden = next !== 'tickets';
  mapEl.hidden = next !== 'map';
  rideScreen.hidden = true;
  $('event-content').hidden = !page;

  if (next === 'map') {
    updateLiveTrain(currentStation);
  }

  for (const v of views) v.hidden = v.dataset.view !== page;
  for (const a of links) {
    if (a.dataset.page === next) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (focus) $(page ? ids[page] : next === 'map' ? 'title' : 'ticket-station-title')?.focus();
  current = next;
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function startRideScreen(target, isReturning = false) {
  const info = destinations[target];
  rideTarget = target;
  rideScreen.classList.toggle('is-returning', isReturning);
  $('ride-route-label').textContent = isReturning
    ? `WINTER BURROW EXPRESS / RETURN TO ROUTE ${info.num}`
    : `WINTER BURROW EXPRESS / ROUTE ${info.num}`;
  $('ride-title').textContent = isReturning
    ? `Returning to: ${info.station}`
    : `Next stop: ${info.station}`;
  $('ride-event').textContent = info.event;
  $('ride-station-sub').textContent = info.station.toUpperCase();
  $('ride-num').textContent = info.num;
  const valEl = rideScreen.querySelector('.ride-validation');
  if (valEl) {
    valEl.innerHTML = isReturning
      ? '↩ RETURN JOURNEY <span class="muted">ONE WAY / DEC 20–25</span>'
      : '✓ TICKET VALIDATED <span class="muted">ONE WAY / DEC 20–25</span>';
  }

  showOnlyScreen('ride');

  // Trigger smooth train-across-panorama animation via requestAnimationFrame
  const trainEl = $('ride-train-moving');
  const duration = 1650;
  const start = performance.now();
  const startX = isReturning ? 102 : -10;
  const endX = isReturning ? -12 : 102;
  if (trainEl) trainEl.style.left = startX + '%';
  function stepRide(now) {
    if (!rideTarget) return;
    const t = Math.min(1, (now - start) / duration);
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    if (trainEl) trainEl.style.left = (startX + eased * (endX - startX)) + '%';
    if (t < 1) rideAnimFrame = requestAnimationFrame(stepRide);
  }
  rideAnimFrame = requestAnimationFrame(stepRide);
  $('skip-ride').focus({ preventScroll: true });

  rideTimer = setTimeout(finishRide, 1750);
}

function finishRide() {
  const target = rideTarget;
  if (!target) return;
  cancelRide();
  location.hash = target;
}

window.addEventListener('hashchange', () => {
  if (rideTarget || mapGlideTimer) cancelRide();
  navigate(true);
});

$('skip-ride').addEventListener('click', finishRide);

const discordUserKey = 'wbe-discord-user-v1';
const discordTokenKey = 'wbe-discord-token-v1';
let discordUser = (() => {
  try { return JSON.parse(localStorage.getItem(discordUserKey) || 'null'); }
  catch { return null; }
})();
let pendingHallTarget = sessionStorage.getItem('wbe-pending-hall') || null;
const introScreen = $('ruvvi-intro-screen');
const authScreen = $('discord-auth-screen');
const notInGngScreen = $('not-in-gng-screen');

function getDiscordToken() {
  try { return localStorage.getItem(discordTokenKey) || sessionStorage.getItem(discordTokenKey) || ''; }
  catch { return ''; }
}

function saveDiscordUser(user, accessToken = null) {
  discordUser = user;
  try {
    if (user) localStorage.setItem(discordUserKey, JSON.stringify(user));
    else localStorage.removeItem(discordUserKey);
    if (accessToken) {
      localStorage.setItem(discordTokenKey, accessToken);
      sessionStorage.setItem(discordTokenKey, accessToken);
    } else if (!user) {
      localStorage.removeItem(discordTokenKey);
      sessionStorage.removeItem(discordTokenKey);
    }
  } catch {}
  renderAuthStatus();
}

function renderAuthStatus() {
  const bar = $('auth-status-bar');
  const adminBtn = $('nav-admin-btn');
  if (!bar) return;
  if (discordUser?.handle && discordUser?.verified) {
    bar.hidden = false;
    const shortUid = discordUser.userId ? ` · ID: ${String(discordUser.userId).slice(0, 8)}` : '';
    $('auth-user-label').textContent = `Discord: ${discordUser.handle}${shortUid} · Christmas Participants`;
    if (adminBtn) adminBtn.hidden = !discordUser.isAdmin;
  } else {
    bar.hidden = true;
    if (adminBtn) adminBtn.hidden = true;
  }
}

function showOnlyScreen(screenName) {
  if (introScreen) introScreen.hidden = screenName !== 'intro';
  counter.hidden = screenName !== 'tickets';
  mapEl.hidden = screenName !== 'map';
  rideScreen.hidden = screenName !== 'ride';
  if (authScreen) authScreen.hidden = screenName !== 'auth';
  if (notInGngScreen) notInGngScreen.hidden = screenName !== 'not-in-gng';
  $('event-content').hidden = screenName !== 'event';
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function openDiscordAuthScreen(target) {
  pendingHallTarget = target;
  try { sessionStorage.setItem('wbe-pending-hall', target || ''); } catch {}
  const info = target && destinations[target] ? destinations[target] : null;
  $('discord-auth-sub').innerHTML = info
    ? `Sign in with Discord to enter <strong>${info.station}</strong> (${info.event}). Requires our server &amp; <strong>${CONFIG.discordRoleName}</strong> role.`
    : `Only members of our Discord server with the <strong>${CONFIG.discordRoleName}</strong> role can board.`;
  $('discord-auth-error').hidden = true;
  const previewFields = $('discord-preview-fields');
  if (previewFields) previewFields.hidden = Boolean(CONFIG.discordClientId);
  const note = $('discord-oauth-note');
  if (note) note.hidden = Boolean(CONFIG.discordClientId);
  $('discord-handle').value = discordUser?.handle || '';
  showOnlyScreen('auth');
  $('discord-auth-title')?.focus();
}

function showNotInGngScreen(reasonText) {
  if (reasonText) $('not-gng-reason').textContent = reasonText;
  const joinBtn = $('btn-join-discord');
  if (joinBtn) {
    if (CONFIG.discordInviteUrl) {
      joinBtn.href = CONFIG.discordInviteUrl;
      joinBtn.hidden = false;
    } else {
      joinBtn.href = '#';
      joinBtn.hidden = false;
    }
  }
  showOnlyScreen('not-in-gng');
  $('not-gng-title')?.focus();
}

$('btn-join-discord')?.addEventListener('click', e => {
  if (!CONFIG.discordInviteUrl) {
    e.preventDefault();
    $('not-gng-reason').textContent = 'Set CONFIG.discordInviteUrl in app.js to link directly to your Discord server invite.';
  }
});

$('btn-retry-discord')?.addEventListener('click', () => {
  saveDiscordUser(null);
  openDiscordAuthScreen(pendingHallTarget);
});

$('btn-gng-back')?.addEventListener('click', e => {
  e.preventDefault();
  location.hash = 'tickets';
  navigate(true);
});

$('btn-signout')?.addEventListener('click', () => {
  logActivityToSupabase('signout', null, {});
  saveDiscordUser(null);
  state.puzzles = [];
  state.wrongPuzzles = [];
  state.rooms = [];
  state.wrongRooms = [];
  writeProgress();
  try { sessionStorage.removeItem('wbe-unlocked-word'); } catch {}
  renderPuzzles();
  renderRooms();
  broadcastRealtimeSync('signout');
  if (current && Object.hasOwn(destinations, current)) {
    location.hash = 'tickets';
  }
});

$('btn-discord-cancel')?.addEventListener('click', e => {
  e.preventDefault();
  pendingHallTarget = null;
  try { sessionStorage.removeItem('wbe-pending-hall'); } catch {}
  navigate(true);
});

function buildDiscordOAuthUrl() {
  const redirectUri = window.location.origin + window.location.pathname;
  const params = new URLSearchParams({
    client_id: CONFIG.discordClientId,
    redirect_uri: redirectUri,
    response_type: 'token',
    scope: 'identify guilds guilds.members.read',
    prompt: 'consent'
  });
  return `https://discord.com/oauth2/authorize?${params.toString()}`;
}

async function logActivityToSupabase(eventType, stationKey, detail) {
  if (!CONFIG.discordVerifyEndpoint || !discordUser?.discordId) return;
  try {
    await fetch(CONFIG.discordVerifyEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(CONFIG.supabasePublishableKey ? { apikey: CONFIG.supabasePublishableKey } : {})
      },
      body: JSON.stringify({
        action: 'log_activity',
        userId: discordUser.userId || null,
        sessionId: discordUser.sessionId || null,
        discordId: discordUser.discordId,
        handle: discordUser.handle,
        eventType,
        stationKey,
        detail,
        puzzles: state.puzzles,
        rooms: state.rooms
      })
    });
  } catch {}
}

async function syncLiveLeaderboard() {
  const tbody = $('leaderboard');
  if (!tbody) return;
  const renderEmpty = () => {
    const row = node('tr', '', '');
    const td = node('td', 'No scores yet — be the first to complete a hunt!', 'muted');
    td.colSpan = 4;
    row.append(td);
    tbody.replaceChildren(row);
  };
  if (!CONFIG.supabaseUrl && !CONFIG.discordVerifyEndpoint) { renderEmpty(); return; }
  try {
    const useRpc = Boolean(CONFIG.supabaseUrl && CONFIG.supabasePublishableKey);
    const res = await fetch(
      useRpc ? `${CONFIG.supabaseUrl}/rest/v1/rpc/get_hunt_leaderboard` : CONFIG.discordVerifyEndpoint,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(CONFIG.supabasePublishableKey ? { apikey: CONFIG.supabasePublishableKey } : {}),
          ...(useRpc ? { 'Content-Profile': 'fiesta', 'Accept-Profile': 'fiesta' } : {})
        },
        body: JSON.stringify(useRpc ? {} : { action: 'leaderboard' })
      }
    );
    if (!res.ok) { renderEmpty(); return; }
    const data = await res.json();
    const visibleScores = Array.isArray(data?.scores)
      ? data.scores.filter(e => String(e?.name || '').replace(/^@/, '').trim().toLowerCase() !== 'ken kaneki')
      : [];
    if (visibleScores.length > 0) {
      tbody.replaceChildren(...visibleScores.map((e, i) => {
        const row = node('tr', '', '');
        if (discordUser?.handle && e.name === discordUser.handle) row.className = 'player-score';
        row.append(
          node('td', String(i + 1)),
          node('td', e.name),
          node('td', `${e.huntsCleared ?? 0} / ${rooms.length}`),
          node('td', `${e.score} pts`)
        );
        return row;
      }));
    } else {
      renderEmpty();
    }
  } catch {
    renderEmpty();
  }
  syncPuzzleLeaderboard();
}

async function syncPuzzleLeaderboard() {
  const tbody = $('puzzle-leaderboard');
  if (!tbody) return;
  const renderEmpty = () => {
    const row = node('tr', '', '');
    const td = node('td', 'No puzzle scores yet — be the first to solve a puzzle!', 'muted');
    td.colSpan = 4;
    row.append(td);
    tbody.replaceChildren(row);
  };
  if (!CONFIG.supabaseUrl || !CONFIG.supabasePublishableKey) { renderEmpty(); return; }
  try {
    const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/rpc/get_puzzle_leaderboard`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: CONFIG.supabasePublishableKey,
        'Content-Profile': 'fiesta',
        'Accept-Profile': 'fiesta'
      },
      body: '{}'
    });
    if (!res.ok) { renderEmpty(); return; }
    const data = await res.json();
    const visibleScores = Array.isArray(data?.scores)
      ? data.scores.filter(e => String(e?.name || '').replace(/^@/, '').trim().toLowerCase() !== 'ken kaneki')
      : [];
    if (visibleScores.length > 0) {
      tbody.replaceChildren(...visibleScores.map((e, i) => {
        const row = node('tr', '', '');
        if (discordUser?.handle && e.name === discordUser.handle) row.className = 'player-score';
        row.append(
          node('td', String(i + 1)),
          node('td', e.name),
          node('td', `${e.piecesCollected ?? 0} / ${puzzles.length}`),
          node('td', `${e.score} pts`)
        );
        return row;
      }));
    } else {
      renderEmpty();
    }
  } catch {
    renderEmpty();
  }
}

async function verifyDiscordToken(accessToken) {
  if (CONFIG.discordVerifyEndpoint) {
    const res = await fetch(CONFIG.discordVerifyEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(CONFIG.supabasePublishableKey ? { apikey: CONFIG.supabasePublishableKey } : {})
      },
      body: JSON.stringify({ action: 'verify_discord', accessToken })
    });
    if (!res.ok) throw new Error('Verification endpoint failed');
    return await res.json();
  }
  const headers = { Authorization: `Bearer ${accessToken}` };
  const userRes = await fetch('https://discord.com/api/v10/users/@me', { headers });
  if (!userRes.ok) throw new Error('Failed to load Discord user');
  const user = await userRes.json();
  const handle = user.global_name || user.username;

  if (!CONFIG.discordGuildId) {
    return { inGuild: true, hasRole: true, handle: '@' + handle };
  }
  const memRes = await fetch(`https://discord.com/api/v10/users/@me/guilds/${CONFIG.discordGuildId}/member`, { headers });
  if (!memRes.ok) {
    return { inGuild: false, hasRole: false, handle: '@' + handle };
  }
  const member = await memRes.json();
  const roles = Array.isArray(member.roles) ? member.roles : [];
  const hasRole = CONFIG.discordRoleId ? roles.includes(CONFIG.discordRoleId) : roles.length > 0;
  return { inGuild: true, hasRole, handle: '@' + handle };
}

(async function handleOAuthCallback() {
  if (!location.hash.includes('access_token=')) return;
  const hashParams = new URLSearchParams(location.hash.slice(1));
  const token = hashParams.get('access_token');
  if (!token) return;
  history.replaceState(null, '', window.location.pathname + window.location.search);
  try {
    const res = await verifyDiscordToken(token);
    if (!res.isAdmin && (!res.inGuild || !res.hasRole)) {
      saveDiscordUser(null);
      showNotInGngScreen('Your Discord account is missing our server membership or the Christmas Participants role.');
      return;
    }
    saveDiscordUser({
      userId: res.userId,
      sessionId: res.sessionId,
      discordId: res.discordId,
      handle: res.handle,
      avatarUrl: res.avatarUrl,
      isAdmin: Boolean(res.isAdmin),
      verified: true
    }, token);
    if (res.progress) {
      applyServerProgress(res.progress);
    }
    await syncUserProgress();
    syncLiveLeaderboard();
    const target = pendingHallTarget;
    pendingHallTarget = null;
    try { sessionStorage.removeItem('wbe-pending-hall'); } catch {}
    if (target === 'admin') {
      location.hash = 'admin';
      navigate(true);
    } else if (target && destinations[target]) {
      currentStation = target;
      startRideScreen(target, false);
    }
  } catch {
    openDiscordAuthScreen(pendingHallTarget);
    const err = $('discord-auth-error');
    err.textContent = 'Could not verify Discord OAuth session. Please try again.';
    err.hidden = false;
  }
})();

$('discord-auth-form')?.addEventListener('submit', e => {
  e.preventDefault();
  if (CONFIG.discordClientId) {
    window.location.href = buildDiscordOAuthUrl();
    return;
  }
  const raw = $('discord-handle').value.trim();
  if (raw.length < 2) {
    const err = $('discord-auth-error');
    err.textContent = 'Enter your Discord username (e.g. @winterbunny) to continue.';
    err.hidden = false;
    $('discord-handle').focus();
    return;
  }
  const handle = raw.startsWith('@') ? raw : '@' + raw;
  const roleChoice = $('discord-preview-role')?.value || 'participant';
  if (roleChoice !== 'participant') {
    saveDiscordUser(null);
    showNotInGngScreen(`${handle} does not have the "${CONFIG.discordRoleName}" role in our Discord server yet.`);
    return;
  }
  saveDiscordUser({ handle, verified: true });
  const target = pendingHallTarget;
  pendingHallTarget = null;
  try { sessionStorage.removeItem('wbe-pending-hall'); } catch {}
  if (target && destinations[target]) {
    const prevStation = currentStation;
    const isReturning = Boolean(prevStation && destinations[prevStation] && destinations[target].x < destinations[prevStation].x);
    currentStation = target;
    startRideScreen(target, isReturning);
  } else {
    navigate(true);
  }
});

const LOCKED_HALLS = {
  puzzles: {
    eyebrow: '01 / ADVENT HALL · SUBMISSIONS CLOSED',
    title: 'Ruvvi’s Puzzles',
    message: 'Submissions have already completed. Join Discord for results!'
  },
  hunt: {
    eyebrow: '02 / LOOKOUT SPIRE STATION · SUBMISSIONS CLOSED',
    title: 'Christmas Treasure Hunt',
    message: 'Submissions have already completed. Join Discord for results!'
  },
  art: {
    eyebrow: '03 / ORNAMENT JUNCTION · SUBMISSIONS CLOSED',
    title: 'Christmas Art Contest',
    message: 'Submissions have already completed. Join Discord for results!'
  },
  minecraft: {
    eyebrow: '04 / BLOCKWOOD TERMINAL · SUBMISSIONS CLOSED',
    title: 'Minecraft PvP',
    message: 'Submissions have already completed. Join Discord for results!'
  }
};

function isHallLocked(key) {
  return Boolean(key && Object.hasOwn(LOCKED_HALLS, key) && !(LOCKED_HALLS[key].adminPreview && discordUser?.isAdmin));
}

function showLockedHallDialog(key) {
  const info = LOCKED_HALLS[key];
  const dlg = $('locked-event-dialog');
  if (!info || !dlg) return;
  $('locked-event-eyebrow').textContent = info.eyebrow;
  $('locked-event-title').textContent = info.title;
  $('locked-event-msg').textContent = info.message;
  const linkEl = $('locked-discord-link');
  if (linkEl) {
    linkEl.href = CONFIG.discordInviteUrl || '#';
    linkEl.hidden = !CONFIG.discordInviteUrl;
  }
  dlg.showModal();
  $('close-locked-dialog')?.focus();
}

async function loadAdminDashboard() {
  const token = getDiscordToken();
  const statusEl = $('admin-status-text');
  if (!discordUser?.isAdmin) {
    location.hash = 'tickets';
    return;
  }
  if (!token) {
    openDiscordAuthScreen('admin');
    return;
  }
  if (statusEl) statusEl.textContent = 'Loading live logs from Supabase…';
  try {
    const [res, extRes] = await Promise.all([
      fetch(CONFIG.discordVerifyEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(CONFIG.supabasePublishableKey ? { apikey: CONFIG.supabasePublishableKey } : {})
        },
        body: JSON.stringify({ action: 'admin_dashboard', accessToken: token })
      }),
      (CONFIG.supabaseUrl && CONFIG.supabasePublishableKey && discordUser?.discordId)
        ? fetch(`${CONFIG.supabaseUrl}/rest/v1/rpc/admin_get_dashboard_extras`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: CONFIG.supabasePublishableKey,
              'Content-Profile': 'fiesta',
              'Accept-Profile': 'fiesta'
            },
            body: JSON.stringify({ p_admin_discord_id: String(discordUser.discordId) })
          })
        : Promise.resolve(null)
    ]);
    if (!res.ok) {
      if (statusEl) statusEl.textContent = 'Access denied (restricted to ruvvich & kenkaneki).';
      return;
    }
    const data = await res.json();
    const ext = (extRes && extRes.ok) ? await extRes.json().catch(() => null) : null;
    if (statusEl) statusEl.textContent = `Signed in as Admin ${data.admin} · Live fiesta schema logs`;

    const allSubmissions = Array.isArray(ext?.allSubmissions) ? ext.allSubmissions : (data.submissions || []);
    const allActivityLogs = Array.isArray(ext?.allActivityLogs) ? ext.allActivityLogs : (data.activityLogs || []);
    const totalPassengers = ext?.totalPassengersCount ?? (data.passengers || []).length;
    const totalSubmissions = ext?.totalSubmissionsCount ?? allSubmissions.length;
    const totalActivity = ext?.totalActivityCount ?? allActivityLogs.length;

    const stats = [
      ['Total Passengers', totalPassengers],
      ['Submissions', totalSubmissions],
      ['Activity Events', totalActivity]
    ];
    $('admin-stats').replaceChildren(...stats.map(([label, val]) => {
      const card = node('div', '', 'admin-stat-card');
      card.append(node('small', label), node('strong', String(val)));
      return card;
    }));

    const fmt = iso => iso ? new Date(iso).toLocaleString() : '—';
    const makeRows = (rows, cols) => rows.map(r => {
      const tr = document.createElement('tr');
      cols.forEach(c => tr.append(node('td', String(c(r) ?? '—'))));
      return tr;
    });

    const passengerRows = Array.isArray(ext?.winners) && ext.winners.length ? ext.winners : (data.passengers || []);
    $('admin-passengers').replaceChildren(...makeRows(passengerRows, [
      r => r.discord_handle,
      r => r.discord_id,
      r => r.site_role || 'member',
      r => r.pieces_collected ?? 0,
      r => r.puzzle_score ?? 0,
      r => r.hunt_score ?? 0,
      r => r.total_score ?? 0,
      r => fmt(r.last_seen_at)
    ]));
    $('admin-submissions').replaceChildren(...makeRows(allSubmissions, [
      r => r.discord_id, r => r.discord_handle, r => r.puzzle_id, r => r.selected_answer, r => r.is_correct ? '✓ Correct' : '✕ Wrong', r => fmt(r.created_at)
    ]));
    $('admin-activity').replaceChildren(...makeRows(allActivityLogs, [
      r => r.discord_handle, r => r.event_type, r => r.station_key || '—', r => fmt(r.created_at)
    ]));

    adminCache = {
      passengers: data.passengers || [],
      submissions: allSubmissions,
      winners: Array.isArray(ext?.winners) ? ext.winners : [],
      settings: ext?.settings || {},
      mcRegistrations: Array.isArray(ext?.mcRegistrations) ? ext.mcRegistrations : []
    };

    renderDetailedWinners();
    renderAdminRoles();
    renderAdminContent();
    renderAdminMcRegistrations();
  } catch {
    if (statusEl) statusEl.textContent = 'Could not load admin dashboard.';
  }
}

let adminCache = { passengers: [], submissions: [], winners: [], settings: {}, mcRegistrations: [] };

async function callAdminRpc(fnName, payload) {
  if (!CONFIG.supabaseUrl || !CONFIG.supabasePublishableKey || !discordUser?.discordId) return null;
  const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: CONFIG.supabasePublishableKey,
      'Content-Profile': 'fiesta',
      'Accept-Profile': 'fiesta'
    },
    body: JSON.stringify({ p_admin_discord_id: String(discordUser.discordId), ...payload })
  });
  return res.ok ? await res.json() : null;
}

function renderDetailedWinners() {
  const tbody = $('admin-detailed-winners-body');
  if (!tbody) return;
  const q = ($('winners-filter-search')?.value || '').trim().toLowerCase();
  const itemFilter = $('winners-filter-item')?.value || 'all';
  const resultFilter = $('winners-filter-result')?.value || 'all';
  const sortBy = $('winners-sort-by')?.value || 'score';

  const rows = (adminCache.winners.length ? adminCache.winners : adminCache.passengers).map(w => {
    const subs = adminCache.submissions.filter(s => s.discord_id === w.discord_id);
    const matchingSubs = subs.filter(s => {
      if (itemFilter !== 'all' && s.puzzle_id !== itemFilter) return false;
      if (resultFilter === 'correct' && !s.is_correct) return false;
      if (resultFilter === 'wrong' && s.is_correct) return false;
      return true;
    });
    return { ...w, matchingSubs };
  }).filter(w => {
    if (q) {
      const hay = `${w.discord_handle || ''} ${w.discord_id || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (itemFilter !== 'all' || resultFilter !== 'all') {
      return w.matchingSubs.length > 0;
    }
    return true;
  });

  rows.sort((a, b) => {
    if (sortBy === 'hunt') return (b.hunt_score || 0) - (a.hunt_score || 0);
    if (sortBy === 'pieces') return (b.pieces_collected || 0) - (a.pieces_collected || 0);
    if (sortBy === 'recent') return new Date(b.last_seen_at || 0) - new Date(a.last_seen_at || 0);
    return (b.total_score || 0) - (a.total_score || 0);
  });

  if (!rows.length) {
    const tr = document.createElement('tr');
    const td = node('td', 'No winners or submissions match the current filters.', 'muted');
    td.colSpan = 11;
    tr.append(td);
    tbody.replaceChildren(tr);
    return;
  }

  tbody.replaceChildren(...rows.map((r, idx) => {
    const tr = document.createElement('tr');
    const puzzlesList = Array.isArray(r.puzzles_solved) && r.puzzles_solved.length ? r.puzzles_solved.join(', ') : '—';
    const roomsList = Array.isArray(r.rooms_cleared) && r.rooms_cleared.length ? r.rooms_cleared.join(', ') : '—';
    const matchText = r.matchingSubs.length
      ? `${r.matchingSubs.filter(s => s.is_correct).length}✓ / ${r.matchingSubs.filter(s => !s.is_correct).length}✕`
      : '—';
    [
      `#${idx + 1}`,
      r.discord_handle || '—',
      r.discord_id || '—',
      r.site_role || 'member',
      String(r.pieces_collected ?? 0),
      String(r.puzzle_score ?? 0),
      String(r.hunt_score ?? 0),
      String(r.total_score ?? 0),
      puzzlesList,
      roomsList,
      matchText
    ].forEach(val => tr.append(node('td', val)));
    return tr;
  }));
}

function renderAdminRoles() {
  const tbody = $('admin-roles-body');
  if (!tbody) return;
  const q = ($('roles-filter-search')?.value || '').trim().toLowerCase();
  const list = (adminCache.winners.length ? adminCache.winners : adminCache.passengers).filter(p => {
    if (!q) return true;
    return `${p.discord_handle || ''} ${p.discord_id || ''}`.toLowerCase().includes(q);
  });
  tbody.replaceChildren(...list.map(p => {
    const tr = document.createElement('tr');
    const inGuild = Boolean(p.in_guild);
    const hasRole = Boolean(p.has_participant_role);
    const guildTd = document.createElement('td');
    guildTd.append(node('span', inGuild ? 'In Guild' : 'Not In Guild', `admin-pill ${inGuild ? 'ok' : 'warn'}`));
    const roleTd = document.createElement('td');
    roleTd.append(node('span', hasRole ? 'Participant' : 'Missing Role', `admin-pill ${hasRole ? 'ok' : 'warn'}`));
    const siteRole = p.site_role || 'member';
    const siteRoleTd = document.createElement('td');
    const sel = document.createElement('select');
    sel.className = 'admin-search-input';
    sel.setAttribute('aria-label', `Site role for ${p.discord_handle || p.discord_id}`);
    [
      ['member', 'Member'],
      ['staff', 'Staff'],
      ['volunteer', 'Volunteers'],
      ['admin', 'Admins']
    ].forEach(([val, label]) => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = label;
      if (val === siteRole) opt.selected = true;
      sel.append(opt);
    });
    sel.addEventListener('change', async () => {
      sel.disabled = true;
      await callAdminRpc('admin_update_role', {
        p_target_discord_id: p.discord_id,
        p_in_guild: inGuild,
        p_has_role: hasRole,
        p_site_role: sel.value
      });
      await loadAdminDashboard();
    });
    siteRoleTd.append(sel);
    const actTd = document.createElement('td');
    const isProtectedAdmin = p.discord_id === '636119948858753034' || p.discord_id === '1009750491170881617' || siteRole === 'admin';
    if (isProtectedAdmin) {
      actTd.append(node('span', 'Protected', 'muted'));
    } else {
      const btn = node('button', (inGuild && hasRole) ? 'Revoke Access' : 'Grant Access', 'btn');
      btn.type = 'button';
      btn.addEventListener('click', () => {
        const dlg = $('locked-event-dialog');
        if (dlg) {
          $('locked-event-eyebrow').textContent = 'ROLE MANAGEMENT';
          $('locked-event-title').textContent = 'Role Management';
          $('locked-event-msg').textContent = 'Feature not live yet';
          const linkEl = $('locked-discord-link');
          if (linkEl) linkEl.hidden = true;
          dlg.showModal();
          $('close-locked-dialog')?.focus();
        } else {
          alert('Feature not live yet');
        }
      });
      actTd.append(btn);
    }
    tr.append(node('td', p.discord_handle || '—'), node('td', p.discord_id || '—'), guildTd, roleTd, siteRoleTd, actTd);
    return tr;
  }));
}

function renderAdminContent() {
  const box = $('admin-content-controls');
  if (!box) return;
  box.replaceChildren(node('p', 'Features coming soon...', 'muted'));
}

function renderAdminMcRegistrations() {
  const tbody = $('admin-mc-reg-body');
  if (!tbody) return;
  const statusFilter = $('mc-reg-filter-status')?.value || 'all';
  const rows = (adminCache.mcRegistrations || []).filter(r => statusFilter === 'all' || r.status === statusFilter);
  if (!rows.length) {
    const tr = document.createElement('tr');
    const td = node('td', 'No Minecraft registrations yet.', 'muted');
    td.colSpan = 7;
    tr.append(td);
    tbody.replaceChildren(tr);
    return;
  }
  tbody.replaceChildren(...rows.map(r => {
    const tr = document.createElement('tr');
    const actTd = document.createElement('td');
    const nextStatus = r.status === 'approved' ? 'waitlist' : 'approved';
    const btn = node('button', r.status === 'approved' ? 'Move to Waitlist' : 'Approve', 'btn');
    btn.type = 'button';
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      await callAdminRpc('admin_update_mc_registration', { p_id: r.id, p_status: nextStatus });
      await loadAdminDashboard();
    });
    actTd.append(btn);
    tr.append(
      node('td', r.discord_handle || '—'),
      node('td', r.discord_id || '—'),
      node('td', r.minecraft_ign || '—'),
      node('td', r.game_mode || 'Java Edition'),
      node('td', r.notes || '—'),
      node('td', r.status || 'pending'),
      actTd
    );
    return tr;
  }));
}

document.querySelectorAll('.admin-nav-btn[data-admin-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.adminTab;
    document.querySelectorAll('.admin-nav-btn[data-admin-tab]').forEach(b => b.classList.toggle('is-active', b === btn));
    document.querySelectorAll('.admin-tab-panel[data-admin-panel]').forEach(p => {
      p.hidden = p.dataset.adminPanel !== tab;
    });
  });
});

$('btn-view-detailed-winners')?.addEventListener('click', () => {
  const box = $('admin-detailed-winners');
  if (!box) return;
  box.hidden = !box.hidden;
  $('btn-view-detailed-winners').textContent = box.hidden ? 'View Detailed' : 'Hide Detailed';
  if (!box.hidden) renderDetailedWinners();
});

['winners-filter-search', 'winners-filter-item', 'winners-filter-result', 'winners-sort-by'].forEach(id => {
  $(id)?.addEventListener('input', renderDetailedWinners);
  $(id)?.addEventListener('change', renderDetailedWinners);
});
$('roles-filter-search')?.addEventListener('input', renderAdminRoles);
$('mc-reg-filter-status')?.addEventListener('change', renderAdminMcRegistrations);

$('btn-refresh-admin')?.addEventListener('click', loadAdminDashboard);

$('nav-admin-btn')?.addEventListener('click', event => {
  if (!discordUser?.isAdmin) return;
  if (!getDiscordToken()) {
    event.preventDefault();
    openDiscordAuthScreen('admin');
    return;
  }
  if (location.hash === '#admin') {
    event.preventDefault();
    navigate(true);
  }
});

// Override navigate so intro screen & auth screens behave cleanly
const _origNavigate = navigate;
navigate = function(focus = false) {
  const requested = location.hash.slice(1);
  const page = Object.hasOwn(ids, requested) ? requested : null;
  if (page === 'admin') {
    if (!discordUser?.isAdmin) {
      history.replaceState(null, '', '#tickets');
      _origNavigate(focus);
      return;
    }
    if (!getDiscordToken()) {
      openDiscordAuthScreen('admin');
      return;
    }
  }
  if (isHallLocked(page)) {
    history.replaceState(null, '', '#tickets');
    _origNavigate(focus);
    showLockedHallDialog(page);
    return;
  }
  if (page && Object.hasOwn(destinations, page) && !(discordUser?.handle && discordUser?.verified)) {
    openDiscordAuthScreen(page);
    return;
  }
  if (introScreen && !introScreen.hidden) return;
  if (authScreen) authScreen.hidden = true;
  if (notInGngScreen) notInGngScreen.hidden = true;
  _origNavigate(focus);
  if (page === 'admin') loadAdminDashboard();
};

links.forEach(a => a.addEventListener('click', event => {
  const target = a.dataset.page;
  if (current === target) { $(ids[current])?.focus(); return; }
  if (!a.hasAttribute('data-ride') || !Object.hasOwn(destinations, target) ||
      event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  event.preventDefault();
  if (rideTarget) return;

  if (isHallLocked(target)) {
    showLockedHallDialog(target);
    return;
  }

  if (!(discordUser?.handle && discordUser?.verified)) {
    openDiscordAuthScreen(target);
    return;
  }

  const prevStation = currentStation;
  const isReturning = Boolean(prevStation && destinations[prevStation] && destinations[target].x < destinations[prevStation].x);
  currentStation = target;
  startRideScreen(target, isReturning);
}));

const realtimeChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('wbe-realtime-sync') : null;

function broadcastRealtimeSync(type) {
  try { realtimeChannel?.postMessage({ type, discordId: discordUser?.discordId || null }); } catch {}
}

function applyServerProgress(prog) {
  if (!prog) return;
  if (Array.isArray(prog.puzzles)) state.puzzles = [...new Set(prog.puzzles)];
  if (Array.isArray(prog.rooms)) state.rooms = [...new Set(prog.rooms)];
  if (Array.isArray(prog.wrongPuzzles)) {
    state.wrongPuzzles = [...new Set(prog.wrongPuzzles)].filter(id => !state.puzzles.includes(id));
  }
  if (Array.isArray(prog.wrongRooms)) {
    state.wrongRooms = [...new Set(prog.wrongRooms)].filter(id => !state.rooms.includes(id));
  }
  if (prog.puzzleAttempts && typeof prog.puzzleAttempts === 'object') {
    state.puzzleAttempts = prog.puzzleAttempts;
  }
  const word = prog.unlockedWord || (state.rooms.includes('lounge') ? 'RUVVI' : null);
  if (word) {
    try { sessionStorage.setItem('wbe-unlocked-word', word); } catch {}
    const wordEl = $('hunt-secret-word');
    if (wordEl) wordEl.textContent = word;
  }
  writeProgress();
  renderPuzzles();
  renderRooms();
}

let progressSyncInFlight = null;
async function syncUserProgress() {
  if (!discordUser?.verified || !discordUser?.discordId || !CONFIG.supabaseUrl || !CONFIG.supabasePublishableKey) return;
  if (progressSyncInFlight) return progressSyncInFlight;
  progressSyncInFlight = (async () => {
    try {
      const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/rpc/get_player_progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: CONFIG.supabasePublishableKey,
          'Content-Profile': 'fiesta',
          'Accept-Profile': 'fiesta'
        },
        body: JSON.stringify({ p_discord_id: String(discordUser.discordId) })
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.found) {
        if ((data.userId && discordUser.userId !== data.userId) || (data.siteRole && discordUser.siteRole !== data.siteRole)) {
          saveDiscordUser({ ...discordUser, userId: data.userId || discordUser.userId, siteRole: data.siteRole || 'member' });
        }
        applyServerProgress(data);
      }
    } catch {}
    finally {
      progressSyncInFlight = null;
    }
  })();
  return progressSyncInFlight;
}

function initRealtimeSync() {
  realtimeChannel?.addEventListener('message', e => {
    if (e.data?.type === 'progress_updated') {
      syncLiveLeaderboard();
      if (discordUser?.verified) syncUserProgress();
    } else if (e.data?.type === 'signout') {
      saveDiscordUser(null);
      state.puzzles = [];
      state.wrongPuzzles = [];
      state.rooms = [];
      state.wrongRooms = [];
      writeProgress();
      renderPuzzles();
      renderRooms();
    }
  });

  window.addEventListener('focus', () => {
    syncLiveLeaderboard();
    if (discordUser?.verified) syncUserProgress();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      syncLiveLeaderboard();
      if (discordUser?.verified) syncUserProgress();
    }
  });

  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    syncLiveLeaderboard();
    if (discordUser?.verified) syncUserProgress();
    if (current === 'admin') loadAdminDashboard();
  }, 15000);

  if (!CONFIG.supabaseUrl || !CONFIG.supabasePublishableKey) return;
  const wsBase = CONFIG.supabaseUrl.replace(/^https:\/\//, 'wss://').replace(/^http:\/\//, 'ws://');
  let ws = null;
  let hb = null;
  let ref = 1;

  const connect = () => {
    try {
      ws = new WebSocket(`${wsBase}/realtime/v1/websocket?apikey=${encodeURIComponent(CONFIG.supabasePublishableKey)}&vsn=1.0.0`);
      ws.addEventListener('open', () => {
        const joinRef = String(ref++);
        ws.send(JSON.stringify({
          topic: 'realtime:fiesta-live',
          event: 'phx_join',
          payload: {
            config: {
              broadcast: { self: false },
              presence: { key: '' },
              postgres_changes: [{ event: '*', schema: 'fiesta', table: 'user_progress' }]
            }
          },
          ref: joinRef,
          join_ref: joinRef
        }));
        clearInterval(hb);
        hb = setInterval(() => {
          if (ws?.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(ref++) }));
          }
        }, 25000);
      });

      ws.addEventListener('message', evt => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.event === 'postgres_changes') {
            syncLiveLeaderboard();
            const changedUid = msg.payload?.data?.record?.user_id || msg.payload?.data?.old_record?.user_id;
            if (discordUser?.verified && (!changedUid || !discordUser?.userId || changedUid === discordUser.userId)) {
              syncUserProgress();
            }
            if (current === 'admin') loadAdminDashboard();
          }
        } catch {}
      });

      ws.addEventListener('close', () => {
        clearInterval(hb);
        setTimeout(connect, 3000);
      });
    } catch {}
  };
  connect();
}

renderAuthStatus();
renderPuzzles();
renderRooms();
syncLiveLeaderboard();
syncUserProgress();
initRealtimeSync();
setupForms();

/* ==================== STARTING FROSTY RUVVI LOGO SCREEN ==================== */
(function initRuvviIntroScreen() {
  const wrap = $('ruvvi-embed');
  const canvas = $('ruvvi-snow-canvas');
  const skipBtn = $('splash-skip');
  if (!introScreen || !wrap || !canvas) {
    navigate();
    return;
  }
  const ctx = canvas.getContext('2d');
  let autoCloseTimer = null;

  function resize() {
    canvas.width = wrap.clientWidth || 440;
    canvas.height = wrap.clientHeight || 440;
  }
  window.addEventListener('resize', resize);
  resize();

  const flakes = Array.from({ length: 42 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.6 + 1,
    s: Math.random() * 0.9 + 0.35,
    d: Math.random() * 0.5 - 0.25,
    a: Math.random() * 0.55 + 0.25
  }));

  function drawSnow() {
    if (!introScreen.hidden) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235,249,255,${f.a})`;
        ctx.fill();
        f.y += f.s;
        f.x += f.d + Math.sin(f.y * 0.015) * 0.25;
        if (f.y > canvas.height + 6) { f.y = -6; f.x = Math.random() * canvas.width; }
        if (f.x > canvas.width + 6) f.x = -6;
        if (f.x < -6) f.x = canvas.width + 6;
      }
    }
    requestAnimationFrame(drawSnow);
  }

  function playIntroScreen(autoDismiss = true) {
    clearTimeout(autoCloseTimer);
    showOnlyScreen('intro');
    resize();
    wrap.classList.remove('is-playing');
    void wrap.offsetWidth;
    wrap.classList.add('is-playing');
    if (autoDismiss) {
      autoCloseTimer = setTimeout(closeIntroScreen, 3200);
    }
  }

  function closeIntroScreen() {
    clearTimeout(autoCloseTimer);
    introScreen.hidden = true;
    navigate(true);
  }

  wrap.addEventListener('click', () => playIntroScreen(false));
  skipBtn?.addEventListener('click', closeIntroScreen);
  $('replay')?.addEventListener('click', () => playIntroScreen(true));
  $('replay-map')?.addEventListener('click', () => playIntroScreen(true));

  drawSnow();
  playIntroScreen(true);
})();

/* ==================== FROSTY FALLING SNOW ACROSS SITE ==================== */
(function initFrostySnow() {
  const canvas = $('snow-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let flakes = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = window.innerWidth < 640 ? 36 : 78;
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.6 + 1.1,
      vy: Math.random() * 0.85 + 0.35,
      vx: (Math.random() - 0.5) * 0.4,
      phase: Math.random() * Math.PI * 2,
      icy: Math.random() > 0.45,
      alpha: Math.random() * 0.45 + 0.35
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const f of flakes) {
      f.y += f.vy;
      f.phase += 0.015;
      f.x += f.vx + Math.sin(f.phase) * 0.28;
      if (f.y > canvas.height + 6) { f.y = -6; f.x = Math.random() * canvas.width; }
      if (f.x > canvas.width + 6) f.x = -6;
      if (f.x < -6) f.x = canvas.width + 6;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = f.icy
        ? `rgba(175, 212, 238, ${f.alpha})`
        : `rgba(255, 255, 255, ${Math.min(0.95, f.alpha + 0.18)})`;
      ctx.shadowColor = 'rgba(155, 202, 235, 0.55)';
      ctx.shadowBlur = 4;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(tick);
})();
