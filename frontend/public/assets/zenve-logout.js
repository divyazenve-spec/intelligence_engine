/**
 * Zenve ZIE — Logout Button
 * Clears local session token and redirects to /login.html.
 */
(function () {
  'use strict';

  // Protect dashboard: redirect to login page if no session token is present
  try {
    var token = localStorage.getItem('zenve_token') || sessionStorage.getItem('zenve_token');
    if (!token && window.location.pathname !== '/login.html') {
      window.location.replace('/login.html');
      return;
    }
  } catch (_) { }

  function mountLogoutButton() {
    if (document.getElementById('zenve-logout-btn')) return;

    var btn = document.createElement('button');
    btn.id = 'zenve-logout-btn';
    btn.type = 'button';
    btn.title = 'Sign out of Zenve ZIE';
    btn.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;">' +
      '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>' +
      '<polyline points="16 17 21 12 16 7"/>' +
      '<line x1="21" y1="12" x2="9" y2="12"/>' +
      '</svg>' +
      '<span>Logout</span>';

    btn.style.cssText = [
      'position: fixed',
      'top: 14px',
      'right: 18px',
      'z-index: 999999',
      'display: inline-flex',
      'align-items: center',
      'gap: 7px',
      'padding: 8px 14px',
      'border-radius: 10px',
      'border: 1px solid rgba(239, 68, 68, 0.35)',
      'background: rgba(15, 23, 36, 0.88)',
      'backdrop-filter: blur(12px)',
      'color: #fca5a5',
      'font-family: Manrope, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      'font-size: 13px',
      'font-weight: 600',
      'cursor: pointer',
      'box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35)',
      'transition: background 0.2s, color 0.2s, border-color 0.2s'
    ].join(';');

    btn.addEventListener('mouseenter', function () {
      btn.style.background = 'rgba(239, 68, 68, 0.9)';
      btn.style.color = '#ffffff';
      btn.style.borderColor = 'rgba(239, 68, 68, 1)';
    });

    btn.addEventListener('mouseleave', function () {
      btn.style.background = 'rgba(15, 23, 36, 0.88)';
      btn.style.color = '#fca5a5';
      btn.style.borderColor = 'rgba(239, 68, 68, 0.35)';
    });

    btn.addEventListener('click', function () {
      try {
        localStorage.removeItem('zenve_token');
        sessionStorage.removeItem('zenve_token');
      } catch (_) { }
      window.location.href = '/login.html';
    });

    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountLogoutButton);
  } else {
    mountLogoutButton();
  }
})();
