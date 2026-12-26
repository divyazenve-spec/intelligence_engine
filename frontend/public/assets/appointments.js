/* =====================================================================
   Zenve ZIE — Appointments Subcategory
   Sidebar: Veterinary Services > Appointments
   ===================================================================== */
(function () {
  'use strict';
  function launch() {
    if (window.ZenveVeterinaryDashboard && window.ZenveVeterinaryDashboard.open) {
      window.ZenveVeterinaryDashboard.open('appointments');
    }
  }

  if (window.location.hash === '#appointments') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { setTimeout(launch, 250); });
    } else {
      setTimeout(launch, 250);
    }
  }
})();
