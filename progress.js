/**
 * progress.js — Consistent "Mark as Complete" toggle for DP Masterclass
 *
 * What this does:
 *  1. Detects which section page we're on (from the URL)
 *  2. Finds the #markDoneBtn on that page
 *  3. Overrides any existing onclick with a TRUE toggle:
 *       - Click once  → mark complete  (button turns green)
 *       - Click again → UNMARK          (button returns to default)
 *  4. Updates the dp_completed array in localStorage on every toggle
 *  5. Injects consistent CSS so all buttons look identical
 *  6. Shows a small animated toast notification on both mark AND unmark
 */
(function () {
  'use strict';

  var LS_KEY   = 'dp_completed';
  var TOTAL    = 25;
  var BTN_ID   = 'markDoneBtn';

  /* ── LocalStorage helpers ──────────────────────────────── */
  function getArr() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); }
    catch (e) { return []; }
  }
  function saveArr(arr) {
    localStorage.setItem(LS_KEY, JSON.stringify(arr));
  }
  function isDone(n) { return getArr().indexOf(n) !== -1; }
  function markDone(n) {
    var a = getArr();
    if (a.indexOf(n) === -1) { a.push(n); saveArr(a); }
  }
  function unmark(n) {
    saveArr(getArr().filter(function (x) { return x !== n; }));
  }

  /* ── Detect section number from URL ────────────────────── */
  function getSectionNum() {
    var m = window.location.pathname.match(/section(\d+)\.html/i);
    return m ? parseInt(m[1], 10) : null;
  }

  /* ── Inject shared CSS once ────────────────────────────── */
  function injectCSS() {
    if (document.getElementById('progress-css')) return;
    var style = document.createElement('style');
    style.id = 'progress-css';
    style.textContent = [
      /* base button — overrides every section's existing styling */
      '#' + BTN_ID + '{',
      '  display:inline-flex;align-items:center;gap:0.5rem;',
      '  background:rgba(52,211,153,0.08);',
      '  border:1.5px solid rgba(52,211,153,0.35);',
      '  color:#34d399;',
      '  border-radius:10px;',
      '  padding:0.7rem 1.25rem;',
      '  font-size:0.85rem;font-weight:700;',
      '  cursor:pointer;',
      '  transition:background 0.25s,border-color 0.25s,color 0.25s,transform 0.15s;',
      '  user-select:none;',
      '  white-space:nowrap;',
      '}',
      '#' + BTN_ID + ':hover{transform:translateY(-1px);}',
      /* completed state */
      '#' + BTN_ID + '.is-done{',
      '  background:#34d399;',
      '  border-color:#34d399;',
      '  color:#000;',
      '}',
      /* unmark hover state */
      '#' + BTN_ID + '.is-done:hover{',
      '  background:rgba(248,113,113,0.12);',
      '  border-color:rgba(248,113,113,0.45);',
      '  color:#f87171;',
      '}',
      /* toast notification */
      '.prog-toast{',
      '  position:fixed;bottom:1.8rem;left:50%;transform:translateX(-50%) translateY(30px);',
      '  background:#13131f;border:1px solid #2e2e55;',
      '  border-radius:100px;',
      '  padding:0.55rem 1.2rem;',
      '  font-size:0.82rem;font-weight:700;color:#e8e8f5;',
      '  box-shadow:0 8px 32px rgba(0,0,0,0.5);',
      '  z-index:9000;',
      '  opacity:0;',
      '  transition:opacity 0.25s,transform 0.25s;',
      '  pointer-events:none;',
      '  white-space:nowrap;',
      '}',
      '.prog-toast.show{opacity:1;transform:translateX(-50%) translateY(0);}',
      '.prog-toast.green{border-color:rgba(52,211,153,0.5);color:#34d399;}',
      '.prog-toast.red{border-color:rgba(248,113,113,0.5);color:#f87171;}',
    ].join('');
    document.head.appendChild(style);
  }

  /* ── Toast ──────────────────────────────────────────────── */
  var toastTimer = null;
  function showToast(msg, type) {
    var t = document.querySelector('.prog-toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'prog-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.className = 'prog-toast ' + (type || '');
    clearTimeout(toastTimer);
    /* force reflow so transition triggers */
    t.offsetHeight; // eslint-disable-line no-unused-expressions
    t.classList.add('show');
    toastTimer = setTimeout(function () {
      t.classList.remove('show');
    }, 2200);
  }

  /* ── Update button visual state ─────────────────────────── */
  function refreshBtn(btn, n) {
    if (!btn) return;
    var done = isDone(n);
    if (done) {
      btn.textContent = '✅ Completed — Click to Undo';
      btn.classList.add('is-done');
      btn.classList.remove('done'); // old class from inline code
    } else {
      btn.textContent = '☑ Mark as Complete';
      btn.classList.remove('is-done');
      btn.classList.remove('done');
    }
  }

  /* ── Toggle handler ─────────────────────────────────────── */
  function toggle(btn, n) {
    var wasDone = isDone(n);
    if (wasDone) {
      unmark(n);
      refreshBtn(btn, n);
      showToast('↩ Section ' + n + ' unmarked', 'red');
    } else {
      markDone(n);
      refreshBtn(btn, n);
      showToast('✅ Section ' + n + ' marked complete!', 'green');
    }
  }

  /* ── Main init ──────────────────────────────────────────── */
  function init() {
    var n = getSectionNum();
    if (!n || n < 1 || n > TOTAL) return; // not on a numbered section page

    injectCSS();

    var btn = document.getElementById(BTN_ID);
    if (!btn) return;

    /* Strip all existing event listeners by cloning the node */
    var fresh = btn.cloneNode(true);
    fresh.removeAttribute('onclick');
    btn.parentNode.replaceChild(fresh, btn);

    /* Attach our toggle */
    fresh.addEventListener('click', function () { toggle(fresh, n); });

    /* Set initial visual state */
    refreshBtn(fresh, n);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
