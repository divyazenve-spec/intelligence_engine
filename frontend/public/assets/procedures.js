/* =====================================================================
   Zenve ZIE — Procedures Subcategory
   Sidebar: Veterinary Services > Procedures
   ===================================================================== */
(function () {
  'use strict';
  function launch() {
    if (window.ZenveVeterinaryDashboard && window.ZenveVeterinaryDashboard.open) {
      window.ZenveVeterinaryDashboard.open('procedures');
    }
  }

  if (window.location.hash === '#procedures') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { setTimeout(launch, 250); });
    } else {
      setTimeout(launch, 250);
    }
  }
})();
