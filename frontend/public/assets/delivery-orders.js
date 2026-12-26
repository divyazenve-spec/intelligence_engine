/* =====================================================================
   Zenve ZIE — Delivery Orders Subcategory
   Sidebar: Logistics & Delivery > Delivery Orders
   ===================================================================== */
(function () {
  'use strict';
  function launch() {
    if (window.ZenveLogisticsDashboard && window.ZenveLogisticsDashboard.open) {
      window.ZenveLogisticsDashboard.open('delivery-orders');
    }
  }

  if (window.location.hash === '#delivery-orders') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { setTimeout(launch, 250); });
    } else {
      setTimeout(launch, 250);
    }
  }
})();
