/* =====================================================================
   Zenve ZIE — Advertising Subcategory
   Sidebar: Marketing > Advertising
   ===================================================================== */
(function () {
  'use strict';
  function launch() {
    if (window.ZenveMarketingDashboard && window.ZenveMarketingDashboard.open) {
      window.ZenveMarketingDashboard.open('advertising');
    }
  }

  if (window.location.hash === '#advertising') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { setTimeout(launch, 250); });
    } else {
      setTimeout(launch, 250);
    }
  }
})();
