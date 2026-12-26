/* =====================================================================
   Zenve ZIE — Vendors & Procurement Domain Control Center & Subdomain Dashboards
   Live data wired directly to zenve_main_db (vendor_mirror_* tables)
   via /api/v1/vendors-analytics/*
   ===================================================================== */

(function () {
  'use strict';

  var API_BASE = '/api/v1/vendors-analytics';

  function esc(s) {
    if (s == null) return '';
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmtINR(v) {
    var n = Number(v || 0);
    return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  /* ── 10 Subdomains Configuration ─────────────────────────────────── */
  var TABS = [
    { id: 'dashboard', label: 'Vendor Dashboard', icon: '🤝', hash: '#vendor-dashboard', endpoint: '/dashboard', title: 'Vendors & Procurement Command Center', sub: 'Live KPIs from zenve_main_db (vendor_mirror_* tables)' },
    { id: 'all-vendors', label: 'All Vendors', icon: '🏭', hash: '#all-vendors', endpoint: '/all-vendors', title: 'Complete Vendor Directory & Supplier Registry', sub: 'Live records from vendor_mirror_vendors_* tables in zenve_main_db' },
    { id: 'vendor-perf', label: 'Vendor Performance', icon: '📊', hash: '#vendor-performance', endpoint: '/performance', title: 'Vendor Performance Scorecards & SLA Analytics', sub: 'Live metrics from vendor_mirror_* tables in zenve_main_db' },
    { id: 'vendor-pay', label: 'Vendor Payments', icon: '💳', hash: '#vendor-payments', endpoint: '/payments', title: 'Vendor Accounts Payable & Settlements', sub: 'Live settlements, online vendor credits & designer wallet from zenve_main_db' },
    { id: 'purchase-orders', label: 'Purchase Orders', icon: '📑', hash: '#purchase-orders', endpoint: '/purchase-orders', title: 'Purchase Order Management & Tracking', sub: 'Live records from vendor_mirror_orders_order in zenve_main_db' },
    { id: 'procurement', label: 'Procurement', icon: '🔄', hash: '#procurement', endpoint: '/procurement', title: 'Procurement Workflow & Overview', sub: 'Live table counts from vendor_mirror_* tables in zenve_main_db' },
    { id: 'purchase-history', label: 'Purchase History', icon: '📜', hash: '#purchase-history', endpoint: '/purchase-history', title: 'Purchase History & Order Archive', sub: 'Live records from vendor_mirror_orders_order & orderitem' },
    { id: 'supplier-pricing', label: 'Supplier Pricing', icon: '🏷️', hash: '#supplier-pricing', endpoint: '/supplier-pricing', title: 'Supplier Pricing & Product Catalog', sub: 'Live pricing from vendor_mirror_product & product_size_stock' },
    { id: 'supplier-perf', label: 'Supplier Performance', icon: '🎯', hash: '#supplier-performance', endpoint: '/supplier-performance', title: 'Supplier Quality & Ratings', sub: 'Live supplier metrics and reviews from zenve_main_db' },
    { id: 'savings', label: 'Procurement Savings', icon: '💰', hash: '#procurement-savings', endpoint: '/procurement-savings', title: 'Procurement Credits & Value Realization', sub: 'Live credits and designer wallet statements from zenve_main_db' }
  ];

  var S = {
    open: false,
    tab: 'dashboard',
    cache: {},
    loading: {},
    errors: {}
  };

  var root = null;

  /* ── Routing Resolution ──────────────────────────────────────────── */
  function tabFromHash(hash) {
    if (!hash) return null;
    var h = (hash.startsWith('#') ? hash.slice(1) : hash).toLowerCase();
    if (h.indexOf('report') >= 0 || h.indexOf('alert') >= 0 || h.indexOf('clinic') >= 0 || h.indexOf('pharmacy') >= 0 || h.indexOf('finance') >= 0 || h.indexOf('marketing') >= 0) {
      return null;
    }
    if (h === 'vendor-dashboard' || h === 'vendors-procurement' || h === 'vendor' || h === 'vendors' || h === 'procurement-dashboard') return 'dashboard';
    if (h === 'all-vendors' || h === 'vendors-list' || h === 'vendor-list') return 'all-vendors';
    if (h === 'vendor-performance' || h === 'vendor-sla') return 'vendor-perf';
    if (h === 'vendor-payments' || h === 'vendor-payment') return 'vendor-pay';
    if (h === 'purchase-orders' || h === 'purchase-order' || h === 'po') return 'purchase-orders';
    if (h === 'procurement' || h === 'requisitions') return 'procurement';
    if (h === 'purchase-history' || h === 'po-history') return 'purchase-history';
    if (h === 'supplier-pricing' || h === 'pricing') return 'supplier-pricing';
    if (h === 'supplier-performance' || h === 'supplier-perf') return 'supplier-perf';
    if (h === 'procurement-savings' || h === 'savings') return 'savings';
    return null;
  }

  function tabFromText(txt) {
    if (!txt) return null;
    var raw = txt.replace(/\s+/g, ' ').trim().toLowerCase();
    if (raw.indexOf('report') >= 0 || raw.indexOf('alert') >= 0 || raw.indexOf('finance') >= 0 || raw.indexOf('marketing') >= 0) return null;
    if (raw === 'vendor dashboard' || raw === 'vendors & procurement' || raw === 'vendors and procurement' || raw === 'vendor relations & procurement') return 'dashboard';
    if (raw === 'all vendors' || raw === 'vendor directory') return 'all-vendors';
    if (raw === 'vendor performance') return 'vendor-perf';
    if (raw === 'vendor payments') return 'vendor-pay';
    if (raw === 'purchase orders' || raw === 'purchase order') return 'purchase-orders';
    if (raw === 'procurement') return 'procurement';
    if (raw === 'purchase history') return 'purchase-history';
    if (raw === 'supplier pricing') return 'supplier-pricing';
    if (raw === 'supplier performance') return 'supplier-perf';
    if (raw === 'procurement savings') return 'savings';
    return null;
  }

  function getTabObj(id) {
    for (var i = 0; i < TABS.length; i++) if (TABS[i].id === id) return TABS[i];
    return TABS[0];
  }

  /* ── Data Fetching ───────────────────────────────────────────────── */
  function loadTab(tabId, force) {
    var t = getTabObj(tabId);
    if (!force && S.cache[tabId]) return;
    if (S.loading[tabId]) return;
    S.loading[tabId] = true;
    S.errors[tabId] = null;
    render();

    fetch(API_BASE + t.endpoint)
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (json) {
        S.cache[tabId] = json;
        S.loading[tabId] = false;
        render();
      })
      .catch(function (err) {
        S.errors[tabId] = err.message || String(err);
        S.loading[tabId] = false;
        render();
      });
  }

  /* ── UI Helpers ──────────────────────────────────────────────────── */
  function kpiHtml(label, val, subtext, icon) {
    return (
      '<div class="zvp-kpi">' +
      '<div class="zvp-kpi-top"><span class="zvp-kpi-label">' + esc(label) + '</span><span class="zvp-kpi-icon">' + esc(icon || '🤝') + '</span></div>' +
      '<div class="zvp-kpi-val">' + esc(val) + '</div>' +
      '<div class="zvp-kpi-bottom"><span class="zvp-subtext">' + esc(subtext || '') + '</span></div>' +
      '</div>'
    );
  }

  function tableHtml(title, rows, emptyText) {
    var html = '<div class="zvp-card" style="margin-top:16px"><h3 style="margin:0 0 12px;font-size:15px;font-weight:700">' + esc(title) + '</h3>';
    if (!rows || !rows.length) {
      return html + '<div style="padding:20px;text-align:center;color:#94a3b8;font-size:13px">' + esc(emptyText || 'No records found in zenve_main_db') + '</div></div>';
    }
    var cols = Object.keys(rows[0]).slice(0, 10);
    html += '<div class="zvp-table-wrap" style="overflow-x:auto"><table class="zvp-table" style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr>';
    cols.forEach(function (c) {
      html += '<th style="padding:8px 10px;text-align:left;border-bottom:1px solid rgba(255,255,255,0.1);white-space:nowrap">' + esc(c) + '</th>';
    });
    html += '</tr></thead><tbody>';
    rows.slice(0, 100).forEach(function (r) {
      html += '<tr>';
      cols.forEach(function (c) {
        var v = r[c];
        html += '<td style="padding:8px 10px;border-bottom:1px solid rgba(255,255,255,0.05);max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + (v === null || v === undefined || v === '' ? '—' : esc(v)) + '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table></div></div>';
    return html;
  }

  function renderBody(tabId, d) {
    if (S.loading[tabId]) {
      return '<div style="padding:40px;text-align:center;color:#94a3b8">Loading live data from zenve_main_db...</div>';
    }
    if (S.errors[tabId]) {
      return '<div style="padding:16px;border-radius:8px;background:rgba(248,113,113,0.15);color:#f87171">Error loading from zenve_main_db: ' + esc(S.errors[tabId]) + '</div>';
    }
    if (!d) return '';

    if (tabId === 'dashboard') {
      var k = d.kpis || {};
      return (
        '<div class="zvp-kpi-grid">' +
        kpiHtml('Total Vendors', k.total_vendors ?? 0, 'vendor_mirror_vendors_vendor', '🏭') +
        kpiHtml('KYC Requests', k.kyc_requests ?? 0, 'vendor_mirror_vendors_vendorkycrequest', '📋') +
        kpiHtml('Products', k.vendor_products_count ?? 0, 'vendor_mirror_product', '📦') +
        kpiHtml('Size Stock Records', k.size_stock_records ?? 0, 'vendor_mirror_product_size_stock', '📊') +
        kpiHtml('Orders', k.total_orders ?? 0, 'vendor_mirror_orders_order', '📑') +
        kpiHtml('Order Items', k.total_order_items ?? 0, 'vendor_mirror_orders_orderitem', '🛒') +
        kpiHtml('Total Settlements', fmtINR(k.total_settlements), (k.settlements_count ?? 0) + ' records', '💸') +
        kpiHtml('Vendor Credits', fmtINR(k.total_vendor_credits), 'vendor_mirror_online_vendor_credit', '💰') +
        kpiHtml('Designer Wallet', fmtINR(k.designer_wallet_balance), 'vendor_mirror_designer_credit_wallet', '👛') +
        kpiHtml('Returns', k.returns_count ?? 0, 'vendor_mirror_orders_return_request', '↩️') +
        kpiHtml('Reviews', k.reviews_count ?? 0, 'vendor_mirror_reviews_review', '⭐') +
        '</div>'
      );
    }

    if (tabId === 'all-vendors') {
      return (
        '<div class="zvp-kpi-grid">' +
        kpiHtml('Vendors', (d.vendors || []).length, 'vendor_mirror_vendors_vendor', '🏭') +
        kpiHtml('KYC Requests', (d.kyc_requests || []).length, 'vendor_mirror_vendors_vendorkycrequest', '📋') +
        kpiHtml('Account Details', (d.account_details || []).length, 'vendor_mirror_vendors_vendoraccountdetails', '🏦') +
        kpiHtml('Verifications', (d.verifications || []).length, 'vendor_mirror_vendors_vendorverification', '🛡️') +
        '</div>' +
        tableHtml('🏭 Vendors (vendor_mirror_vendors_vendor)', d.vendors, 'No vendors found') +
        tableHtml('📋 KYC Requests (vendor_mirror_vendors_vendorkycrequest)', d.kyc_requests, 'No KYC requests found')
      );
    }

    if (tabId === 'vendor-perf') {
      var s = d.summary || {};
      return (
        '<div class="zvp-kpi-grid">' +
        kpiHtml('Total Vendors', s.total_vendors ?? 0, 'vendor_mirror_vendors_vendor', '🏭') +
        kpiHtml('Total Products', s.total_products ?? 0, 'vendor_mirror_product', '📦') +
        kpiHtml('Stock Units', s.total_stock_units ?? 0, 'vendor_mirror_product_size_stock', '📊') +
        kpiHtml('Orders', s.total_orders ?? 0, 'vendor_mirror_orders_order', '📑') +
        kpiHtml('Return Rate', (s.return_rate_pct ?? 0) + '%', (s.total_returns ?? 0) + ' returns', '↩️') +
        kpiHtml('Avg. Rating', s.avg_rating ?? 0, 'vendor_mirror_reviews_review', '⭐') +
        '</div>' +
        tableHtml('📊 Vendor Performance Scoreboard', d.vendors, 'No vendor performance records found')
      );
    }

    if (tabId === 'vendor-pay') {
      return (
        '<div class="zvp-kpi-grid">' +
        kpiHtml('Settlements', d.count ?? 0, 'vendor_mirror_orders_settlement', '💳') +
        kpiHtml('Total Settlements', fmtINR(d.total_amount), 'Sum of settlement amount', '✅') +
        kpiHtml('Vendor Credits', fmtINR(d.total_vendor_credits), 'vendor_mirror_online_vendor_credit', '💰') +
        kpiHtml('Designer Wallet', fmtINR(d.designer_wallet_balance), 'vendor_mirror_designer_credit_wallet', '👛') +
        '</div>' +
        tableHtml('💳 Order Settlements (vendor_mirror_orders_settlement)', d.payments, 'No settlements found') +
        tableHtml('💰 Online Vendor Credits (vendor_mirror_online_vendor_credit)', d.vendor_credits, 'No vendor credits found')
      );
    }

    if (tabId === 'purchase-orders') {
      return (
        '<div class="zvp-kpi-grid">' +
        kpiHtml('Total Orders', d.count ?? 0, 'vendor_mirror_orders_order', '📑') +
        kpiHtml('Order Items', d.items_count ?? 0, 'vendor_mirror_orders_orderitem', '📦') +
        kpiHtml('Total Order Value', fmtINR(d.total_order_value), 'Sum of order amounts', '💰') +
        '</div>' +
        tableHtml('📑 Purchase Orders (vendor_mirror_orders_order)', d.purchase_orders, 'No orders found')
      );
    }

    if (tabId === 'procurement') {
      return (
        '<div class="zvp-kpi-grid">' +
        kpiHtml('Vendors', d.vendors_count ?? 0, 'vendor_mirror_vendors_vendor', '🏭') +
        kpiHtml('Products', d.products_count ?? 0, 'vendor_mirror_product', '📦') +
        kpiHtml('Size Stock Records', d.size_stock_records ?? 0, 'vendor_mirror_product_size_stock', '📊') +
        kpiHtml('Orders', d.orders_count ?? 0, 'vendor_mirror_orders_order', '📑') +
        kpiHtml('Order Items', d.order_items_count ?? 0, 'vendor_mirror_orders_orderitem', '🛒') +
        kpiHtml('Returns', d.returns_count ?? 0, 'vendor_mirror_orders_return_request', '↩️') +
        kpiHtml('Media Assets', d.media_assets_count ?? 0, 'vendor_mirror_products_mediaasset', '🖼️') +
        '</div>'
      );
    }

    if (tabId === 'purchase-history') {
      return (
        '<div class="zvp-kpi-grid">' +
        kpiHtml('Total Orders', d.count ?? 0, 'vendor_mirror_orders_order', '📦') +
        kpiHtml('Order Items', d.items_count ?? 0, 'vendor_mirror_orders_orderitem', '🛒') +
        kpiHtml('Total Value', fmtINR(d.total_value), 'Sum of order amounts', '💰') +
        '</div>' +
        tableHtml('📑 Order History (vendor_mirror_orders_order)', d.history, 'No orders found') +
        tableHtml('🛒 Order Items (vendor_mirror_orders_orderitem)', d.order_items, 'No order items found')
      );
    }

    if (tabId === 'supplier-pricing') {
      return (
        '<div class="zvp-kpi-grid">' +
        kpiHtml('Total Products', d.count ?? 0, 'vendor_mirror_product', '📋') +
        kpiHtml('Stock Units', d.total_stock_units ?? 0, 'vendor_mirror_product_size_stock', '📦') +
        kpiHtml('Avg. Price', fmtINR(d.avg_price), 'Average product price', '🏷️') +
        kpiHtml('Max Price', fmtINR(d.max_price), 'Highest product price', '💵') +
        '</div>' +
        tableHtml('🏷️ Vendor Products (vendor_mirror_product)', d.items, 'No products found')
      );
    }

    if (tabId === 'supplier-perf') {
      var sp = d.summary || {};
      return (
        '<div class="zvp-kpi-grid">' +
        kpiHtml('Total Vendors', sp.total_vendors ?? 0, 'vendor_mirror_vendors_vendor', '🏭') +
        kpiHtml('KYC Requests', sp.kyc_requests ?? 0, 'vendor_mirror_vendors_vendorkycrequest', '📋') +
        kpiHtml('Orders', sp.total_orders ?? 0, 'vendor_mirror_orders_order', '📑') +
        kpiHtml('Return Rate', (sp.return_rate_pct ?? 0) + '%', (sp.total_returns ?? 0) + ' returns', '↩️') +
        kpiHtml('Avg. Rating', sp.avg_rating ?? 0, (sp.total_reviews ?? 0) + ' reviews', '⭐') +
        '</div>' +
        tableHtml('📊 Suppliers (vendor_mirror_vendors_vendor)', d.suppliers, 'No suppliers found') +
        tableHtml('⭐ Reviews (vendor_mirror_reviews_review)', d.reviews, 'No reviews found')
      );
    }

    if (tabId === 'savings') {
      return (
        '<div class="zvp-kpi-grid">' +
        kpiHtml('Total Credits & Wallet', fmtINR(d.total_savings), 'Vendor credits + designer wallet', '💰') +
        kpiHtml('Vendor Credits', fmtINR(d.total_vendor_credits), 'vendor_mirror_online_vendor_credit', '🏷️') +
        kpiHtml('Designer Wallet', fmtINR(d.designer_wallet_balance), 'vendor_mirror_designer_credit_wallet', '👛') +
        kpiHtml('Credit Statements', d.credit_statements_count ?? 0, 'vendor_mirror_designer_credit_statement', '📄') +
        '</div>' +
        tableHtml('💰 Online Vendor Credits', d.vendor_credits, 'No credits found') +
        tableHtml('📄 Designer Credit Statements (Latest 50)', d.statements, 'No statements found')
      );
    }

    return '';
  }

  function ensureRoot() {
    if (root && document.body.contains(root)) return root;
    root = document.createElement('div');
    root.id = 'zvp-root';
    document.body.appendChild(root);
    return root;
  }

  function setLocked(on) {
    document.documentElement.classList.toggle('zvp-locked', !!on);
    document.body.classList.toggle('zvp-locked', !!on);
  }

  function render() {
    var el = ensureRoot();
    if (!S.open) {
      el.classList.remove('zvp-open');
      setLocked(false);
      return;
    }
    el.classList.add('zvp-open');
    setLocked(true);
    var t = getTabObj(S.tab);

    el.innerHTML = (
      '<header class="zvp-head">' +
      '<div class="zvp-head-left">' +
      '<div class="zvp-title-row">' +
      '<h1 class="zvp-title">' + esc(t.icon) + ' ' + esc(t.title) + '</h1>' +
      '<span class="zvp-live-badge"><span class="zvp-pulse-dot"></span>zenve_main_db</span>' +
      '</div>' +
      '<p class="zvp-sub">' + esc(t.sub) + '</p>' +
      '</div>' +
      '<div class="zvp-head-actions">' +
      '<button class="zvp-btn primary" id="zvp-refresh">↻ Refresh</button>' +
      '<button class="zvp-btn" id="zvp-close">✕ Close</button>' +
      '</div>' +
      '</header>' +
      '<main class="zvp-body">' + renderBody(S.tab, S.cache[S.tab]) + '</main>'
    );

    var closeBtn = el.querySelector('#zvp-close');
    if (closeBtn) closeBtn.onclick = function () { S.open = false; render(); };
    var refBtn = el.querySelector('#zvp-refresh');
    if (refBtn) refBtn.onclick = function () { loadTab(S.tab, true); };
  }

  function openTab(tabId) {
    S.open = true;
    S.tab = tabId || 'dashboard';
    loadTab(S.tab, false);
    render();
  }

  window.addEventListener('hashchange', function () {
    var t = tabFromHash(location.hash);
    if (t) openTab(t);
    else if (S.open) { S.open = false; render(); }
  });

  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target) return;
    if (root && root.contains(target)) return;
    var link = target.closest && target.closest('a,button,[role="menuitem"],li,div');
    if (!link) return;
    var href = link.getAttribute && link.getAttribute('href');
    var t = href ? tabFromHash(href) : null;
    if (!t && link.textContent && link.textContent.length < 40) {
      t = tabFromText(link.textContent);
    }
    if (t) {
      e.preventDefault();
      openTab(t);
    }
  }, true);

  window.ZenveVendorsDashboard = {
    open: function (tab) { openTab(tab || 'dashboard'); },
    close: function () { S.open = false; render(); },
    setTab: function (tab) { openTab(tab || 'dashboard'); },
    isOpen: function () { return !!S.open; },
    getTab: function () { return S.tab; }
  };

  var initTab = tabFromHash(location.hash);
  if (initTab) openTab(initTab);
})();
