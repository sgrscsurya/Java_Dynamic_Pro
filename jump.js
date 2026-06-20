/**
 * jump.js — "Jump to Section" widget for DP Masterclass
 * Auto-injects into:
 *   1. Mobile nav (.mob-nav) — visible on small screens
 *   2. Sidebar (.sidebar) — visible on desktop
 *   3. A floating pill button — always visible on mobile
 * Valid sections: 1–25 (plus 0 = Home)
 */
(function () {
  'use strict';

  var TOTAL = 25;

  /* ── CSS injected once ─────────────────────────────────── */
  var CSS = [
    /* mobile-nav widget */
    '.jump-widget{padding:0.85rem 1rem;border-top:1px solid #1e1e35;margin-top:0.35rem;}',
    '.jump-widget-label{font-size:0.72rem;font-weight:700;color:#5a5a80;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:0.5rem;}',
    '.jump-row{display:flex;gap:0.45rem;align-items:center;}',
    '.jump-input{flex:1;background:#13131f;border:1px solid #2e2e55;color:#e8e8f5;',
    '  border-radius:7px;padding:0.45rem 0.65rem;font-size:0.84rem;outline:none;',
    '  font-family:inherit;transition:border-color 0.2s;min-width:0;}',
    '.jump-input:focus{border-color:#7c6af5;box-shadow:0 0 0 2px rgba(124,106,245,0.15);}',
    '.jump-input::placeholder{color:#5a5a80;}',
    '.jump-input::-webkit-inner-spin-button,.jump-input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0;}',
    '.jump-input[type=number]{-moz-appearance:textfield;}',
    '.jump-go{flex-shrink:0;background:linear-gradient(135deg,#7c6af5,#a78bfa);color:#fff;',
    '  border:none;border-radius:7px;padding:0.45rem 0.85rem;font-size:0.8rem;',
    '  font-weight:700;cursor:pointer;transition:opacity 0.2s;white-space:nowrap;}',
    '.jump-go:hover{opacity:0.85;}',
    /* sidebar widget */
    '.sidebar-jump{margin-top:0.75rem;border-top:1px solid #1e1e35;padding-top:0.85rem;}',
    '.sidebar-jump .jump-widget-label{display:block;font-size:0.68rem;font-weight:700;',
    '  color:#5a5a80;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:0.45rem;}',
    /* floating pill — mobile only */
    '.jump-float{',
    '  display:none;',
    '  position:fixed;bottom:1.5rem;left:1rem;z-index:500;',
    '  background:#13131f;border:1px solid #2e2e55;',
    '  border-radius:100px;padding:0.4rem 0.4rem 0.4rem 0.9rem;',
    '  box-shadow:0 4px 20px rgba(0,0,0,0.5);',
    '  align-items:center;gap:0.4rem;',
    '}',
    '.jump-float .jump-input{width:64px;padding:0.35rem 0.5rem;font-size:0.8rem;border-radius:6px;}',
    '.jump-float .jump-go{padding:0.35rem 0.75rem;font-size:0.75rem;border-radius:100px;}',
    '@media(max-width:1024px){.jump-float{display:flex;}}',
    /* dialog overlay */
    '.jump-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.75);',
    '  z-index:9999;display:flex;align-items:center;justify-content:center;',
    '  animation:jfadeIn 0.18s ease;}',
    '@keyframes jfadeIn{from{opacity:0}to{opacity:1}}',
    '.jump-dialog{background:#13131f;border:1px solid #2e2e55;border-radius:16px;',
    '  padding:2rem 1.8rem;max-width:340px;width:calc(100% - 2rem);text-align:center;',
    '  box-shadow:0 20px 60px rgba(0,0,0,0.6);animation:jslideUp 0.22s ease;}',
    '@keyframes jslideUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}',
    '.jump-dialog-icon{font-size:2.2rem;margin-bottom:0.6rem;line-height:1;}',
    '.jump-dialog-title{font-size:1rem;font-weight:800;color:#e8e8f5;margin-bottom:0.4rem;}',
    '.jump-dialog-msg{font-size:0.84rem;color:#a0a0c0;line-height:1.65;margin-bottom:1.1rem;}',
    '.jump-dialog-msg code{background:rgba(124,106,245,0.15);color:#a78bfa;',
    '  border-radius:4px;padding:0.08rem 0.35rem;font-family:monospace;font-size:0.85em;}',
    '.jump-dialog-btns{display:flex;gap:0.6rem;justify-content:center;flex-wrap:wrap;}',
    '.jump-dialog-ok{background:linear-gradient(135deg,#7c6af5,#a78bfa);color:#fff;',
    '  border:none;border-radius:8px;padding:0.6rem 1.6rem;font-size:0.88rem;',
    '  font-weight:700;cursor:pointer;transition:opacity 0.2s;}',
    '.jump-dialog-ok:hover{opacity:0.85;}',
    '.jump-dialog-home{background:transparent;color:#a0a0c0;border:1px solid #2e2e55;',
    '  border-radius:8px;padding:0.6rem 1.2rem;font-size:0.84rem;font-weight:600;',
    '  cursor:pointer;transition:all 0.2s;}',
    '.jump-dialog-home:hover{border-color:#7c6af5;color:#a78bfa;}',
  ].join('');

  function injectCSS() {
    if (document.getElementById('jump-css')) return;
    var s = document.createElement('style');
    s.id = 'jump-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ── Dialog ────────────────────────────────────────────── */
  function showDialog(val) {
    var overlay = document.createElement('div');
    overlay.className = 'jump-overlay';

    var isBlank = (val === '' || val === null || val === undefined);
    var num = parseInt(val);
    var isZero = (num === 0);
    var msg, icon;

    if (isBlank) {
      icon = '✏️';
      msg = 'Please type a section number between <code>1</code> and <code>' + TOTAL + '</code> in the box, then press Go.';
    } else if (isZero) {
      icon = '🏠';
      msg = 'Section 0 is the Home page. Press <strong>Go Home</strong> to go there.';
    } else {
      icon = '🔍';
      msg = '<strong>Section ' + esc(String(val)) + '</strong> does not exist. '
          + 'Valid sections are <code>1</code> – <code>' + TOTAL + '</code>.<br>'
          + 'Type <code>0</code> to go to the Home page.';
    }

    var btnHtml = '<div class="jump-dialog-btns">'
      + '<button class="jump-dialog-ok" onclick="this.closest(\'.jump-overlay\').remove()">OK, Got It</button>'
      + (isZero ? '<button class="jump-dialog-home" onclick="window.location.href=\'index.html\'">🏠 Go Home</button>' : '')
      + '</div>';

    overlay.innerHTML = '<div class="jump-dialog">'
      + '<div class="jump-dialog-icon">' + icon + '</div>'
      + '<div class="jump-dialog-title">Section Not Found</div>'
      + '<div class="jump-dialog-msg">' + msg + '</div>'
      + btnHtml
      + '</div>';

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) overlay.remove();
    });
    document.body.appendChild(overlay);

    /* focus OK button for keyboard accessibility */
    var ok = overlay.querySelector('.jump-dialog-ok');
    if (ok) setTimeout(function () { ok.focus(); }, 50);
  }

  /* ── Navigation logic ──────────────────────────────────── */
  function navigate(val) {
    var raw = String(val || '').trim();
    var n = parseInt(raw);

    if (raw === '' || raw === null) { showDialog(''); return; }
    if (n === 0) { window.location.href = 'index.html'; return; }
    if (isNaN(n) || n < 1 || n > TOTAL) { showDialog(raw); return; }

    window.location.href = 'section' + n + '.html';
  }

  /* Enter-key handler for input fields */
  function onKey(e) {
    if (e.key === 'Enter') navigate(e.target.value);
  }

  /* ── Build widget HTML ─────────────────────────────────── */
  var uid = 0;
  function buildWidget(context) {
    uid++;
    var id = 'jumpInput_' + context + '_' + uid;
    var div = document.createElement('div');

    if (context === 'mob') {
      div.className = 'jump-widget';
      div.innerHTML = '<div class="jump-widget-label">⚡ Jump to Section</div>'
        + '<div class="jump-row">'
        + '<input class="jump-input" id="' + id + '" type="number" placeholder="1 – ' + TOTAL + '" min="0" max="' + TOTAL + '" autocomplete="off">'
        + '<button class="jump-go" onclick="(function(el){var v=el.value;el.value=\'\';window.jumpTo(v);})(document.getElementById(\'' + id + '\'))">Go →</button>'
        + '</div>';
    } else if (context === 'sidebar') {
      div.className = 'sidebar-jump';
      div.innerHTML = '<span class="jump-widget-label">⚡ Jump to Section</span>'
        + '<div class="jump-row">'
        + '<input class="jump-input" id="' + id + '" type="number" placeholder="1 – ' + TOTAL + '" min="0" max="' + TOTAL + '" autocomplete="off">'
        + '<button class="jump-go" onclick="(function(el){var v=el.value;el.value=\'\';window.jumpTo(v);})(document.getElementById(\'' + id + '\'))">Go</button>'
        + '</div>';
    } else {
      /* floating pill */
      div.className = 'jump-float';
      div.innerHTML = '<input class="jump-input" id="' + id + '" type="number" placeholder="#" min="0" max="' + TOTAL + '" autocomplete="off" title="Jump to section">'
        + '<button class="jump-go" onclick="(function(el){var v=el.value;el.value=\'\';window.jumpTo(v);})(document.getElementById(\'' + id + '\'))">Go</button>';
    }

    /* add key listener after build */
    setTimeout(function () {
      var inp = document.getElementById(id);
      if (inp) inp.addEventListener('keydown', onKey);
    }, 0);

    return div;
  }

  /* ── Escape HTML helper ────────────────────────────────── */
  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ── Inject into page ──────────────────────────────────── */
  function inject() {
    injectCSS();

    /* expose global so inline onclick can reach it */
    window.jumpTo = navigate;

    /* 1 ── Mobile nav */
    var mobNav = document.querySelector('.mob-nav');
    if (mobNav && !mobNav.querySelector('.jump-widget')) {
      mobNav.appendChild(buildWidget('mob'));
    }

    /* 2 ── Sidebar (desktop) */
    var sidebar = document.querySelector('.sidebar');
    if (sidebar && !sidebar.querySelector('.sidebar-jump')) {
      /* insert before the last .sidebar-sep if it exists, else append */
      var seps = sidebar.querySelectorAll('.sidebar-sep');
      var lastSep = seps[seps.length - 1];
      var widget = buildWidget('sidebar');
      if (lastSep) {
        sidebar.insertBefore(widget, lastSep);
      } else {
        sidebar.appendChild(widget);
      }
    }

    /* 3 ── Floating pill (mobile, bottom-left) */
    if (!document.querySelector('.jump-float')) {
      document.body.appendChild(buildWidget('float'));
    }
  }

  /* Run after DOM is ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject);
  } else {
    inject();
  }
})();
