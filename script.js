/**
 * Evri Parcel Tracker — script.js
 *
 * Handles form submission, builds the Evri tracking URL, and manages
 * a local history of recently tracked numbers stored in localStorage.
 *
 * NOTE: Due to browser security restrictions (CORS / CSP), it is not
 * possible to directly fetch and display live tracking data from
 * www.evri.com on a third-party static page.  Instead, this script
 * redirects the user to Evri's own tracking page with the number
 * pre-filled via the `trackingNumber` query parameter, which opens
 * the full Evri tracking result in a new tab.
 */

const EVRI_BASE_URL = 'https://www.evri.com/track-a-parcel';
const STORAGE_KEY   = 'evri_recent_numbers';
const MAX_RECENT    = 5;

/* ── Grab DOM nodes ── */
const form         = document.getElementById('tracker-form');
const input        = document.getElementById('tracking-number');
const resultBox    = document.getElementById('result');
const resultInner  = document.getElementById('result-inner');
const recentSect   = document.getElementById('recent-section');
const recentList   = document.getElementById('recent-list');
const clearBtn     = document.getElementById('clear-recent');
const trackBtn     = document.getElementById('track-btn');

/* ── Helpers ── */

/**
 * Sanitise tracking number: strip whitespace, convert to upper-case.
 * Evri numbers are typically 16 alphanumeric characters, but 8-digit calling
 * card numbers and other formats are also accepted (8–25 characters total).
 */
function sanitise(value) {
  return value.trim().toUpperCase().replace(/\s+/g, '');
}

/** Basic validation — must be 8–25 alphanumeric characters. */
function isValidTrackingNumber(number) {
  return /^[A-Z0-9]{8,25}$/.test(number);
}

/** Build the direct Evri tracking URL for a given number. */
function buildEvriUrl(trackingNumber) {
  const url = new URL(EVRI_BASE_URL);
  url.searchParams.set('trackingNumber', trackingNumber);
  return url.toString();
}

/* ── Recent numbers (localStorage) ── */

function loadRecent() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveRecent(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* quota exceeded or private browsing — silently ignore */
  }
}

function addToRecent(number) {
  let list = loadRecent().filter(n => n !== number);
  list.unshift(number);
  if (list.length > MAX_RECENT) list = list.slice(0, MAX_RECENT);
  saveRecent(list);
}

function renderRecent() {
  const list = loadRecent();
  if (list.length === 0) {
    recentSect.style.display = 'none';
    return;
  }
  recentSect.style.display = 'block';
  recentList.innerHTML = list
    .map(n => `
      <div class="recent-item" role="button" tabindex="0"
           aria-label="Track ${n} again" data-number="${n}">
        <code>${n}</code>
        <span class="track-again">Track again →</span>
      </div>
    `)
    .join('');
}

function clearRecent() {
  saveRecent([]);
  renderRecent();
}

/* ── Result display ── */

function showResult(html, type = 'info') {
  resultInner.innerHTML = `<div class="alert alert-${type}">${html}</div>`;
  resultBox.style.display = 'block';
}

function hideResult() {
  resultBox.style.display = 'none';
  resultInner.innerHTML = '';
}

/* ── Track action ── */

function track(rawValue) {
  hideResult();

  const number = sanitise(rawValue);

  if (!number) {
    showResult('<strong>Please enter a tracking number.</strong>', 'error');
    input.focus();
    return;
  }

  if (!isValidTrackingNumber(number)) {
    showResult(
      `<strong>Invalid tracking number.</strong>
       Evri tracking numbers are 8–25 alphanumeric characters (e.g. H038GA0001116311).
       Please check and try again.`,
      'error'
    );
    input.focus();
    return;
  }

  /* Build URL and add to recent history */
  const evriUrl = buildEvriUrl(number);
  addToRecent(number);
  renderRecent();

  /* Open Evri's tracking page in a new tab */
  window.open(evriUrl, '_blank', 'noopener,noreferrer');

  showResult(
    `<strong>Tracking number: ${number}</strong>
     Evri's tracking page has been opened in a new tab with your parcel number
     pre-filled. If the new tab did not open, you can
     <a href="${evriUrl}" target="_blank" rel="noopener noreferrer">click here</a>
     to view your tracking results directly on Evri's website.`,
    'info'
  );
}

/* ── Event listeners ── */

form.addEventListener('submit', e => {
  e.preventDefault();
  track(input.value);
});

recentList.addEventListener('click', e => {
  const item = e.target.closest('.recent-item[data-number]');
  if (!item) return;
  const number = item.dataset.number;
  input.value = number;
  track(number);
});

recentList.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const item = e.target.closest('.recent-item[data-number]');
  if (!item) return;
  e.preventDefault();
  const number = item.dataset.number;
  input.value = number;
  track(number);
});

clearBtn.addEventListener('click', clearRecent);

/* ── Init ── */
renderRecent();
