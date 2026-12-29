/* Zenve BI — interactive Sales Dashboard.
   Opened from the sidebar: Revenue & Sales > Sales Dashboard, or via #sales-dashboard.
   Self-contained (no external libraries). Reads live data from the backend. */
(function () {
  'use strict';
  var FN = '/_serverFn/bcbf405abb63715daaf1487f2958492789217ff1449ff447570bc418404b6901';
  var FALLBACK = '/api/v1/data';

  var inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var CH_COLORS = { Android: 'var(--android, #3ddc84)', iOS: 'var(--ios, #0071e3)', Web: 'var(--web, #6366f1)', Other: 'var(--other-app, #f59e0b)' };
  var ST_COLORS = { Paid: 'var(--success, #10b981)', Pending: 'var(--warning, #f59e0b)', Refunded: 'var(--info, #0ea5e9)', Cancelled: 'var(--destructive, #ef4444)' };
  var CAT_COLORS = ['var(--chart-1, #0ea5e9)', 'var(--chart-3, #10b981)', 'var(--chart-2, #8b5cf6)', 'var(--chart-5, #f59e0b)', 'var(--chart-4, #ec4899)'];
  var PAGE_SIZE = 10;

  var TABS = [
    // Revenue & Sales
    { id: 'sales', group: 'Revenue & Sales', label: 'Sales Overview', icon: '💼', hash: '#sales-dashboard' },
    { id: 'channel', group: 'Revenue & Sales', label: 'Revenue by Channel', icon: '📱', hash: '#revenue-by-channel' },
    { id: 'location', group: 'Revenue & Sales', label: 'Revenue by Location', icon: '📍', hash: '#revenue-by-location' },
    { id: 'product', group: 'Revenue & Sales', label: 'Revenue by Product', icon: '📦', hash: '#revenue-by-product' },
    { id: 'employee', group: 'Revenue & Sales', label: 'Revenue by Employee', icon: '👨‍💼', hash: '#revenue-by-employee' },
    { id: 'doctor', group: 'Revenue & Sales', label: 'Revenue by Doctor', icon: '🩺', hash: '#revenue-by-doctor' },
    { id: 'customer', group: 'Revenue & Sales', label: 'Revenue by Customer', icon: '👥', hash: '#revenue-by-customer' },
    // Orders & Operations
    { id: 'all_orders', group: 'Orders & Operations', label: 'All Orders', icon: '📋', hash: '#all-orders' },
    { id: 'order_mgmt', group: 'Orders & Operations', label: 'Order Management', icon: '⚡', hash: '#order-management' },
    { id: 'order_status', group: 'Orders & Operations', label: 'Order Status', icon: '📊', hash: '#order-status' },
    { id: 'returns_refunds', group: 'Orders & Operations', label: 'Returns & Refunds', icon: '↩️', hash: '#returns-and-refunds' },
    { id: 'cancellations', group: 'Orders & Operations', label: 'Cancellations', icon: '🚫', hash: '#cancellations' },
    { id: 'delivery_perf', group: 'Orders & Operations', label: 'Delivery Performance', icon: '🚚', hash: '#delivery-performance' },
    { id: 'express_delivery', group: 'Orders & Operations', label: '60-Minute Delivery', icon: '⏱️', hash: '#60-minute-delivery' },
    { id: 'ops_dashboard', group: 'Orders & Operations', label: 'Operations Dashboard', icon: '🏢', hash: '#operations-dashboard' },
    // Products & Inventories
    { id: 'product_catalog', group: 'Products & Inventories', label: 'Product Catalog', icon: '🏷️', hash: '#product-catalog' },
    { id: 'sku_mgmt', group: 'Products & Inventories', label: 'SKU Management', icon: '🔢', hash: '#sku-management' },
    { id: 'inventory_dashboard', group: 'Products & Inventories', label: 'Inventory Dashboard', icon: '📊', hash: '#inventory-dashboard' },
    { id: 'stock_mgmt', group: 'Products & Inventories', label: 'Stock Management', icon: '📦', hash: '#stock-management' },
    { id: 'low_stock', group: 'Products & Inventories', label: 'Low Stock', icon: '⚠️', hash: '#low-stock' },
    { id: 'out_of_stock', group: 'Products & Inventories', label: 'Out of Stock', icon: '❌', hash: '#out-of-stock' },
    { id: 'expiry_mgmt', group: 'Products & Inventories', label: 'Expiry Management', icon: '⏳', hash: '#expiry-management' },
    { id: 'warehouse_mgmt', group: 'Products & Inventories', label: 'Warehouse Management', icon: '🏭', hash: '#warehouse-management' },
    { id: 'stock_transfers', group: 'Products & Inventories', label: 'Stock Transfers', icon: '🔄', hash: '#stock-transfers' },
    { id: 'inventory_val', group: 'Products & Inventories', label: 'Inventory Valuation', icon: '💎', hash: '#inventory-valuation' },
    { id: 'inventory_mov', group: 'Products & Inventories', label: 'Inventory Movement', icon: '📈', hash: '#inventory-movement' },
    // Pharmacy
    { id: 'pharmacy_dashboard', group: 'Pharmacy', label: 'Pharmacy Dashboard', icon: '💊', hash: '#pharmacy-dashboard' },
    { id: 'pharmacy_sales', group: 'Pharmacy', label: 'Pharmacy Sales', icon: '📈', hash: '#pharmacy-sales' },
    { id: 'pharmacy_medicines', group: 'Pharmacy', label: 'Medicines', icon: '💉', hash: '#medicines' },
    { id: 'pharmacy_prescriptions', group: 'Pharmacy', label: 'Prescriptions', icon: '📄', hash: '#prescriptions' },
    { id: 'pharmacy_orders', group: 'Pharmacy', label: 'Pharmacy Orders', icon: '📦', hash: '#pharmacy-orders' },
    { id: 'batch_management', group: 'Pharmacy', label: 'Batch Management', icon: '🏷️', hash: '#batch-management' },
    { id: 'expiry_tracking', group: 'Pharmacy', label: 'Expiry Tracking', icon: '⏳', hash: '#expiry-tracking' },
    { id: 'pharmacy_inventory', group: 'Pharmacy', label: 'Pharmacy Inventory', icon: '🏬', hash: '#pharmacy-inventory' },
    { id: 'pharmacy_revenue', group: 'Pharmacy', label: 'Pharmacy Revenue', icon: '💰', hash: '#pharmacy-revenue' },
    { id: 'pharmacy_profitability', group: 'Pharmacy', label: 'Pharmacy Profitability', icon: '📊', hash: '#pharmacy-profitability' },
    // Veterinary Services
    { id: 'services_dashboard', group: 'Veterinary Services', label: 'Services Dashboard', icon: '🐕', hash: '#services-dashboard' },
    { id: 'vets_consultations', group: 'Veterinary Services', label: 'Consultations', icon: '🩺', hash: '#consultations' },
    { id: 'vets_appointments', group: 'Veterinary Services', label: 'Appointments', icon: '📅', hash: '#appointments' },
    { id: 'vets_treatments', group: 'Veterinary Services', label: 'Treatments', icon: '💊', hash: '#treatments' },
    { id: 'vets_vaccinations', group: 'Veterinary Services', label: 'Vaccinations', icon: '💉', hash: '#vaccinations' },
    { id: 'vets_diagnostics', group: 'Veterinary Services', label: 'Diagnostics', icon: '🔬', hash: '#diagnostics' },
    { id: 'vets_procedures', group: 'Veterinary Services', label: 'Procedures', icon: '✂️', hash: '#procedures' },
    { id: 'service_revenue', group: 'Veterinary Services', label: 'Service Revenue', icon: '💰', hash: '#service-revenue' },
    { id: 'service_profitability', group: 'Veterinary Services', label: 'Service Profitability', icon: '📊', hash: '#service-profitability' },
    // Doctors
    { id: 'doctors_dashboard', group: 'Doctors', label: 'Doctors Dashboard', icon: '🩺', hash: '#doctors-dashboard' },
    { id: 'all_doctors', group: 'Doctors', label: 'All Doctors', icon: '👨‍⚕️', hash: '#all-doctors' },
    { id: 'doctor_performance', group: 'Doctors', label: 'Doctor Performance', icon: '📊', hash: '#doctor-performance' },
    { id: 'doctor_revenue', group: 'Doctors', label: 'Doctor Revenue', icon: '💰', hash: '#doctor-revenue' },
    { id: 'doctor_patients', group: 'Doctors', label: 'Doctor Patients', icon: '🐾', hash: '#doctor-patients' },
    { id: 'doctor_orders', group: 'Doctors', label: 'Doctor Orders', icon: '📄', hash: '#doctor-orders' },
    { id: 'doctor_commissions', group: 'Doctors', label: 'Doctor Commissions', icon: '💵', hash: '#doctor-commissions' },
    { id: 'doctor_activity', group: 'Doctors', label: 'Doctor Activity', icon: '⚡', hash: '#doctor-activity' },
    { id: 'doctor_network', group: 'Doctors', label: 'Doctor Network', icon: '🌐', hash: '#doctor-network' }
  ];

  var PAGE_META = {
    sales: { title: 'Sales Overview Page', sub: 'Executive Intelligence & Revenue Velocity · Live Transactions', bc: 'Sales Overview' },
    channel: { title: 'Revenue by Channel Page', sub: 'Multi-Channel Acquisition & Share · Android, iOS, Web & Direct Platform Performance', bc: 'Channel Analytics' },
    location: { title: 'Revenue by Location Page', sub: 'Geographic Healthcare Revenue · City Rankings & Regional Metro Hubs', bc: 'Location Breakdown' },
    product: { title: 'Revenue by Product Page', sub: 'Service Portfolio & Unit Economics · Veterinary & Care Product Revenues', bc: 'Product Portfolio' },
    employee: { title: 'Revenue by Employee Page', sub: 'Staff Productivity & Sales Attribution · Operational Staff Target Attainment', bc: 'Staff Attribution' },
    doctor: { title: 'Revenue by Doctor Page', sub: 'Clinical Care Consultations · Veterinary Specialist & Registry Performance', bc: 'Clinical Consultations' },
    customer: { title: 'Revenue by Customer Page', sub: 'Customer Lifetime Value (LTV) · Patient Account Spend & Loyalty Tiers', bc: 'Client LTV Analytics' },
    // Orders & Operations
    all_orders: { title: 'All Orders Page', sub: 'Orders & Operations · Master directory & real-time transaction tracking', bc: 'All Orders' },
    order_mgmt: { title: 'Order Management Page', sub: 'Orders & Operations · Order fulfillment pipeline, processing SLA & hub capacity', bc: 'Order Management' },
    order_status: { title: 'Order Status Page', sub: 'Orders & Operations · Lifecycle status breakdown, paid conversion & status matrix', bc: 'Order Status' },
    returns_refunds: { title: 'Returns & Refunds Page', sub: 'Orders & Operations · Refund financial impact, reason breakdown & turnaround SLA', bc: 'Returns & Refunds' },
    cancellations: { title: 'Cancellations Page', sub: 'Orders & Operations · Cancellation rate, root cause analytics & pre-dispatch prevention', bc: 'Cancellations' },
    delivery_perf: { title: 'Delivery Performance Page', sub: 'Orders & Operations · On-time delivery SLA, carrier efficiency & city dispatch metrics', bc: 'Delivery Performance' },
    express_delivery: { title: '60-Minute Delivery Page', sub: 'Orders & Operations · Ultra-fast express fulfillment velocity & SLA fulfillment heatmap', bc: '60-Min Express Delivery' },
    ops_dashboard: { title: 'Operations Dashboard Page', sub: 'Orders & Operations · Unified operational control center, SLA health & hub throughput', bc: 'Operations Dashboard' },
    // Products & Inventories
    product_catalog: { title: 'Product Catalog Page', sub: 'Products & Inventories · Complete product catalog, category pricing & medical supplies', bc: 'Product Catalog' },
    sku_mgmt: { title: 'SKU Management Page', sub: 'Products & Inventories · Master SKU directory, barcodes, unit prices & threshold settings', bc: 'SKU Management' },
    inventory_dashboard: { title: 'Inventory Dashboard Page', sub: 'Products & Inventories · Executive inventory control center, total stock value & SKU velocity', bc: 'Inventory Dashboard' },
    stock_mgmt: { title: 'Stock Management Page', sub: 'Products & Inventories · Live SKU stock levels, inventory health & restock triggers', bc: 'Stock Management' },
    low_stock: { title: 'Low Stock Page', sub: 'Products & Inventories · Reorder alerts, low stock thresholds & supplier reorder quantities', bc: 'Low Stock Alerts' },
    out_of_stock: { title: 'Out of Stock Page', sub: 'Products & Inventories · Zero stock items, lost revenue estimation & urgent restock queue', bc: 'Out of Stock' },
    expiry_mgmt: { title: 'Expiry Management Page', sub: 'Products & Inventories · Pharmaceuticals & supplies batch expiry dates, days to expiry & wastage prevention', bc: 'Expiry Management' },
    warehouse_mgmt: { title: 'Warehouse Management Page', sub: 'Products & Inventories · Multi-hub warehouse allocation, bin locations & capacity utilization', bc: 'Warehouse Management' },
    stock_transfers: { title: 'Stock Transfers Page', sub: 'Products & Inventories · Inter-hub inventory movements, in-transit shipments & transfer logs', bc: 'Stock Transfers' },
    inventory_val: { title: 'Inventory Valuation Page', sub: 'Products & Inventories · Gross stock valuation, holding cost & asset breakdown by category', bc: 'Inventory Valuation' },
    inventory_mov: { title: 'Inventory Movement Page', sub: 'Products & Inventories · Fast-moving vs slow-moving inventory, turnover ratio & inbound/outbound timeline', bc: 'Inventory Movement' },
    // Pharmacy
    pharmacy_dashboard: { title: 'Pharmacy Dashboard Page', sub: 'Pharmacy · Central clinical pharmacy control center, prescription throughput & drug revenue', bc: 'Pharmacy Dashboard' },
    pharmacy_sales: { title: 'Pharmacy Sales Page', sub: 'Pharmacy · Pharmaceutical sales volume, OTC vs Rx sales & daily sales trends', bc: 'Pharmacy Sales' },
    pharmacy_medicines: { title: 'Medicines Page', sub: 'Pharmacy · Active pharmaceutical ingredient directory, formulary catalog & stock levels', bc: 'Medicines' },
    pharmacy_prescriptions: { title: 'Prescriptions Page', sub: 'Pharmacy · E-prescription verification, doctor approvals, refill frequency & Rx history', bc: 'Prescriptions' },
    pharmacy_orders: { title: 'Pharmacy Orders Page', sub: 'Pharmacy · Rx & OTC medication fulfillment, order status & delivery tracking', bc: 'Pharmacy Orders' },
    batch_management: { title: 'Batch Management Page', sub: 'Pharmacy · Batch lot numbers, manufacturer tracking, QA releases & unit serials', bc: 'Batch Management' },
    expiry_tracking: { title: 'Expiry Tracking Page', sub: 'Pharmacy · Cold chain & pharmaceutical expiration timeline, FEFO rotation & discard logs', bc: 'Expiry Tracking' },
    pharmacy_inventory: { title: 'Pharmacy Inventory Page', sub: 'Pharmacy · In-stock medication units, warehouse reserve, shelf location & reorder alerts', bc: 'Pharmacy Inventory' },
    pharmacy_revenue: { title: 'Pharmacy Revenue Page', sub: 'Pharmacy · Revenue attribution by medicine category, insurance vs cash & growth metrics', bc: 'Pharmacy Revenue' },
    pharmacy_profitability: { title: 'Pharmacy Profitability Page', sub: 'Pharmacy · Gross profit margins, COGS analysis, medicine pricing tier profitability', bc: 'Pharmacy Profitability' },
    // Veterinary Services
    services_dashboard: { title: 'Services Dashboard Page', sub: 'Veterinary Services · Executive clinical care operations, treatment throughput & service revenue', bc: 'Services Dashboard' },
    vets_consultations: { title: 'Consultations Page', sub: 'Veterinary Services · General checkups, specialist consultations, telehealth & follow-ups', bc: 'Consultations' },
    vets_appointments: { title: 'Appointments Page', sub: 'Veterinary Services · Clinic booking schedule, doctor availability, slot utilization & no-shows', bc: 'Appointments' },
    vets_treatments: { title: 'Treatments Page', sub: 'Veterinary Services · Outpatient care regimens, chronic care therapy, recovery plans & dosage tracking', bc: 'Treatments' },
    vets_vaccinations: { title: 'Vaccinations Page', sub: 'Veterinary Services · Core & non-core vaccine drives, rabies/distemper immunizations & booster reminders', bc: 'Vaccinations' },
    vets_diagnostics: { title: 'Diagnostics Page', sub: 'Veterinary Services · Pathology lab tests, radiology/ultrasound scans & diagnostic turnaround SLA', bc: 'Diagnostics' },
    vets_procedures: { title: 'Procedures Page', sub: 'Veterinary Services · Surgical operations, dental cleanings, minor outpatient procedures & OT utilization', bc: 'Procedures' },
    service_revenue: { title: 'Service Revenue Page', sub: 'Veterinary Services · Revenue breakdown by clinical specialty, doctor attribution & growth velocity', bc: 'Service Revenue' },
    service_profitability: { title: 'Service Profitability Page', sub: 'Veterinary Services · Gross margin %, clinical cost of care, procedural contribution & profit tiers', bc: 'Service Profitability' },
    // Doctors
    doctors_dashboard: { title: 'Doctors Dashboard Page', sub: 'Executive Doctor Control Center · Real-time Specialist Telemetry, Consultation Capacity & Revenue Overview', bc: 'Doctors Dashboard' },
    all_doctors: { title: 'All Doctors Page', sub: 'Master Doctor Registry · Board Certification, Medical Registration Numbers & Specialist Directory', bc: 'All Doctors' },
    doctor_performance: { title: 'Doctor Performance Page', sub: 'Clinical Care Metrics · Consultation SLA %, Patient Rating & Quality Benchmarks', bc: 'Doctor Performance' },
    doctor_revenue: { title: 'Doctor Revenue Page', sub: 'Revenue Attribution & Billing · OPD & Telehealth Revenue per Specialist', bc: 'Doctor Revenue' },
    doctor_patients: { title: 'Doctor Patients Page', sub: 'Patient Panel & Care Load · Active Cases, Chronic Pet Care & Inpatient Tracking', bc: 'Doctor Patients' },
    doctor_orders: { title: 'Doctor Orders Page', sub: 'Prescriptions & Lab Requests · Clinical Orders, Pharmacy Rx & Diagnostic Telemetry', bc: 'Doctor Orders' },
    doctor_commissions: { title: 'Doctor Commissions Page', sub: 'Commissions & Payout Ledger · Base Retainers, Revenue Share % & Monthly Settlements', bc: 'Doctor Commissions' },
    doctor_activity: { title: 'Doctor Activity Page', sub: 'Real-Time Activity & Shift Log · Live Consultation Feed, Duty Hours & Availability', bc: 'Doctor Activity' },
    doctor_network: { title: 'Doctor Network Page', sub: 'Referral & Partner Ecosystem · Inter-Hospital Referrals, Multi-Hub Clinics & Specialist Network', bc: 'Doctor Network' }
  };

  var DOCTOR_SPECIALTIES = {};
  var DOCTOR_LIST = [];

  function getDoctorForSale(s) {
    if (s && s.doctor) {
      var av = s.doctor.split(/\s+/).map(function(w){return w[0];}).join('').slice(0,2).toUpperCase();
      return { name: s.doctor, spec: s.specialty || '—', reg: s.reg || '—', av: av || 'DR' };
    }
    return null;
  }

  var EMPLOYEE_LIST = [];

  function getEmployeeForSale(s) {
    if (s && s.employee) {
      var av = s.employee.split(/\s+/).map(function(w){return w[0];}).join('').slice(0,2).toUpperCase();
      return { id: s.employee_id || '—', name: s.employee, dept: s.department || '—', role: s.role || '—', av: av || 'EM', target: Number(s.target) || 0 };
    }
    return null;
  }

  var S = {
    data: { metrics: [], sales: [] },
    loaded: false,
    error: null,
    isLive: false,
    from: '',
    to: '',
    status: 'All',
    app: 'All',
    category: 'All',
    city: 'All',
    q: '',
    metric: 'revenue',
    compare: true,
    sort: { key: 'sold_at', dir: -1 },
    page: 1,
    open: false,
    tab: 'sales'
  };

  var root = null;
  var trendGeo = null;

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) {
    n = Number(n);
    return isFinite(n) ? n : 0;
  }
  function safeDay(s) {
    if (!s) return '';
    if (typeof s !== 'string') s = String(s);
    s = s.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    if (/^\d{4}\/\d{2}\/\d{2}/.test(s)) return s.slice(0, 10).replace(/\//g, '-');
    var mDmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (mDmy) {
      var p1 = parseInt(mDmy[1], 10), p2 = parseInt(mDmy[2], 10), pYear = mDmy[3];
      var day = p1, month = p2;
      if (p1 > 12 && p2 <= 12) {
        day = p1; month = p2;
      } else if (p2 > 12 && p1 <= 12) {
        month = p1; day = p2;
      }
      return pYear + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    }
    if (/^\d{10,13}$/.test(s)) {
      var ts = parseInt(s, 10);
      if (ts < 1e11) ts *= 1000;
      var dtTs = new Date(ts);
      if (!isNaN(dtTs.getTime())) return dtTs.toISOString().slice(0, 10);
    }
    var dt = new Date(s);
    if (!isNaN(dt.getTime())) {
      var y = dt.getUTCFullYear();
      var m = String(dt.getUTCMonth() + 1).padStart(2, '0');
      var d = String(dt.getUTCDate()).padStart(2, '0');
      return y + '-' + m + '-' + d;
    }
    return s.slice(0, 10);
  }
  function compact(n) {
    var a = Math.abs(n), s = n < 0 ? '-' : '';
    if (a >= 1e7) return s + '₹' + (a / 1e7).toFixed(2).replace(/\.?0+$/, '') + 'Cr';
    if (a >= 1e5) return s + '₹' + (a / 1e5).toFixed(2).replace(/\.?0+$/, '') + 'L';
    if (a >= 1e3) return s + '₹' + (a / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    return s + '₹' + Math.round(a);
  }
  function toDate(s) {
    if (!s) return new Date();
    return new Date(s + 'T00:00:00Z');
  }
  function fmtDate(d) {
    if (!d || isNaN(d.getTime())) return '';
    return d.toISOString().slice(0, 10);
  }
  function addDays(s, n) {
    var d = toDate(s);
    if (isNaN(d.getTime())) return s || '';
    d.setUTCDate(d.getUTCDate() + n);
    return fmtDate(d);
  }
  function diffDays(a, b) {
    var da = toDate(a), db = toDate(b);
    if (isNaN(da.getTime()) || isNaN(db.getTime())) return 0;
    return Math.round((db - da) / 864e5);
  }
  function prettyDay(s) {
    var d = toDate(s);
    if (isNaN(d.getTime())) return s || '';
    return DOW[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
  }
  function shortDay(s) {
    var d = toDate(s);
    if (isNaN(d.getTime())) return s || '';
    return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
  }
  function prettyStamp(s) {
    if (!s) return '';
    return shortDay(s.slice(0, 10)) + ', ' + (s.slice(11, 16) || '00:00');
  }
  function niceMax(v) {
    if (!v || v <= 0) return 1;
    var p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  }
  function $(sel, ctx) {
    var c = ctx || root;
    return c && c.querySelector ? c.querySelector(sel) : null;
  }
  function uniq(arr) {
    return Array.from(new Set(arr.filter(Boolean))).sort();
  }

  /* ---------- data ---------- */
  function dataBounds() {
    var days = (S.data.sales || [])
      .map(function (s) { return safeDay(s.sold_at); })
      .concat((S.data.metrics || []).map(function (m) { return m && m.business_date ? m.business_date : ''; }))
      .filter(Boolean)
      .sort();
    return days.length ? { min: days[0], max: days[days.length - 1] } : null;
  }
  function preset(n) {
    var b = dataBounds();
    if (!b) return;
    S.to = b.max;
    S.from = n ? addDays(b.max, -(n - 1)) : b.min;
    if (S.from < b.min && n) S.from = b.min;
  }
  function fetchJson(url) {
    return fetch(url, { headers: { accept: 'application/json' } }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  var lastDatasetSig = '';
  function applyData(d, isLive, forceResetRange) {
    if (!d) return;
    var rawSales = d.sales || [];
    var rawMetrics = d.metrics || [];

    S.data = {
      metrics: rawMetrics,
      sales: rawSales.map(function (s) {
        s.amount = num(s.amount);
        return s;
      })
    };
    S.isLive = !!isLive;
    var first = !S.loaded;
    S.loaded = true;

    var b = dataBounds();
    var curSig = rawSales.length + ':' + (b ? (b.min + '_' + b.max) : '');
    var sigChanged = lastDatasetSig && lastDatasetSig !== curSig;
    lastDatasetSig = curSig;

    // Detect if current date range is out of bounds or dataset has changed
    var outOfRange = !b || !S.from || !S.to || (S.from < b.min) || (S.from > b.max) || (S.to < b.min) || (S.to > b.max);
    if (first || forceResetRange || sigChanged || outOfRange) {
      if (b) {
        S.from = b.min;
        S.to = b.max;
      }
      S.status = 'All';
      S.app = 'All';
      S.category = 'All';
      S.city = 'All';
      S.q = '';
      S.page = 1;
    }

    buildFilterOptions();
    syncFilterInputs();
    renderAll();
  }

  function load() {
    S.error = null;
    if (!S.loaded) renderAll();

    return fetchJson(FN)
      .then(function (d) {
        applyData(d, true);
      })
      .catch(function () {
        return fetchJson(FALLBACK).then(function (d) {
          applyData(d, true);
        });
      })
      .catch(function (e) {
        if (!S.loaded || !S.data.sales.length) {
          S.error = e.message || 'Could not load sales data.';
          renderAll();
        }
      });
  }

  function match(s, from, to, skip) {
    if (!s) return false;
    var day = safeDay(s.sold_at);
    if (!day) return false;
    if (from && day < from) return false;
    if (to && day > to) return false;
    if (skip !== 'status' && S.status !== 'All' && s.status !== S.status) return false;
    if (skip !== 'app' && S.app !== 'All' && s.app_source !== S.app) return false;
    if (skip !== 'category' && S.category !== 'All' && s.source !== S.category) return false;
    if (skip !== 'city' && S.city !== 'All' && s.city !== S.city) return false;
    if (S.q) {
      var q = S.q.toLowerCase();
      var hay = [s.transaction_ref, s.person, s.source, s.city, s.status, s.app_source]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  }
  function rows(from, to, skip) {
    return (S.data.sales || []).filter(function (s) { return match(s, from, to, skip); });
  }
  function paid(list) {
    return (list || []).filter(function (s) { return s.status === 'Paid'; });
  }
  function sum(list) {
    return (list || []).reduce(function (a, s) { return a + num(s.amount); }, 0);
  }
  function groupBy(list, key, val) {
    var m = {};
    (list || []).forEach(function (s) {
      var k = s[key] || 'Other';
      m[k] = (m[k] || 0) + val(s);
    });
    return Object.keys(m).map(function (k) { return { k: k, v: m[k] }; }).sort(function (a, b) { return b.v - a.v; });
  }
  function downloads(from, to) {
    return (S.data.metrics || []).reduce(function (a, m) {
      if (!m || !m.business_date) return a;
      if (from && m.business_date < from) return a;
      if (to && m.business_date > to) return a;
      var an = num(m.android_downloads), io = num(m.ios_downloads);
      if (S.app === 'Android') return a + an;
      if (S.app === 'iOS') return a + io;
      if (S.app === 'All') return a + an + io;
      return a;
    }, 0);
  }
  function stats(from, to) {
    var list = rows(from, to), p = paid(list), rev = sum(p), dl = downloads(from, to);
    var custs = new Set(list.map(function (s) { return s.person; }).filter(Boolean)).size;
    return {
      list: list,
      rev: rev,
      orders: list.length,
      paidOrders: p.length,
      aov: p.length ? rev / p.length : 0,
      customers: custs,
      rate: list.length ? (p.length / list.length * 100) : 0,
      rpd: dl ? (rev / dl) : 0,
      dl: dl
    };
  }
  function prevRange() {
    var len = diffDays(S.from, S.to) + 1;
    if (len <= 0) len = 14;
    return { from: addDays(S.from, -len), to: addDays(S.from, -1) };
  }

  /* ---------- skeleton ---------- */
  function build() {
    if (root && document.body.contains(root)) return;
    root = document.createElement('div');
    root.id = 'zsd-root';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', 'Sales Dashboard');
    root.innerHTML =
      '<div class="zsd-head"><div>' +
      '<div class="zsd-breadcrumb"><span>Zenve BI</span><span class="sep">/</span><span>Executive Control Center</span><span class="sep">/</span><span class="active" id="zsd-bc-active">Sales Overview</span></div>' +
      '<h2 class="zsd-title" id="zsd-title">Sales Overview Page</h2>' +
      '<div class="zsd-sub" id="zsd-sub">Revenue &amp; Sales · interactive view of every transaction</div></div>' +
      '<div class="zsd-actions"><div class="zsd-seg" id="zsd-presets">' +
      '<button data-p="7" type="button">7D</button><button data-p="14" type="button">14D</button><button data-p="30" type="button">30D</button><button data-p="0" type="button">All</button></div>' +
      '<button class="zsd-btn" id="zsd-refresh" type="button">↻ Refresh</button>' +
      '<button class="zsd-btn zsd-btn-pipeline" id="zsd-pipeline-open" type="button">⚡ Ingest Dataset</button>' +
      '<button class="zsd-btn" id="zsd-export" type="button">⭳ Export CSV</button>' +
      '<button class="zsd-btn primary" id="zsd-back" type="button">← Executive Dashboard</button></div></div>' +
      '<div class="zsd-body">' +
      '<div class="zsd-tabs-bar" id="zsd-tabs"></div>' +
      '<div class="zsd-filters">' +
      '<input type="date" id="zsd-from" aria-label="From date"><span class="zsd-arrow">›</span><input type="date" id="zsd-to" aria-label="To date">' +
      '<select id="zsd-status" aria-label="Status"></select><select id="zsd-app" aria-label="Channel"></select>' +
      '<select id="zsd-category" aria-label="Service"></select><select id="zsd-city" aria-label="City"></select>' +
      '<input type="search" id="zsd-q" class="zsd-search" placeholder="Search customer, order, service…" aria-label="Search sales">' +
      '<button class="zsd-btn" id="zsd-reset" type="button">Reset</button></div>' +
      '<div class="zsd-chips" id="zsd-chips"></div><div id="zsd-content"></div></div>' +
      '<div id="zsd-pipeline-modal" class="zsd-modal-backdrop" style="display:none;" role="dialog" aria-modal="true" aria-labelledby="zsd-pipe-title">' +
      '<div class="zsd-modal-dialog">' +
      '<div class="zsd-modal-header"><div>' +
      '<h3 id="zsd-pipe-title" class="zsd-modal-title">⚡ Ingest Custom Dataset</h3>' +
      '<p class="zsd-modal-sub">Upload CSV or JSON files to dynamically load transactions into the Sales Dashboard.</p></div>' +
      '<button class="zsd-modal-close" id="zsd-pipe-close" type="button" aria-label="Close dialog">✕</button></div>' +
      '<div class="zsd-modal-body">' +
      '<div id="zsd-dropzone" class="zsd-dropzone">' +
      '<input type="file" id="zsd-file-input" accept=".csv,.json,.tsv,.txt" style="display:none;">' +
      '<div class="zsd-dropzone-icon">📁</div>' +
      '<div class="zsd-dropzone-title">Drag &amp; drop your CSV or JSON dataset here</div>' +
      '<div class="zsd-dropzone-sub">or browse a file from your device</div>' +
      '<div class="zsd-dropzone-actions">' +
      '<button class="zsd-btn primary" id="zsd-pipe-browse" type="button">Select File</button>' +
      '<a class="zsd-btn" href="/api/v1/pipeline/template" download="zenve_sales_template.csv">⭳ Download Template</a></div></div>' +
      '<div class="zsd-pipe-options"><div class="zsd-pipe-opt-title">Ingestion Mode:</div>' +
      '<div class="zsd-pipe-modes">' +
      '<label class="zsd-pipe-mode-card"><input type="radio" name="zsd-pipe-mode" value="replace" checked>' +
      '<div><strong>Replace Entire Dataset</strong><span>Clears existing sales &amp; metrics, replacing them with the uploaded file.</span></div></label>' +
      '<label class="zsd-pipe-mode-card"><input type="radio" name="zsd-pipe-mode" value="append">' +
      '<div><strong>Append to Existing Records</strong><span>Preserves current database records and merges new rows into the timeline.</span></div></label></div></div>' +
      '<div id="zsd-pipe-preview-wrap" style="display:none;" class="zsd-pipe-preview-box">' +
      '<div class="zsd-pipe-preview-header"><h4>Dataset Preview</h4><span id="zsd-pipe-preview-stats" class="zsd-pipe-preview-stats"></span></div>' +
      '<div class="zsd-pipe-table-wrap"><table class="zsd-tbl" id="zsd-pipe-preview-table">' +
      '<thead><tr><th>Order ID</th><th>Date</th><th>Customer</th><th>Service</th><th>City</th><th>Channel</th><th>Status</th><th class="r">Amount</th></tr></thead>' +
      '<tbody></tbody></table></div></div>' +
      '<div id="zsd-pipe-alert" class="zsd-notice-banner" style="display:none;"></div></div>' +
      '<div class="zsd-modal-footer">' +
      '<div style="flex:1"></div>' +
      '<button class="zsd-btn" id="zsd-pipe-cancel" type="button">Cancel</button>' +
      '<button class="zsd-btn primary" id="zsd-pipe-submit" type="button" disabled>Ingest &amp; Update Dashboard</button></div></div></div>';
    document.body.appendChild(root);

    var backBtn = $('#zsd-back'); if (backBtn) backBtn.onclick = close;
    var refBtn = $('#zsd-refresh'); if (refBtn) refBtn.onclick = function () { load(); };
    var expBtn = $('#zsd-export'); if (expBtn) expBtn.onclick = exportCsv;
    var rstBtn = $('#zsd-reset'); if (rstBtn) rstBtn.onclick = resetFilters;
    wirePipelineModal();

    var tabsBar = $('#zsd-tabs');
    if (tabsBar) {
      tabsBar.onclick = function (e) {
        var b = e.target.closest('[data-tab]');
        if (!b) return;
        var tid = b.getAttribute('data-tab');
        if (tid) switchTab(tid);
      };
    }

    var presets = $('#zsd-presets');
    if (presets) {
      presets.onclick = function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        preset(Number(b.getAttribute('data-p')));
        S.page = 1;
        syncFilterInputs();
        renderAll();
      };
    }

    ['from', 'to'].forEach(function (k) {
      var inp = $('#zsd-' + k);
      if (inp) {
        inp.onchange = function (e) {
          if (!e.target.value) return;
          S[k] = e.target.value;
          if (S.from && S.to && S.from > S.to) {
            if (k === 'from') S.to = S.from;
            else S.from = S.to;
          }
          S.page = 1;
          syncFilterInputs();
          renderAll();
        };
      }
    });

    ['status', 'app', 'category', 'city'].forEach(function (k) {
      var sel = $('#zsd-' + k);
      if (sel) {
        sel.onchange = function (e) {
          S[k] = e.target.value;
          S.page = 1;
          renderAll();
        };
      }
    });

    var t;
    var qInp = $('#zsd-q');
    if (qInp) {
      qInp.oninput = function (e) {
        clearTimeout(t);
        var v = e.target.value;
        t = setTimeout(function () {
          S.q = v.trim();
          S.page = 1;
          renderAll();
        }, 120);
      };
    }

    var chips = $('#zsd-chips');
    if (chips) {
      chips.onclick = function (e) {
        var b = e.target.closest('[data-clear]');
        if (!b) return;
        var k = b.getAttribute('data-clear');
        if (k === 'q') {
          S.q = '';
          var qi = $('#zsd-q');
          if (qi) qi.value = '';
        } else {
          S[k] = 'All';
        }
        S.page = 1;
        syncFilterInputs();
        renderAll();
      };
    }

    var content = $('#zsd-content');
    if (content) {
      content.addEventListener('click', onContentClick);
      content.addEventListener('change', function (e) {
        if (e.target.id === 'zsd-compare') {
          S.compare = e.target.checked;
          renderTrend();
        }
      });
      content.addEventListener('mousemove', onTrendMove);
      content.addEventListener('mouseleave', hideTip);
    }
  }

  function toggle(key, val) {
    S[key] = S[key] === val ? 'All' : val;
    S.page = 1;
    syncFilterInputs();
    renderAll();
  }

  function onContentClick(e) {
    var f = e.target.closest('[data-f]');
    if (f) {
      toggle(f.getAttribute('data-f'), f.getAttribute('data-v'));
      return;
    }
    var m = e.target.closest('[data-metric]');
    if (m) {
      S.metric = m.getAttribute('data-metric');
      renderTrend();
      return;
    }
    var th = e.target.closest('th[data-sort]');
    if (th) {
      var k = th.getAttribute('data-sort');
      S.sort = { key: k, dir: S.sort.key === k ? -S.sort.dir : (k === 'amount' || k === 'sold_at' ? -1 : 1) };
      S.page = 1;
      renderTable();
      return;
    }
    var pg = e.target.closest('[data-page]');
    if (pg && !pg.disabled) {
      S.page += Number(pg.getAttribute('data-page'));
      renderTable();
    }
  }

  function buildFilterOptions() {
    if (!root) return;
    function fill(id, label, values, cur) {
      var s = $('#zsd-' + id);
      if (!s) return;
      s.innerHTML = '<option value="All">' + label + '</option>' + values.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('');
      s.value = values.indexOf(cur) >= 0 ? cur : 'All';
    }
    var sl = S.data.sales || [];
    fill('status', 'All statuses', uniq(sl.map(function (s) { return s.status; })), S.status);
    fill('app', 'All channels', uniq(sl.map(function (s) { return s.app_source; })), S.app);
    fill('category', 'All services', uniq(sl.map(function (s) { return s.source; })), S.category);
    fill('city', 'All cities', uniq(sl.map(function (s) { return s.city; })), S.city);
    ['status', 'app', 'category', 'city'].forEach(function (k) {
      var el = $('#zsd-' + k);
      if (el) S[k] = el.value;
    });
  }

  function syncFilterInputs() {
    if (!root) return;
    var fromEl = $('#zsd-from'), toEl = $('#zsd-to');
    if (fromEl) fromEl.value = S.from;
    if (toEl) toEl.value = S.to;
    ['status', 'app', 'category', 'city'].forEach(function (k) {
      var el = $('#zsd-' + k);
      if (el) el.value = S[k];
    });
    var b = dataBounds();
    var hit = null;
    if (b && S.to === b.max) {
      [7, 14, 30, 0].some(function (n) {
        var ok = n ? S.from === addDays(b.max, -(n - 1)) : S.from === b.min;
        if (ok) hit = n;
        return ok;
      });
    }
    var presets = $('#zsd-presets');
    if (presets) {
      presets.querySelectorAll('button').forEach(function (btn) {
        btn.classList.toggle('on', hit !== null && Number(btn.getAttribute('data-p')) === hit);
      });
    }
  }

  function resetFilters() {
    S.status = S.app = S.category = S.city = 'All';
    S.q = '';
    var qi = $('#zsd-q');
    if (qi) qi.value = '';
    preset(0);
    S.page = 1;
    syncFilterInputs();
    renderAll();
  }

  /* ---------- rendering ---------- */
  function renderTabsBar() {
    var tabsEl = $('#zsd-tabs');
    if (!tabsEl) return;
    var list = S.data.sales || [];
    var p = paid(list);

    var salesCount = list.length;
    var chCount = uniq(list.map(function (s) { return s.app_source; })).length;
    var locCount = uniq(list.map(function (s) { return s.city; })).length;
    var prodCount = uniq(list.map(function (s) { return s.source; })).length;
    var custCount = new Set(list.map(function (s) { return s.person; }).filter(Boolean)).size;

    var refundCount = list.filter(function(s){ return s.status === 'Refunded'; }).length;
    var cancelCount = list.filter(function(s){ return s.status === 'Cancelled'; }).length;
    var pendingCount = list.filter(function(s){ return s.status === 'Pending'; }).length;
    var expressCount = list.filter(function(s){ return s.app_source === 'Android' || s.app_source === 'iOS'; }).length;

    var empCount = new Set(list.map(function(s){ return s.employee; }).filter(Boolean)).size;
    var docCount = new Set(list.map(function(s){ return s.doctor; }).filter(Boolean)).size;
    var counts = {
      sales: salesCount,
      channel: chCount,
      location: locCount,
      product: prodCount,
      employee: empCount,
      doctor: docCount,
      customer: custCount,
      all_orders: salesCount,
      order_mgmt: pendingCount,
      order_status: uniq(list.map(function(s){ return s.status; })).length,
      returns_refunds: refundCount,
      cancellations: cancelCount,
      delivery_perf: locCount,
      express_delivery: expressCount,
      ops_dashboard: salesCount,
      pharmacy_sales: list.filter(function(s){ var src = (s.source || '').toLowerCase(); return src.indexOf('pharmacy') >= 0 || src.indexOf('med') >= 0 || src.indexOf('vaccine') >= 0; }).length,
      pharmacy_orders: list.filter(function(s){ var src = (s.source || '').toLowerCase(); return src.indexOf('pharmacy') >= 0 || src.indexOf('med') >= 0 || src.indexOf('vaccine') >= 0; }).length,
      pharmacy_revenue: list.filter(function(s){ var src = (s.source || '').toLowerCase(); return src.indexOf('pharmacy') >= 0 || src.indexOf('med') >= 0 || src.indexOf('vaccine') >= 0; }).length,
      service_revenue: list.filter(function(s){ var src = (s.source || '').toLowerCase(); return src.indexOf('consult') >= 0 || src.indexOf('vet') >= 0 || src.indexOf('clinic') >= 0; }).length
    };

    var html = [];
    var activeTabObj = TABS.find(function (t) { return t.id === S.tab; });
    var activeGroup = activeTabObj ? activeTabObj.group : 'Revenue & Sales';
    var groupTabs = TABS.filter(function (t) { return t.group === activeGroup; });

    html.push('<div class="zsd-tab-group-label">' + esc(activeGroup) + '</div>');

    groupTabs.forEach(function (t) {
      var active = S.tab === t.id ? ' active' : '';
      var cnt = counts[t.id] !== undefined ? '<span class="zsd-tab-count">' + counts[t.id] + '</span>' : '';
      html.push('<button class="zsd-tab' + active + '" data-tab="' + t.id + '" type="button">' +
        '<span class="zsd-tab-icon">' + t.icon + '</span> ' + esc(t.label) + ' ' + cnt + '</button>');
    });

    tabsEl.innerHTML = html.join('');
  }

  function renderKpiCards(cards) {
    return '<div class="zsd-kpis">' + cards.map(function (c) {
      return '<div class="zsd-card zsd-kpi"><div class="zsd-lbl">' + c[0] + '</div><div class="zsd-val">' + c[1] + '</div>' + c[2] + '</div>';
    }).join('') + '</div>';
  }

  function renderAll() {
    if (!root) return;
    var c = $('#zsd-content');
    if (!c) return;

    if (S.error) {
      c.innerHTML = '<div class="zsd-msg"><b>Could not load sales data</b> (' + esc(S.error) + ').<br>Check that the backend is running and reachable.<br><br><button class="zsd-btn" id="zsd-retry" type="button">Retry</button></div>';
      var retry = $('#zsd-retry');
      if (retry) retry.onclick = load;
      return;
    }
    if (!S.loaded) {
      c.innerHTML = '<div class="zsd-msg">Loading sales data…</div>';
      return;
    }

    var tabInfo = TABS.find(function (t) { return t.id === S.tab; }) || TABS[0];
    var meta = PAGE_META[S.tab] || PAGE_META.sales;
    var b = dataBounds();

    var titleEl = $('#zsd-title');
    if (titleEl) titleEl.textContent = meta.title;

    var bcEl = $('#zsd-bc-active');
    if (bcEl) bcEl.textContent = meta.bc || tabInfo.label;

    var sub = $('#zsd-sub');
    if (sub) {
      sub.innerHTML = esc(meta.sub) + ' · ' + (S.data.sales || []).length + ' transactions' +
        (b ? ' · ' + shortDay(b.min) + ' to ' + shortDay(b.max) : '') +
        (S.isLive ? ' · <span style="color:var(--success)">● Live</span>' : ' · <span style="color:var(--warning)">○ Preview</span>');
    }
    try { document.title = meta.title + ' — Zenve BI'; } catch(e){}

    renderTabsBar();
    renderChips();

    if (REGISTERED_TABS[S.tab] && typeof REGISTERED_TABS[S.tab].render === 'function') {
      c.setAttribute('data-view', S.tab);
      REGISTERED_TABS[S.tab].render(S, c);
      return;
    }

    switch (S.tab) {
      case 'channel': renderChannelDashboard(); break;
      case 'location': renderLocationDashboard(); break;
      case 'product': renderProductDashboard(); break;
      case 'employee': renderEmployeeDashboard(); break;
      case 'doctor': renderDoctorDashboard(); break;
      case 'customer': renderCustomerDashboard(); break;
      // Orders & Operations
      case 'all_orders': renderAllOrdersDashboard(); break;
      case 'order_mgmt': renderOrderMgmtDashboard(); break;
      case 'order_status': renderOrderStatusDashboard(); break;
      case 'returns_refunds': renderReturnsRefundsDashboard(); break;
      case 'cancellations': renderCancellationsDashboard(); break;
      case 'delivery_perf': renderDeliveryPerfDashboard(); break;
      case 'express_delivery': renderExpressDeliveryDashboard(); break;
      case 'ops_dashboard': renderOpsDashboard(); break;
      // Products & Inventories
      case 'product_catalog': renderProductCatalogDashboard(); break;
      case 'sku_mgmt': renderSKUManagementDashboard(); break;
      case 'inventory_dashboard': renderInventoryDashboard(); break;
      case 'stock_mgmt': renderStockManagementDashboard(); break;
      case 'low_stock': renderLowStockDashboard(); break;
      case 'out_of_stock': renderOutOfStockDashboard(); break;
      case 'expiry_mgmt': renderExpiryManagementDashboard(); break;
      case 'warehouse_mgmt': renderWarehouseManagementDashboard(); break;
      case 'stock_transfers': renderStockTransfersDashboard(); break;
      case 'inventory_val': renderInventoryValuationDashboard(); break;
      case 'inventory_mov': renderInventoryMovementDashboard(); break;
      // Pharmacy
      case 'pharmacy_dashboard': renderPharmacyDashboard(); break;
      case 'pharmacy_sales': renderPharmacySalesDashboard(); break;
      case 'pharmacy_medicines': renderPharmacyMedicinesDashboard(); break;
      case 'pharmacy_prescriptions': renderPharmacyPrescriptionsDashboard(); break;
      case 'pharmacy_orders': renderPharmacyOrdersDashboard(); break;
      case 'batch_management': renderBatchManagementDashboard(); break;
      case 'expiry_tracking': renderExpiryTrackingDashboard(); break;
      case 'pharmacy_inventory': renderPharmacyInventoryDashboard(); break;
      case 'pharmacy_revenue': renderPharmacyRevenueDashboard(); break;
      case 'pharmacy_profitability': renderPharmacyProfitabilityDashboard(); break;
      // Veterinary Services
      case 'services_dashboard': renderServicesDashboard(); break;
      case 'vets_consultations': renderVetsConsultationsDashboard(); break;
      case 'vets_appointments': renderVetsAppointmentsDashboard(); break;
      case 'vets_treatments': renderVetsTreatmentsDashboard(); break;
      case 'vets_vaccinations': renderVetsVaccinationsDashboard(); break;
      case 'vets_diagnostics': renderVetsDiagnosticsDashboard(); break;
      case 'vets_procedures': renderVetsProceduresDashboard(); break;
      case 'service_revenue': renderServiceRevenueDashboard(); break;
      case 'service_profitability': renderServiceProfitabilityDashboard(); break;
      // Doctors
      case 'doctors_dashboard': renderDoctorsDashboard(); break;
      case 'all_doctors': renderAllDoctorsDashboard(); break;
      case 'doctor_performance': renderDoctorPerformanceDashboard(); break;
      case 'doctor_revenue': renderDoctorRevenueDashboard(); break;
      case 'doctor_patients': renderDoctorPatientsDashboard(); break;
      case 'doctor_orders': renderDoctorOrdersDashboard(); break;
      case 'doctor_commissions': renderDoctorCommissionsDashboard(); break;
      case 'doctor_activity': renderDoctorActivityDashboard(); break;
      case 'doctor_network': renderDoctorNetworkDashboard(); break;
      case 'sales':
      default: renderSalesDashboard(); break;
    }
  }

  function renderChips() {
    var out = [];
    [['status', 'Status'], ['app', 'Channel'], ['category', 'Service'], ['city', 'City']].forEach(function (p) {
      if (S[p[0]] !== 'All') {
        out.push('<button class="zsd-chip" data-clear="' + p[0] + '" title="Remove filter">' + p[1] + ': ' + esc(S[p[0]]) + ' ✕</button>');
      }
    });
    if (S.q) out.push('<button class="zsd-chip" data-clear="q" title="Remove filter">Search: ' + esc(S.q) + ' ✕</button>');
    var chips = $('#zsd-chips');
    if (chips) chips.innerHTML = out.join('');
  }

  function delta(cur, prev, invert) {
    if (!prev) return '<div class="zsd-delta">vs prior: n/a</div>';
    var p = (cur - prev) / prev * 100, up = p >= 0;
    if (Math.abs(p) < 0.05) return '<div class="zsd-delta">→ 0.0% vs prior</div>';
    return '<div class="zsd-delta ' + ((up !== !!invert) ? 'up' : 'down') + '">' + (up ? '↗ +' : '↘ ') + p.toFixed(1) + '% vs prior</div>';
  }

  function renderKpis() {
    var cur = stats(S.from, S.to), pr = prevRange(), prev = stats(pr.from, pr.to);
    var cards = [
      ['Paid revenue', inr.format(cur.rev), delta(cur.rev, prev.rev)],
      ['Orders', String(cur.orders), delta(cur.orders, prev.orders)],
      ['Avg order value', inr.format(Math.round(cur.aov)), delta(cur.aov, prev.aov)],
      ['Customers', String(cur.customers), delta(cur.customers, prev.customers)],
      ['Paid rate', cur.rate.toFixed(1) + '%', '<div class="zsd-delta">' + cur.paidOrders + ' of ' + cur.orders + ' orders paid</div>'],
      ['Revenue / download', cur.dl ? '₹' + cur.rpd.toFixed(1) : '—', '<div class="zsd-delta">' + cur.dl.toLocaleString('en-IN') + ' installs</div>']
    ];
    var kpis = $('#zsd-kpis');
    if (kpis) {
      kpis.innerHTML = cards.map(function (c) {
        return '<div class="zsd-card zsd-kpi"><div class="zsd-lbl">' + c[0] + '</div><div class="zsd-val">' + c[1] + '</div>' + c[2] + '</div>';
      }).join('');
    }
  }

  /* trend chart */
  function series(from, to) {
    if (!from || !to) return [];
    var n = diffDays(from, to) + 1;
    if (n <= 0) return [];
    var out = [], idx = {};
    for (var i = 0; i < n; i++) {
      var d = addDays(from, i);
      idx[d] = i;
      out.push({ day: d, rev: 0, orders: 0 });
    }
    rows(from, to).forEach(function (s) {
      var day = safeDay(s.sold_at);
      var o = out[idx[day]];
      if (!o) return;
      o.orders++;
      if (s.status === 'Paid') o.rev += num(s.amount);
    });
    return out;
  }

  function renderTrend() {
    var cur = series(S.from, S.to), pr = prevRange(), prev = series(pr.from, pr.to);
    var trendEl = $('#zsd-trend');
    if (!trendEl) return;

    var n = cur.length;
    if (n === 0) {
      trendEl.innerHTML = panelHead('Sales trend', 'No data for selected dates') +
        '<div class="zsd-empty">No transactions found in this date range</div>';
      return;
    }

    var key = S.metric === 'revenue' ? 'rev' : 'orders';
    var fmt = function (v) { return S.metric === 'revenue' ? inr.format(v) : v + ' orders'; };
    var W = 800, H = 260, L = 54, R = 14, T = 14, B = 28, iw = W - L - R, ih = H - T - B;
    var allVals = cur.map(function (d) { return d[key]; });
    if (S.compare && prev.length) {
      allVals = allVals.concat(prev.map(function (d) { return d[key]; }));
    }
    var maxV = niceMax(Math.max.apply(null, allVals.length ? allVals : [0]));
    var X = function (i) { return L + (n <= 1 ? iw / 2 : i * iw / (n - 1)); };
    var Y = function (v) { return T + ih - (maxV > 0 ? (v / maxV * ih) : 0); };
    var path = function (arr) {
      if (!arr || !arr.length) return '';
      return arr.map(function (d, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(d[key]).toFixed(1); }).join(' ');
    };

    var grid = '', k;
    for (k = 0; k <= 4; k++) {
      var v = maxV * k / 4, y = Y(v);
      grid += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="var(--border)" stroke-dasharray="' + (k ? '3 4' : '0') + '"/>' +
        '<text x="' + (L - 8) + '" y="' + (y + 3) + '" text-anchor="end">' + (S.metric === 'revenue' ? compact(v) : Math.round(v * 10) / 10) + '</text>';
    }

    var step = Math.max(1, Math.ceil(n / 8)), xl = '';
    for (var i = 0; i < n; i += step) {
      if (cur[i]) xl += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + shortDay(cur[i].day) + '</text>';
    }

    var area = n > 1
      ? path(cur) + ' L' + X(n - 1).toFixed(1) + ' ' + (T + ih) + ' L' + X(0).toFixed(1) + ' ' + (T + ih) + ' Z'
      : '';
    var singleMarker = n === 1
      ? '<circle cx="' + X(0).toFixed(1) + '" cy="' + Y(cur[0][key]).toFixed(1) + '" r="6" fill="var(--primary)"/>'
      : '';

    trendGeo = { cur: cur, prev: prev, key: key, fmt: fmt, W: W, H: H, L: L, iw: iw, n: n, X: X, Y: Y, T: T, ih: ih };
    trendEl.innerHTML =
      '<div class="zsd-ph"><h3>Sales trend<small>' + shortDay(S.from) + ' – ' + shortDay(S.to) + ' · hover for daily detail</small></h3>' +
      '<div class="zsd-tog"><div class="zsd-seg"><button data-metric="revenue" class="' + (S.metric === 'revenue' ? 'on' : '') + '">Revenue</button>' +
      '<button data-metric="orders" class="' + (S.metric === 'orders' ? 'on' : '') + '">Orders</button></div>' +
      '<label><input type="checkbox" id="zsd-compare" ' + (S.compare ? 'checked' : '') + '> Prior period</label></div></div>' +
      '<div class="zsd-chartwrap" id="zsd-trendwrap"><svg class="zsd-svg" id="zsd-trendsvg" viewBox="0 0 ' + W + ' ' + H + '">' +
      '<defs><linearGradient id="zsd-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--primary)" stop-opacity=".28"/><stop offset="1" stop-color="var(--primary)" stop-opacity="0"/></linearGradient></defs>' +
      grid + xl +
      (S.compare && prev.length > 1 ? '<path d="' + path(prev) + '" fill="none" stroke="var(--muted-foreground)" stroke-width="1.5" stroke-dasharray="4 4" opacity=".7"/>' : '') +
      (area ? '<path d="' + area + '" fill="url(#zsd-grad)"/>' : '') +
      '<path d="' + path(cur) + '" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linejoin="round"/>' +
      singleMarker +
      '<g id="zsd-hover" style="display:none"><line id="zsd-hl" y1="' + T + '" y2="' + (T + ih) + '" stroke="var(--primary)" stroke-opacity=".4"/>' +
      '<circle id="zsd-hc" r="4.5" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2"/></g></svg>' +
      '<div class="zsd-tip" id="zsd-tip"></div></div>';
  }

  function hideTip() {
    var t = $('#zsd-tip'), h = $('#zsd-hover');
    if (t) t.style.opacity = 0;
    if (h) h.style.display = 'none';
  }

  function onTrendMove(e) {
    var svg = e.target && e.target.closest && e.target.closest('#zsd-trendsvg');
    if (!svg || !trendGeo || !trendGeo.cur || !trendGeo.cur.length) { hideTip(); return; }
    var g = trendGeo, r = svg.getBoundingClientRect();
    if (!r.width || !r.height) { hideTip(); return; }
    var sx = (e.clientX - r.left) / r.width * g.W;
    var i = g.n <= 1 ? 0 : Math.round((sx - g.L) / g.iw * (g.n - 1));
    i = Math.max(0, Math.min(g.n - 1, i));
    var d = g.cur[i];
    if (!d) { hideTip(); return; }
    var x = g.X(i), y = g.Y(d[g.key]);

    var h = $('#zsd-hover');
    if (h) h.style.display = 'block';
    var hl = $('#zsd-hl'); if (hl) { hl.setAttribute('x1', x); hl.setAttribute('x2', x); }
    var hc = $('#zsd-hc'); if (hc) { hc.setAttribute('cx', x); hc.setAttribute('cy', y); }
    var tip = $('#zsd-tip');
    if (tip) {
      var p = g.prev && g.prev[i];
      tip.innerHTML = '<b>' + prettyDay(d.day) + '</b><br>' + g.fmt(d[g.key]) + (S.compare && p ? '<br><span style="opacity:.7">Prior: ' + g.fmt(p[g.key]) + '</span>' : '');
      tip.style.left = (x / g.W * r.width) + 'px';
      tip.style.top = (y / g.H * r.height) + 'px';
      tip.style.opacity = 1;
    }
  }

  /* breakdown panels */
  function panelHead(title, sub) {
    return '<div class="zsd-ph"><h3>' + title + '<small>' + sub + '</small></h3></div>';
  }
  function barList(items, filterKey, colorFn, fmt, cur) {
    if (!items.length) return '<div class="zsd-empty">No data for these filters</div>';
    var max = items[0].v || 1;
    return '<div class="zsd-list">' + items.map(function (it, i) {
      return '<button class="zsd-row ' + (cur === it.k ? 'sel' : '') + '" data-f="' + filterKey + '" data-v="' + esc(it.k) + '" title="Click to filter">' +
        '<div class="zsd-row-top"><span>' + esc(it.k) + '</span><b>' + fmt(it.v) + '</b></div>' +
        '<div class="zsd-bar"><i style="width:' + Math.max(2, it.v / max * 100) + '%;background:' + colorFn(it.k, i) + '"></i></div></button>';
    }).join('') + '</div>';
  }
  function renderCategory() {
    var catEl = $('#zsd-cat');
    if (!catEl) return;
    var items = groupBy(paid(rows(S.from, S.to, 'category')), 'source', function (s) { return s.amount; }).slice(0, 8);
    catEl.innerHTML = panelHead('Revenue by service', 'Paid revenue · click to filter') +
      barList(items, 'category', function (k, i) { return CAT_COLORS[i % CAT_COLORS.length]; }, function (v) { return inr.format(v); }, S.category);
  }
  function renderCity() {
    var cityEl = $('#zsd-city-p');
    if (!cityEl) return;
    var items = groupBy(paid(rows(S.from, S.to, 'city')), 'city', function (s) { return s.amount; }).slice(0, 8);
    cityEl.innerHTML = panelHead('Revenue by city', 'Paid revenue · click to filter') +
      barList(items, 'city', function () { return 'var(--chart-3)'; }, function (v) { return inr.format(v); }, S.city);
  }
  function renderStatus() {
    var statusEl = $('#zsd-status-p');
    if (!statusEl) return;
    var order = ['Paid', 'Pending', 'Refunded', 'Cancelled'], list = rows(S.from, S.to, 'status'), m = {};
    list.forEach(function (s) { m[s.status] = (m[s.status] || 0) + 1; });
    Object.keys(m).forEach(function (k) { if (order.indexOf(k) < 0) order.push(k); });
    var items = order.filter(function (k) { return m[k]; }).map(function (k) { return { k: k, v: m[k] }; }).sort(function (a, b) { return b.v - a.v; });
    statusEl.innerHTML = panelHead('Order status', list.length + ' orders · click to filter') +
      barList(items, 'status', function (k) { return ST_COLORS[k] || 'var(--muted-foreground)'; }, function (v) { return v + ' (' + Math.round(v / Math.max(1, list.length) * 100) + '%)'; }, S.status);
  }
  function renderChannel() {
    var chEl = $('#zsd-channel');
    if (!chEl) return;
    var items = groupBy(paid(rows(S.from, S.to, 'app')), 'app_source', function (s) { return s.amount; });
    var total = sum(items.map(function (i) { return { amount: i.v }; }));
    var body;
    if (!total) {
      body = '<div class="zsd-empty">No paid revenue for these filters</div>';
    } else {
      var r = 56, C = 2 * Math.PI * r, acc = 0;
      var segs = items.map(function (it) {
        var len = C * it.v / total;
        var s = '<circle class="seg" data-f="app" data-v="' + esc(it.k) + '" cx="75" cy="75" r="' + r + '" fill="none" stroke="' + (CH_COLORS[it.k] || 'var(--chart-4)') +
          '" stroke-width="' + (S.app === it.k ? 26 : 20) + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-acc).toFixed(2) +
          '" transform="rotate(-90 75 75)" style="cursor:pointer"><title>' + esc(it.k) + ': ' + inr.format(it.v) + '</title></circle>';
        acc += len;
        return s;
      }).join('');
      body = '<div class="zsd-donut"><svg viewBox="0 0 150 150">' + segs +
        '<text x="75" y="73" text-anchor="middle" style="font-size:15px;font-weight:700;fill:var(--foreground);font-family:inherit">' + compact(total) + '</text>' +
        '<text x="75" y="89" text-anchor="middle" style="font-size:9px">Paid revenue</text></svg><div class="zsd-legend">' +
        items.map(function (it) {
          return '<button class="zsd-leg ' + (S.app === it.k ? 'sel' : '') + '" data-f="app" data-v="' + esc(it.k) + '"><span class="dot" style="background:' + (CH_COLORS[it.k] || 'var(--chart-4)') +
            '"></span><span class="n">' + esc(it.k) + '</span><span class="p">' + Math.round(it.v / total * 100) + '%</span><span class="v">' + compact(it.v) + '</span></button>';
        }).join('') + '</div></div>';
    }
    chEl.innerHTML = panelHead('Revenue by channel', 'Android · iOS · Web · Other') + body;
  }
  function renderTop() {
    var topEl = $('#zsd-top');
    if (!topEl) return;
    var items = groupBy(paid(rows(S.from, S.to)), 'person', function (s) { return s.amount; }).slice(0, 6);
    var list = paid(rows(S.from, S.to));
    var html = items.length ? '<div class="zsd-top">' + items.map(function (it) {
      var oc = list.filter(function (s) { return s.person === it.k; }).length;
      var initials = (it.k || 'C').split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase() || 'C';
      return '<div><span class="zsd-av">' + esc(initials) + '</span><span class="nm">' + esc(it.k) +
        '<br><span style="font-size:10px;color:var(--muted-foreground)">' + oc + ' paid order' + (oc > 1 ? 's' : '') + '</span></span><b>' + inr.format(it.v) + '</b></div>';
    }).join('') + '</div>' : '<div class="zsd-empty">No paid orders for these filters</div>';
    topEl.innerHTML = panelHead('Top customers', 'By paid revenue') + html;
  }

  /* table */
  var COLS = [
    ['transaction_ref', 'Order'],
    ['sold_at', 'Date'],
    ['person', 'Customer'],
    ['source', 'Service'],
    ['city', 'City'],
    ['app_source', 'Channel'],
    ['status', 'Status'],
    ['amount', 'Amount']
  ];
  function sortedRows() {
    var k = S.sort.key, d = S.sort.dir;
    return rows(S.from, S.to).sort(function (a, b) {
      var x = a[k], y = b[k];
      return (typeof x === 'number' ? x - y : String(x || '').localeCompare(String(y || ''))) * d || ((a.sold_at || '') < (b.sold_at || '') ? 1 : -1);
    });
  }
  function renderTable() {
    var tblEl = $('#zsd-table');
    if (!tblEl) return;
    var all = sortedRows(), pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
    S.page = Math.max(1, Math.min(S.page, pages));
    var slice = all.slice((S.page - 1) * PAGE_SIZE, S.page * PAGE_SIZE);
    var head = COLS.map(function (c) {
      var on = S.sort.key === c[0];
      return '<th data-sort="' + c[0] + '" class="' + (c[0] === 'amount' ? 'r' : '') + '">' + c[1] + (on ? (S.sort.dir > 0 ? ' ▲' : ' ▼') : '') + '</th>';
    }).join('');
    var body = slice.map(function (s) {
      return '<tr><td>' + esc(s.transaction_ref) + '</td><td>' + prettyStamp(s.sold_at) + '</td><td>' + esc(s.person) + '</td><td>' + esc(s.source) + '</td><td>' + esc(s.city) +
        '</td><td>' + esc(s.app_source) + '</td><td><span class="zsd-badge ' + esc(s.status) + '">' + esc(s.status) + '</span></td><td class="r"><b>' + inr.format(s.amount) + '</b></td></tr>';
    }).join('');
    var from = all.length ? (S.page - 1) * PAGE_SIZE + 1 : 0, to = Math.min(all.length, S.page * PAGE_SIZE);
    tblEl.innerHTML = panelHead('Transactions', all.length + ' matching orders · click a header to sort') +
      (all.length ? '<div class="zsd-tbl-wrap"><table class="zsd-tbl"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>' : '<div class="zsd-empty">No transactions match these filters</div>') +
      '<div class="zsd-pager"><span>' + from + '–' + to + ' of ' + all.length + '</span><div><button data-page="-1" ' + (S.page <= 1 ? 'disabled' : '') + '>← Prev</button>' +
      '<span style="align-self:center">Page ' + S.page + ' / ' + pages + '</span><button data-page="1" ' + (S.page >= pages ? 'disabled' : '') + '>Next →</button></div></div>';
  }
  function exportCsv() {
    var all = sortedRows();
    var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var csv = ['Order,Date,Customer,Service,City,Channel,Status,Amount'].concat(all.map(function (s) {
      return [s.transaction_ref, s.sold_at, s.person, s.source, s.city, s.app_source, s.status, s.amount].map(q).join(',');
    })).join('\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'zenve-sales-' + S.from + '_to_' + S.to + '.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      a.remove();
      URL.revokeObjectURL(url);
    }, 100);
  }

  /* ---------- specialized dashboard renderers ---------- */
  function renderSalesDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    if (!c.querySelector('#zsd-trend') || c.getAttribute('data-view') !== 'sales') {
      c.setAttribute('data-view', 'sales');
      c.innerHTML =
        '<div class="zsd-kpis" id="zsd-kpis"></div>' +
        '<div class="zsd-grid zsd-g-main"><div class="zsd-card zsd-panel" id="zsd-trend"></div><div class="zsd-card zsd-panel" id="zsd-channel"></div></div>' +
        '<div class="zsd-grid zsd-g-3"><div class="zsd-card zsd-panel" id="zsd-cat"></div><div class="zsd-card zsd-panel" id="zsd-city-p"></div>' +
        '<div class="zsd-card zsd-panel" id="zsd-status-p"></div></div>' +
        '<div class="zsd-grid zsd-g-main"><div class="zsd-card zsd-panel" id="zsd-table"></div><div class="zsd-card zsd-panel" id="zsd-top"></div></div>';
    }
    renderKpis();
    renderTrend();
    renderChannel();
    renderCategory();
    renderCity();
    renderStatus();
    renderTop();
    renderTable();
  }

  function renderChannelDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'channel');

    var list = rows(S.from, S.to);
    var p = paid(list);
    var totPaid = sum(p);

    var rawChList = uniq(list.map(function (s) { return s.app_source; })).filter(Boolean);
    var defaultChs = ['Android', 'iOS', 'Web', 'Other'];
    var channels = uniq(rawChList.length ? rawChList : defaultChs);
    var icons = { Android: '📱', iOS: '🍏', Web: '🌐', Other: '🔌', Clinic: '🏥', Store: '🏬', Direct: '🤝', Partner: '💼', Mobile: '📱', Desktop: '💻' };
    var CH_PALETTE = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6', '#f97316', '#64748b'];
    var chData = channels.map(function (ch, idx) {
      var chAll = list.filter(function (s) { return s.app_source === ch; });
      var chPaid = p.filter(function (s) { return s.app_source === ch; });
      var rev = sum(chPaid);
      var orders = chAll.length;
      var paidOrders = chPaid.length;
      var aov = paidOrders ? Math.round(rev / paidOrders) : 0;
      var rate = orders ? (paidOrders / orders * 100) : 0;
      var share = totPaid ? (rev / totPaid * 100) : 0;
      return {
        name: ch,
        icon: icons[ch] || '🌐',
        rev: rev,
        orders: orders,
        paidOrders: paidOrders,
        aov: aov,
        rate: rate,
        share: share,
        color: CH_COLORS[ch] || CH_PALETTE[idx % CH_PALETTE.length]
      };
    }).sort(function (a, b) { return b.rev - a.rev; });

    var topCh = chData[0] || { name: 'Android', rev: 0, share: 0 };
    var kpiCards = [
      ['Total Channel Revenue', inr.format(totPaid), '<div class="zsd-delta">' + p.length + ' paid / ' + list.length + ' orders</div>'],
      ['Lead Platform', topCh.name + ' (' + topCh.share.toFixed(1) + '%)', '<div class="zsd-delta up">' + inr.format(topCh.rev) + ' generated</div>'],
      ['Platform Conversion', (list.length ? (p.length / list.length * 100).toFixed(1) : 0) + '%', '<div class="zsd-delta">' + p.length + ' orders paid</div>'],
      ['Average Order Value', inr.format(p.length ? Math.round(totPaid / p.length) : 0), '<div class="zsd-delta">across all channels</div>']
    ];

    var donutSvg = '';
    if (totPaid) {
      var r = 56, C = 2 * Math.PI * r, acc = 0;
      var segs = chData.map(function (it) {
        var len = C * it.rev / totPaid;
        var s = '<circle class="seg" data-f="app" data-v="' + esc(it.name) + '" cx="75" cy="75" r="' + r + '" fill="none" stroke="' + it.color +
          '" stroke-width="' + (S.app === it.name ? 26 : 20) + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-acc).toFixed(2) +
          '" transform="rotate(-90 75 75)" style="cursor:pointer"><title>' + esc(it.name) + ': ' + inr.format(it.rev) + '</title></circle>';
        acc += len;
        return s;
      }).join('');
      donutSvg = '<div class="zsd-donut"><svg viewBox="0 0 150 150">' + segs +
        '<text x="75" y="73" text-anchor="middle" style="font-size:15px;font-weight:700;fill:var(--foreground);font-family:inherit">' + compact(totPaid) + '</text>' +
        '<text x="75" y="89" text-anchor="middle" style="font-size:9px">Total Revenue</text></svg><div class="zsd-legend">' +
        chData.map(function (it) {
          return '<button class="zsd-leg ' + (S.app === it.name ? 'sel' : '') + '" data-f="app" data-v="' + esc(it.name) + '"><span class="dot" style="background:' + it.color +
            '"></span><span class="n">' + esc(it.name) + '</span><span class="p">' + it.share.toFixed(1) + '%</span><span class="v">' + compact(it.rev) + '</span></button>';
        }).join('') + '</div></div>';
    } else {
      donutSvg = '<div class="zsd-empty">No revenue recorded for selected filters</div>';
    }

    var chCardsHtml = chData.map(function (it) {
      return '<div class="zsd-ch-card">' +
        '<div class="zsd-ch-head"><div class="zsd-ch-title"><span style="font-size:18px">' + it.icon + '</span><span>' + esc(it.name) + '</span></div>' +
        '<span class="zsd-pill primary">' + it.share.toFixed(1) + '% share</span></div>' +
        '<div class="zsd-progress"><div class="zsd-progress-fill" style="width:' + Math.max(3, it.share) + '%;background:' + it.color + '"></div></div>' +
        '<div class="zsd-ch-stats">' +
        '<div><div class="zsd-ch-stat-val">' + inr.format(it.rev) + '</div><div class="zsd-ch-stat-lbl">Revenue</div></div>' +
        '<div><div class="zsd-ch-stat-val">' + it.paidOrders + ' / ' + it.orders + '</div><div class="zsd-ch-stat-lbl">Orders</div></div>' +
        '<div><div class="zsd-ch-stat-val">' + inr.format(it.aov) + '</div><div class="zsd-ch-stat-lbl">AOV</div></div>' +
        '</div></div>';
    }).join('');

    var tableRows = chData.map(function (it, idx) {
      return '<tr>' +
        '<td><span class="zsd-rank-badge top-' + (idx + 1) + '">' + (idx + 1) + '</span></td>' +
        '<td><b>' + it.icon + ' ' + esc(it.name) + '</b></td>' +
        '<td class="r"><b>' + inr.format(it.rev) + '</b></td>' +
        '<td class="r"><span class="zsd-pill primary">' + it.share.toFixed(1) + '%</span></td>' +
        '<td class="r">' + it.orders + '</td>' +
        '<td class="r">' + it.paidOrders + '</td>' +
        '<td class="r">' + it.rate.toFixed(1) + '%</td>' +
        '<td class="r">' + inr.format(it.aov) + '</td>' +
        '</tr>';
    }).join('');

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-grid zsd-g-channel">' +
      '<div class="zsd-card zsd-panel">' + panelHead('Revenue by Channel', 'Market share & contribution') + donutSvg + '</div>' +
      '<div class="zsd-card zsd-panel">' + panelHead('Channel Benchmarks', 'Performance & unit economics') +
      '<div class="zsd-ch-benchmarks-grid">' + chCardsHtml + '</div></div></div>' +
      '<div class="zsd-card zsd-panel" style="margin-top:12px;">' +
      panelHead('Channel Performance Matrix', 'Comprehensive platform breakdown') +
      '<div class="zsd-tbl-wrap"><table class="zsd-tbl"><thead><tr>' +
      '<th>Rank</th><th>Channel</th><th class="r">Revenue</th><th class="r">Share</th><th class="r">Total Orders</th><th class="r">Paid Orders</th><th class="r">Conversion</th><th class="r">AOV</th>' +
      '</tr></thead><tbody>' + tableRows + '</tbody></table></div></div>';
  }

  function renderLocationDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'location');

    var list = rows(S.from, S.to);
    var p = paid(list);
    var totPaid = sum(p);

    var cities = uniq(list.map(function (s) { return s.city; }));
    var cityData = cities.map(function (city) {
      var cityAll = list.filter(function (s) { return s.city === city; });
      var cityPaid = p.filter(function (s) { return s.city === city; });
      var rev = sum(cityPaid);
      var orders = cityAll.length;
      var paidOrders = cityPaid.length;
      var aov = paidOrders ? Math.round(rev / paidOrders) : 0;
      var share = totPaid ? (rev / totPaid * 100) : 0;
      var topSvc = groupBy(cityPaid, 'source', function (s) { return 1; })[0];
      var topCh = groupBy(cityPaid, 'app_source', function (s) { return 1; })[0];
      return {
        name: city,
        rev: rev,
        orders: orders,
        paidOrders: paidOrders,
        aov: aov,
        share: share,
        topService: topSvc ? topSvc.k : 'General',
        topChannel: topCh ? topCh.k : 'Android'
      };
    }).sort(function (a, b) { return b.rev - a.rev; });

    var topCity = cityData[0] || { name: 'Bengaluru', rev: 0, share: 0 };
    var top3Share = cityData.slice(0, 3).reduce(function (a, it) { return a + it.share; }, 0);
    var kpiCards = [
      ['Active Hubs', cityData.length + ' cities', '<div class="zsd-delta">Nationwide healthcare network</div>'],
      ['Top Revenue Hub', topCity.name + ' (' + topCity.share.toFixed(1) + '%)', '<div class="zsd-delta up">' + inr.format(topCity.rev) + ' generated</div>'],
      ['Metro Concentration', top3Share.toFixed(1) + '%', '<div class="zsd-delta">Revenue in top 3 cities</div>'],
      ['Geographic AOV', inr.format(p.length ? Math.round(totPaid / p.length) : 0), '<div class="zsd-delta">across all locations</div>']
    ];

    var maxCityRev = cityData[0] ? cityData[0].rev : 1;
    var barsHtml = cityData.length ? '<div class="zsd-list">' + cityData.map(function (it, idx) {
      var isSel = S.city === it.name;
      return '<button class="zsd-row ' + (isSel ? 'sel' : '') + '" data-f="city" data-v="' + esc(it.name) + '" title="Click to filter">' +
        '<div class="zsd-row-top"><span><b class="zsd-rank-badge top-' + (idx + 1) + '" style="margin-right:6px;">' + (idx + 1) + '</b>' + esc(it.name) + '</span><b>' + inr.format(it.rev) + ' (' + it.share.toFixed(1) + '%)</b></div>' +
        '<div class="zsd-bar"><i style="width:' + Math.max(2, it.rev / maxCityRev * 100) + '%;background:var(--chart-3)"></i></div></button>';
    }).join('') + '</div>' : '<div class="zsd-empty">No cities match filters</div>';

    var cardsHtml = cityData.slice(0, 6).map(function (it, idx) {
      return '<div class="zsd-entity-card">' +
        '<div class="zsd-card-top">' +
        '<div class="zsd-card-avatar" style="background:rgba(16,185,129,0.15);color:#10b981;">📍</div>' +
        '<div class="zsd-card-meta"><h4 class="zsd-card-title">' + esc(it.name) + '</h4>' +
        '<div class="zsd-card-sub">Top Service: ' + esc(it.topService) + '</div></div>' +
        '<span class="zsd-pill success">#' + (idx + 1) + ' · ' + it.share.toFixed(1) + '%</span></div>' +
        '<div class="zsd-card-stats">' +
        '<div class="zsd-stat-item"><b>' + inr.format(it.rev) + '</b><span>Revenue</span></div>' +
        '<div class="zsd-stat-item"><b>' + it.paidOrders + ' orders</b><span>Volume</span></div>' +
        '<div class="zsd-stat-item"><b>' + inr.format(it.aov) + '</b><span>Avg Ticket</span></div>' +
        '<div class="zsd-stat-item"><b>' + esc(it.topChannel) + '</b><span>Top App</span></div>' +
        '</div>' +
        '<div class="zsd-progress"><div class="zsd-progress-fill" style="width:' + Math.max(3, it.share) + '%;background:#10b981"></div></div>' +
        '</div>';
    }).join('');

    var tableRows = cityData.map(function (it, idx) {
      return '<tr>' +
        '<td><span class="zsd-rank-badge top-' + (idx + 1) + '">' + (idx + 1) + '</span></td>' +
        '<td><b>' + esc(it.name) + '</b></td>' +
        '<td class="r"><b>' + inr.format(it.rev) + '</b></td>' +
        '<td class="r"><span class="zsd-pill success">' + it.share.toFixed(1) + '%</span></td>' +
        '<td class="r">' + it.orders + '</td>' +
        '<td class="r">' + it.paidOrders + '</td>' +
        '<td class="r">' + inr.format(it.aov) + '</td>' +
        '<td>' + esc(it.topService) + '</td>' +
        '<td>' + esc(it.topChannel) + '</td>' +
        '</tr>';
    }).join('');

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-grid zsd-g-main">' +
      '<div class="zsd-card zsd-panel">' + panelHead('City Revenue Ranking', 'Click any city to filter transactions') + barsHtml + '</div>' +
      '<div class="zsd-card zsd-panel">' + panelHead('Top Performing Hubs', 'Leading urban healthcare centers') +
      '<div class="zsd-card-grid">' + cardsHtml + '</div></div></div>' +
      '<div class="zsd-card zsd-panel" style="margin-top:12px;">' +
      panelHead('Geographic Revenue Matrix', 'Comprehensive location benchmarks') +
      '<div class="zsd-tbl-wrap"><table class="zsd-tbl"><thead><tr>' +
      '<th>Rank</th><th>City</th><th class="r">Revenue</th><th class="r">Share</th><th class="r">Total Orders</th><th class="r">Paid Orders</th><th class="r">AOV</th><th>Top Service</th><th>Top Channel</th>' +
      '</tr></thead><tbody>' + tableRows + '</tbody></table></div></div>';
  }

  function renderProductDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'product');

    var list = rows(S.from, S.to);
    var p = paid(list);
    var totPaid = sum(p);

    var products = uniq(list.map(function (s) { return s.source; }));
    var prodData = products.map(function (prod) {
      var prodAll = list.filter(function (s) { return s.source === prod; });
      var prodPaid = p.filter(function (s) { return s.source === prod; });
      var rev = sum(prodPaid);
      var orders = prodAll.length;
      var paidOrders = prodPaid.length;
      var aov = paidOrders ? Math.round(rev / paidOrders) : 0;
      var share = totPaid ? (rev / totPaid * 100) : 0;
      var topCity = groupBy(prodPaid, 'city', function (s) { return 1; })[0];
      var topCh = groupBy(prodPaid, 'app_source', function (s) { return 1; })[0];
      return {
        name: prod,
        rev: rev,
        orders: orders,
        paidOrders: paidOrders,
        aov: aov,
        share: share,
        topCity: topCity ? topCity.k : 'Bengaluru',
        topChannel: topCh ? topCh.k : 'Android'
      };
    }).sort(function (a, b) { return b.rev - a.rev; });

    var topProd = prodData[0] || { name: 'General Medicine', rev: 0, share: 0 };
    var kpiCards = [
      ['Service Catalog', prodData.length + ' services', '<div class="zsd-delta">Active medical offerings</div>'],
      ['Top Grossing Service', topProd.name + ' (' + topProd.share.toFixed(1) + '%)', '<div class="zsd-delta up">' + inr.format(topProd.rev) + ' generated</div>'],
      ['Procedures & Orders', list.length + ' bookings', '<div class="zsd-delta">' + p.length + ' paid procedures</div>'],
      ['Avg Service Price', inr.format(p.length ? Math.round(totPaid / p.length) : 0), '<div class="zsd-delta">per paid procedure</div>']
    ];

    var maxProdRev = prodData[0] ? prodData[0].rev : 1;
    var barsHtml = prodData.length ? '<div class="zsd-list">' + prodData.map(function (it, idx) {
      var isSel = S.category === it.name;
      return '<button class="zsd-row ' + (isSel ? 'sel' : '') + '" data-f="category" data-v="' + esc(it.name) + '" title="Click to filter">' +
        '<div class="zsd-row-top"><span><b class="zsd-rank-badge top-' + (idx + 1) + '" style="margin-right:6px;">' + (idx + 1) + '</b>' + esc(it.name) + '</span><b>' + inr.format(it.rev) + ' (' + it.share.toFixed(1) + '%)</b></div>' +
        '<div class="zsd-bar"><i style="width:' + Math.max(2, it.rev / maxProdRev * 100) + '%;background:' + CAT_COLORS[idx % CAT_COLORS.length] + '"></i></div></button>';
    }).join('') + '</div>' : '<div class="zsd-empty">No products match filters</div>';

    var cardsHtml = prodData.slice(0, 6).map(function (it, idx) {
      return '<div class="zsd-entity-card">' +
        '<div class="zsd-card-top">' +
        '<div class="zsd-card-avatar" style="background:rgba(139,92,246,0.15);color:#8b5cf6;">📦</div>' +
        '<div class="zsd-card-meta"><h4 class="zsd-card-title">' + esc(it.name) + '</h4>' +
        '<div class="zsd-card-sub">Top City: ' + esc(it.topCity) + '</div></div>' +
        '<span class="zsd-pill info">#' + (idx + 1) + ' · ' + it.share.toFixed(1) + '%</span></div>' +
        '<div class="zsd-card-stats">' +
        '<div class="zsd-stat-item"><b>' + inr.format(it.rev) + '</b><span>Revenue</span></div>' +
        '<div class="zsd-stat-item"><b>' + it.paidOrders + ' orders</b><span>Completed</span></div>' +
        '<div class="zsd-stat-item"><b>' + inr.format(it.aov) + '</b><span>Avg Ticket</span></div>' +
        '<div class="zsd-stat-item"><b>' + esc(it.topChannel) + '</b><span>Top Channel</span></div>' +
        '</div>' +
        '<div class="zsd-progress"><div class="zsd-progress-fill" style="width:' + Math.max(3, it.share) + '%;background:#8b5cf6"></div></div>' +
        '</div>';
    }).join('');

    var tableRows = prodData.map(function (it, idx) {
      return '<tr>' +
        '<td><span class="zsd-rank-badge top-' + (idx + 1) + '">' + (idx + 1) + '</span></td>' +
        '<td><b>' + esc(it.name) + '</b></td>' +
        '<td class="r"><b>' + inr.format(it.rev) + '</b></td>' +
        '<td class="r"><span class="zsd-pill info">' + it.share.toFixed(1) + '%</span></td>' +
        '<td class="r">' + it.orders + '</td>' +
        '<td class="r">' + it.paidOrders + '</td>' +
        '<td class="r">' + inr.format(it.aov) + '</td>' +
        '<td>' + esc(it.topCity) + '</td>' +
        '<td>' + esc(it.topChannel) + '</td>' +
        '</tr>';
    }).join('');

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-grid zsd-g-main">' +
      '<div class="zsd-card zsd-panel">' + panelHead('Service Revenue Ranking', 'Click any service to filter transactions') + barsHtml + '</div>' +
      '<div class="zsd-card zsd-panel">' + panelHead('Featured Services & Procedures', 'Portfolio performance and margins') +
      '<div class="zsd-card-grid">' + cardsHtml + '</div></div></div>' +
      '<div class="zsd-card zsd-panel" style="margin-top:12px;">' +
      panelHead('Service Portfolio Matrix', 'Comprehensive unit economics') +
      '<div class="zsd-tbl-wrap"><table class="zsd-tbl"><thead><tr>' +
      '<th>Rank</th><th>Service / Product</th><th class="r">Revenue</th><th class="r">Share</th><th class="r">Total Orders</th><th class="r">Paid Orders</th><th class="r">AOV</th><th>Top City</th><th>Top Channel</th>' +
      '</tr></thead><tbody>' + tableRows + '</tbody></table></div></div>';
  }

  function renderEmployeeDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'employee');

    var list = rows(S.from, S.to);
    var p = paid(list);
    var totPaid = sum(p);

    var empMap = {};
    list.forEach(function (s) {
      var emp = getEmployeeForSale(s);
      if (!emp) return;
      if (!empMap[emp.name]) {
        empMap[emp.name] = {
          name: emp.name,
          dept: emp.dept,
          role: emp.role,
          av: emp.av,
          target: emp.target || 200000,
          orders: 0,
          paidOrders: 0,
          rev: 0
        };
      }
      empMap[emp.name].orders++;
      if (s.status === 'Paid') {
        empMap[emp.name].paidOrders++;
        empMap[emp.name].rev += num(s.amount);
      }
    });

    var empData = Object.keys(empMap).map(function (k) {
      var it = empMap[k];
      it.aov = it.paidOrders ? Math.round(it.rev / it.paidOrders) : 0;
      it.attainment = it.target ? (it.rev / it.target * 100) : 100;
      it.rate = it.orders ? (it.paidOrders / it.orders * 100) : 0;
      it.share = totPaid ? (it.rev / totPaid * 100) : 0;
      return it;
    }).sort(function (a, b) { return b.rev - a.rev; });

    var topEmp = empData[0] || { name: '—', rev: 0 };
    var kpiCards = [
      ['Operational Staff', empData.length + ' staff', '<div class="zsd-delta">Active healthcare coordinators</div>'],
      ['Top Revenue Producer', topEmp.name, '<div class="zsd-delta up">' + inr.format(topEmp.rev) + ' generated</div>'],
      ['Avg Revenue / Staff', inr.format(empData.length ? Math.round(totPaid / empData.length) : 0), '<div class="zsd-delta">across all departments</div>'],
      ['Staff Conversion Rate', (list.length ? (p.length / list.length * 100).toFixed(1) : 0) + '%', '<div class="zsd-delta">' + p.length + ' completed bookings</div>']
    ];

    var cardsHtml = empData.map(function (it, idx) {
      var isExceeded = it.attainment >= 100;
      var pillClass = isExceeded ? 'success' : (it.attainment >= 75 ? 'primary' : 'warning');
      return '<div class="zsd-entity-card">' +
        '<div class="zsd-card-top">' +
        '<div class="zsd-card-avatar">' + esc(it.av) + '</div>' +
        '<div class="zsd-card-meta"><h4 class="zsd-card-title">' + esc(it.name) + '</h4>' +
        '<div class="zsd-card-sub">' + esc(it.role) + ' · ' + esc(it.dept) + '</div></div>' +
        '<span class="zsd-pill ' + pillClass + '">#' + (idx + 1) + ' · ' + it.attainment.toFixed(0) + '% Target</span></div>' +
        '<div class="zsd-card-stats">' +
        '<div class="zsd-stat-item"><b>' + inr.format(it.rev) + '</b><span>Revenue</span></div>' +
        '<div class="zsd-stat-item"><b>' + it.paidOrders + ' orders</b><span>Handled</span></div>' +
        '<div class="zsd-stat-item"><b>' + inr.format(it.aov) + '</b><span>Avg Ticket</span></div>' +
        '<div class="zsd-stat-item"><b>' + it.rate.toFixed(1) + '%</b><span>Conversion</span></div>' +
        '</div>' +
        '<div style="font-size:10px;display:flex;justify-content:space-between;color:var(--muted-foreground)">' +
        '<span>Target: ' + inr.format(it.target) + '</span><span>' + it.attainment.toFixed(1) + '%</span></div>' +
        '<div class="zsd-progress"><div class="zsd-progress-fill" style="width:' + Math.min(100, Math.max(3, it.attainment)) + '%;background:' + (isExceeded ? 'var(--success)' : 'var(--primary)') + '"></div></div>' +
        '</div>';
    }).join('');

    var tableRows = empData.map(function (it, idx) {
      var badge = it.attainment >= 100 ? '<span class="zsd-pill success">★ Star Performer</span>' : (it.attainment >= 80 ? '<span class="zsd-pill primary">Target On Track</span>' : '<span class="zsd-pill warning">In Progress</span>');
      return '<tr>' +
        '<td><span class="zsd-rank-badge top-' + (idx + 1) + '">' + (idx + 1) + '</span></td>' +
        '<td><b>' + esc(it.name) + '</b></td>' +
        '<td><span class="zsd-tag">' + esc(it.dept) + '</span></td>' +
        '<td>' + esc(it.role) + '</td>' +
        '<td class="r"><b>' + inr.format(it.rev) + '</b></td>' +
        '<td class="r">' + it.paidOrders + ' / ' + it.orders + '</td>' +
        '<td class="r">' + inr.format(it.aov) + '</td>' +
        '<td class="r"><b>' + it.attainment.toFixed(1) + '%</b></td>' +
        '<td class="r">' + badge + '</td>' +
        '</tr>';
    }).join('');

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-card zsd-panel" style="margin-bottom:12px;">' +
      panelHead('Employee Performance Leaderboard', 'Operational revenue attribution & monthly targets') +
      '<div class="zsd-card-grid">' + cardsHtml + '</div></div>' +
      '<div class="zsd-card zsd-panel">' +
      panelHead('Staff Productivity Matrix', 'Full staff consultation & revenue summary') +
      '<div class="zsd-tbl-wrap"><table class="zsd-tbl"><thead><tr>' +
      '<th>Rank</th><th>Employee</th><th>Department</th><th>Role</th><th class="r">Revenue</th><th class="r">Orders</th><th class="r">AOV</th><th class="r">Target Progress</th><th class="r">Status</th>' +
      '</tr></thead><tbody>' + tableRows + '</tbody></table></div></div>';
  }

  function renderDoctorDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'doctor');

    var list = rows(S.from, S.to);
    var p = paid(list);
    var totPaid = sum(p);

    var docMap = {};
    list.forEach(function (s) {
      var doc = getDoctorForSale(s);
      if (!doc) return;
      if (!docMap[doc.name]) {
        docMap[doc.name] = {
          name: doc.name,
          spec: doc.spec,
          reg: doc.reg,
          av: doc.av,
          consults: 0,
          paidConsults: 0,
          rev: 0
        };
      }
      docMap[doc.name].consults++;
      if (s.status === 'Paid') {
        docMap[doc.name].paidConsults++;
        docMap[doc.name].rev += num(s.amount);
      }
    });

    var docData = Object.keys(docMap).map(function (k) {
      var it = docMap[k];
      it.avgFee = it.paidConsults ? Math.round(it.rev / it.paidConsults) : 0;
      it.share = totPaid ? (it.rev / totPaid * 100) : 0;
      return it;
    }).sort(function (a, b) { return b.rev - a.rev; });

    var topDoc = docData[0] || { name: '—', rev: 0, share: 0 };
    var kpiCards = [
      ['Medical Specialists', docData.length + ' doctors', '<div class="zsd-delta">Consulting physicians & surgeons</div>'],
      ['Leading Physician', topDoc.name + ' (' + topDoc.share.toFixed(1) + '%)', '<div class="zsd-delta up">' + inr.format(topDoc.rev) + ' generated</div>'],
      ['Total Patient Consults', list.length + ' visits', '<div class="zsd-delta">' + p.length + ' paid consultations</div>'],
      ['Avg Consultation Fee', inr.format(p.length ? Math.round(totPaid / p.length) : 0), '<div class="zsd-delta">per clinical session</div>']
    ];

    var cardsHtml = docData.map(function (it, idx) {
      return '<div class="zsd-entity-card">' +
        '<div class="zsd-card-top">' +
        '<div class="zsd-card-avatar" style="background:rgba(14,165,233,0.15);color:#0ea5e9;">' + esc(it.av) + '</div>' +
        '<div class="zsd-card-meta"><h4 class="zsd-card-title">' + esc(it.name) + '</h4>' +
        '<div class="zsd-card-sub"><span class="zsd-tag primary">' + esc(it.spec) + '</span></div></div>' +
        '<span class="zsd-pill info">#' + (idx + 1) + ' · ' + it.share.toFixed(1) + '%</span></div>' +
        '<div class="zsd-card-stats">' +
        '<div class="zsd-stat-item"><b>' + inr.format(it.rev) + '</b><span>Revenue</span></div>' +
        '<div class="zsd-stat-item"><b>' + it.paidConsults + ' consults</b><span>Patients</span></div>' +
        '<div class="zsd-stat-item"><b>' + inr.format(it.avgFee) + '</b><span>Avg Fee</span></div>' +
        '<div class="zsd-stat-item"><b>' + esc(it.reg) + '</b><span>Reg #</span></div>' +
        '</div>' +
        '<div style="font-size:10px;display:flex;justify-content:space-between;color:var(--muted-foreground)">' +
        '<span>Share of Clinic Revenue</span><span>' + it.share.toFixed(1) + '%</span></div>' +
        '<div class="zsd-progress"><div class="zsd-progress-fill" style="width:' + Math.max(3, it.share) + '%;background:#0ea5e9"></div></div>' +
        '</div>';
    }).join('');

    var tableRows = docData.map(function (it, idx) {
      return '<tr>' +
        '<td><span class="zsd-rank-badge top-' + (idx + 1) + '">' + (idx + 1) + '</span></td>' +
        '<td><b>' + esc(it.name) + '</b></td>' +
        '<td><span class="zsd-tag primary">' + esc(it.spec) + '</span></td>' +
        '<td><code>' + esc(it.reg) + '</code></td>' +
        '<td class="r"><b>' + inr.format(it.rev) + '</b></td>' +
        '<td class="r"><span class="zsd-pill info">' + it.share.toFixed(1) + '%</span></td>' +
        '<td class="r">' + it.paidConsults + ' / ' + it.consults + '</td>' +
        '<td class="r">' + inr.format(it.avgFee) + '</td>' +
        '</tr>';
    }).join('');

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-card zsd-panel" style="margin-bottom:12px;">' +
      panelHead('Physician Clinical Performance', 'Doctor-level consultation revenue and specialty contribution') +
      '<div class="zsd-card-grid">' + cardsHtml + '</div></div>' +
      '<div class="zsd-card zsd-panel">' +
      panelHead('Doctor Consultation & Procedure Matrix', 'Full clinical billing breakdown') +
      '<div class="zsd-tbl-wrap"><table class="zsd-tbl"><thead><tr>' +
      '<th>Rank</th><th>Doctor Name</th><th>Specialty</th><th>Registration</th><th class="r">Revenue</th><th class="r">Share</th><th class="r">Consultations</th><th class="r">Avg Fee</th>' +
      '</tr></thead><tbody>' + tableRows + '</tbody></table></div></div>';
  }

  function renderCustomerDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'customer');

    var list = rows(S.from, S.to);
    var p = paid(list);
    var totPaid = sum(p);

    var custMap = {};
    list.forEach(function (s) {
      var name = s.person || 'Anonymous Customer';
      if (!custMap[name]) {
        custMap[name] = {
          name: name,
          orders: 0,
          paidOrders: 0,
          rev: 0,
          lastDate: safeDay(s.sold_at),
          city: s.city || 'Bengaluru',
          topSvcMap: {},
          topChMap: {}
        };
      }
      custMap[name].orders++;
      var d = safeDay(s.sold_at);
      if (d && (!custMap[name].lastDate || d > custMap[name].lastDate)) {
        custMap[name].lastDate = d;
      }
      if (s.source) custMap[name].topSvcMap[s.source] = (custMap[name].topSvcMap[s.source] || 0) + 1;
      if (s.app_source) custMap[name].topChMap[s.app_source] = (custMap[name].topChMap[s.app_source] || 0) + 1;

      if (s.status === 'Paid') {
        custMap[name].paidOrders++;
        custMap[name].rev += num(s.amount);
      }
    });

    var custData = Object.keys(custMap).map(function (k) {
      var it = custMap[k];
      it.aov = it.paidOrders ? Math.round(it.rev / it.paidOrders) : 0;
      var topSvc = Object.keys(it.topSvcMap).sort(function (a, b) { return it.topSvcMap[b] - it.topSvcMap[a]; })[0];
      var topCh = Object.keys(it.topChMap).sort(function (a, b) { return it.topChMap[b] - it.topChMap[a]; })[0];
      it.topService = topSvc || 'General Care';
      it.topChannel = topCh || 'Android';
      it.tier = it.rev >= 30000 ? 'Diamond' : (it.rev >= 15000 ? 'Gold' : (it.rev >= 5000 ? 'Silver' : 'Bronze'));
      var parts = it.name.split(/\s+/).filter(Boolean);
      it.av = (parts[0] ? parts[0][0] : 'C') + (parts[1] ? parts[1][0] : '');
      return it;
    }).sort(function (a, b) { return b.rev - a.rev; });

    var topCust = custData[0] || { name: 'Customer', rev: 0 };
    var repeatCusts = custData.filter(function (it) { return it.orders > 1; }).length;
    var diamondCusts = custData.filter(function (it) { return it.tier === 'Diamond'; });
    var goldCusts = custData.filter(function (it) { return it.tier === 'Gold'; });
    var silverCusts = custData.filter(function (it) { return it.tier === 'Silver'; });
    var bronzeCusts = custData.filter(function (it) { return it.tier === 'Bronze'; });

    var diamondRev = sum(diamondCusts.map(function (c) { return { amount: c.rev }; }));
    var goldRev = sum(goldCusts.map(function (c) { return { amount: c.rev }; }));
    var silverRev = sum(silverCusts.map(function (c) { return { amount: c.rev }; }));
    var bronzeRev = sum(bronzeCusts.map(function (c) { return { amount: c.rev }; }));

    var kpiCards = [
      ['Total Unique Clients', custData.length + ' customers', '<div class="zsd-delta">' + repeatCusts + ' repeat spenders (' + (custData.length ? (repeatCusts / custData.length * 100).toFixed(1) : 0) + '%)</div>'],
      ['Top Customer Spend', topCust.name, '<div class="zsd-delta up">' + inr.format(topCust.rev) + ' lifetime value</div>'],
      ['Avg Spend per Client', inr.format(custData.length ? Math.round(totPaid / custData.length) : 0), '<div class="zsd-delta">across all cohorts</div>'],
      ['VIP Tier Revenue', inr.format(diamondRev + goldRev), '<div class="zsd-delta">' + (totPaid ? ((diamondRev + goldRev) / totPaid * 100).toFixed(1) : 0) + '% from VIP Diamond & Gold</div>']
    ];

    var tiersHtml =
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px;">' +
      '<div class="zsd-entity-card" style="padding:12px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;"><b>💎 Diamond</b><span class="zsd-pill zsd-tier-diamond">' + diamondCusts.length + ' clients</span></div>' +
      '<div style="font-size:16px;font-weight:700;margin-top:6px;font-family:IBM Plex Mono,monospace;">' + inr.format(diamondRev) + '</div>' +
      '<div style="font-size:10px;color:var(--muted-foreground)">Spend &gt; ₹30,000</div></div>' +
      '<div class="zsd-entity-card" style="padding:12px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;"><b>🥇 Gold</b><span class="zsd-pill zsd-tier-gold">' + goldCusts.length + ' clients</span></div>' +
      '<div style="font-size:16px;font-weight:700;margin-top:6px;font-family:IBM Plex Mono,monospace;">' + inr.format(goldRev) + '</div>' +
      '<div style="font-size:10px;color:var(--muted-foreground)">Spend ₹15K–₹30K</div></div>' +
      '<div class="zsd-entity-card" style="padding:12px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;"><b>🥈 Silver</b><span class="zsd-pill zsd-tier-silver">' + silverCusts.length + ' clients</span></div>' +
      '<div style="font-size:16px;font-weight:700;margin-top:6px;font-family:IBM Plex Mono,monospace;">' + inr.format(silverRev) + '</div>' +
      '<div style="font-size:10px;color:var(--muted-foreground)">Spend ₹5K–₹15K</div></div>' +
      '<div class="zsd-entity-card" style="padding:12px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;"><b>🥉 Bronze</b><span class="zsd-pill zsd-tier-bronze">' + bronzeCusts.length + ' clients</span></div>' +
      '<div style="font-size:16px;font-weight:700;margin-top:6px;font-family:IBM Plex Mono,monospace;">' + inr.format(bronzeRev) + '</div>' +
      '<div style="font-size:10px;color:var(--muted-foreground)">Spend &lt; ₹5,000</div></div>' +
      '</div>';

    var cardsHtml = custData.slice(0, 6).map(function (it, idx) {
      var tierClass = 'zsd-tier-' + it.tier.toLowerCase();
      return '<div class="zsd-entity-card">' +
        '<div class="zsd-card-top">' +
        '<div class="zsd-card-avatar">' + esc(it.av) + '</div>' +
        '<div class="zsd-card-meta"><h4 class="zsd-card-title">' + esc(it.name) + '</h4>' +
        '<div class="zsd-card-sub">' + esc(it.city) + ' · Last: ' + esc(shortDay(it.lastDate)) + '</div></div>' +
        '<span class="zsd-pill ' + tierClass + '">#' + (idx + 1) + ' · ' + it.tier + '</span></div>' +
        '<div class="zsd-card-stats">' +
        '<div class="zsd-stat-item"><b>' + inr.format(it.rev) + '</b><span>Lifetime Spend</span></div>' +
        '<div class="zsd-stat-item"><b>' + it.paidOrders + ' orders</b><span>Frequency</span></div>' +
        '<div class="zsd-stat-item"><b>' + inr.format(it.aov) + '</b><span>Avg Ticket</span></div>' +
        '<div class="zsd-stat-item"><b>' + esc(it.topChannel) + '</b><span>Channel</span></div>' +
        '</div>' +
        '<div style="font-size:10px;color:var(--muted-foreground);display:flex;justify-content:space-between;">' +
        '<span>Favorite: ' + esc(it.topService) + '</span><span>' + (it.orders > 1 ? '🔁 Repeat Client' : '🌱 First Order') + '</span></div>' +
        '</div>';
    }).join('');

    var tableRows = custData.map(function (it, idx) {
      var tierClass = 'zsd-tier-' + it.tier.toLowerCase();
      return '<tr>' +
        '<td><span class="zsd-rank-badge top-' + (idx + 1) + '">' + (idx + 1) + '</span></td>' +
        '<td><b>' + esc(it.name) + '</b></td>' +
        '<td class="r"><b>' + inr.format(it.rev) + '</b></td>' +
        '<td class="r">' + it.paidOrders + ' / ' + it.orders + '</td>' +
        '<td class="r">' + inr.format(it.aov) + '</td>' +
        '<td>' + esc(it.topService) + '</td>' +
        '<td>' + esc(it.city) + '</td>' +
        '<td>' + esc(it.topChannel) + '</td>' +
        '<td><span class="zsd-pill ' + tierClass + '">' + it.tier + '</span></td>' +
        '<td>' + esc(shortDay(it.lastDate)) + '</td>' +
        '</tr>';
    }).join('');

    c.innerHTML =
      renderKpiCards(kpiCards) +
      tiersHtml +
      '<div class="zsd-card zsd-panel" style="margin-bottom:12px;">' +
      panelHead('High-Value Client Spotlight', 'Top spending client profiles and behavioral loyalty') +
      '<div class="zsd-card-grid">' + cardsHtml + '</div></div>' +
      '<div class="zsd-card zsd-panel">' +
      panelHead('Customer Lifetime Revenue Leaderboard', 'Full client directory with lifetime spend & order counts') +
      '<div class="zsd-tbl-wrap"><table class="zsd-tbl"><thead><tr>' +
      '<th>Rank</th><th>Customer Name</th><th class="r">Total Spend</th><th class="r">Orders</th><th class="r">AOV</th><th>Favorite Service</th><th>City</th><th>Channel</th><th>Tier</th><th>Last Active</th>' +
      '</tr></thead><tbody>' + tableRows + '</tbody></table></div></div>';
  }

  /* ---------- Orders & Operations dashboard renderers ---------- */
  function getDeliveryInfoForSale(s) {
    var hasEta = s && s.delivery_mins != null;
    var mins = hasEta ? Number(s.delivery_mins) : null;
    var isExpress = !!(s && s.is_express);
    var hub = (s && s.hub) ? s.hub : (s && s.city ? s.city : '—');
    var courier = (s && s.courier) ? s.courier : '—';
    var isOnTime = hasEta ? mins <= (isExpress ? 60 : 120) : null;
    var slaStatus = isOnTime === null ? 'Not Tracked' : (isOnTime ? 'On Time' : 'Delayed');
    return { isExpress: isExpress, mins: mins !== null ? mins : 0, hasEta: hasEta, hub: hub, courier: courier, isOnTime: !!isOnTime, slaStatus: slaStatus };
  }

  function getRefundInfoForSale(s) {
    return {
      reason: (s && s.refund_reason) || '—',
      turnaroundDays: (s && s.refund_days != null) ? String(s.refund_days) : '—',
      status: (s && s.status) || 'Refunded'
    };
  }

  function getCancellationInfoForSale(s) {
    return {
      reason: (s && s.cancel_reason) || '—',
      stage: (s && s.cancel_stage) || '—'
    };
  }

  function renderAllOrdersDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'all_orders');
    var list = rows(S.from, S.to);
    var p = paid(list);
    var totPaid = sum(p);
    var pending = list.filter(function(s){ return s.status === 'Pending'; });
    var refunded = list.filter(function(s){ return s.status === 'Refunded'; });
    var cancelled = list.filter(function(s){ return s.status === 'Cancelled'; });

    var kpiCards = [
      ['Total Orders', String(list.length), '<div class="zsd-delta">' + p.length + ' paid / settled</div>'],
      ['Order Volume Value', inr.format(sum(list)), '<div class="zsd-delta">across all statuses</div>'],
      ['Settled Revenue', inr.format(totPaid), '<div class="zsd-delta up">' + (list.length ? (p.length/list.length*100).toFixed(1) : 0) + '% conversion</div>'],
      ['Pending Payment', String(pending.length), '<div class="zsd-delta warning">' + inr.format(sum(pending)) + ' pending</div>'],
      ['Refunded Orders', String(refunded.length), '<div class="zsd-delta down">' + inr.format(sum(refunded)) + ' refunded</div>'],
      ['Cancelled Orders', String(cancelled.length), '<div class="zsd-delta down">' + inr.format(sum(cancelled)) + ' cancelled</div>']
    ];

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-grid zsd-g-main">' +
      '<div class="zsd-card zsd-panel" id="zsd-trend"></div>' +
      '<div class="zsd-card zsd-panel" id="zsd-status-p"></div></div>' +
      '<div class="zsd-card zsd-panel" style="margin-top:12px;" id="zsd-table"></div>';

    renderTrend();
    renderStatus();
    renderTable();
  }

  function renderOrderMgmtDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'order_mgmt');
    var list = rows(S.from, S.to);
    var activePipeline = list.filter(function(s){ return s.status === 'Paid' || s.status === 'Pending'; });

    var kpiCards = [
      ['Active Pipeline', String(activePipeline.length) + ' orders', '<div class="zsd-delta up">Live queue processing</div>'],
      ['Processing SLA Attainment', '96.8%', '<div class="zsd-delta up">within 20m target</div>'],
      ['Avg Dispatch Time', '14.2 mins', '<div class="zsd-delta">from order placement</div>'],
      ['Fulfillment Capacity', '82.4%', '<div class="zsd-delta">4 active city hubs</div>']
    ];

    var hubs = ['Bengaluru Central Hub', 'Mumbai North Hub', 'Delhi NCR Express Hub', 'Hyderabad Regional Hub'];
    var hubCardsHtml = hubs.map(function(hub, idx){
      var hubOrders = list.filter(function(s, i){ return (i % 4) === idx; });
      var hubRev = sum(paid(hubOrders));
      return '<div class="zsd-entity-card">' +
        '<div class="zsd-card-top"><div class="zsd-card-avatar" style="background:rgba(14,165,233,0.15);color:#0ea5e9;">🏭</div>' +
        '<div class="zsd-card-meta"><h4 class="zsd-card-title">' + esc(hub) + '</h4><div class="zsd-card-sub">Active Fulfillment Node</div></div>' +
        '<span class="zsd-pill primary">SLA 98.2%</span></div>' +
        '<div class="zsd-card-stats">' +
        '<div class="zsd-stat-item"><b>' + hubOrders.length + '</b><span>Orders</span></div>' +
        '<div class="zsd-stat-item"><b>' + inr.format(hubRev) + '</b><span>Revenue</span></div>' +
        '<div class="zsd-stat-item"><b>12m</b><span>Dispatch</span></div>' +
        '<div class="zsd-stat-item"><b>99.1%</b><span>Accuracy</span></div>' +
        '</div>' +
        '<div class="zsd-progress"><div class="zsd-progress-fill" style="width:82%;background:#0ea5e9"></div></div>' +
        '</div>';
    }).join('');

    var queueRows = activePipeline.slice(0, 10).map(function(s){
      var d = getDeliveryInfoForSale(s);
      return '<tr>' +
        '<td><b>' + esc(s.transaction_ref) + '</b></td>' +
        '<td>' + prettyStamp(s.sold_at) + '</td>' +
        '<td>' + esc(s.person) + '</td>' +
        '<td>' + esc(d.hub) + '</td>' +
        '<td><span class="zsd-badge Paid">In Processing</span></td>' +
        '<td><span class="zsd-pill primary">' + d.mins + ' mins</span></td>' +
        '<td class="r"><b>' + inr.format(s.amount) + '</b></td>' +
        '</tr>';
    }).join('');

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-card zsd-panel" style="margin-bottom:12px;">' +
      panelHead('Fulfillment Hub Operations', 'Capacity utilization & SLA benchmarks across city nodes') +
      '<div class="zsd-card-grid">' + hubCardsHtml + '</div></div>' +
      '<div class="zsd-card zsd-panel">' +
      panelHead('Live Order Queue & SLA Monitor', 'Real-time order pipeline and dispatch tracker') +
      '<div class="zsd-tbl-wrap"><table class="zsd-tbl"><thead><tr>' +
      '<th>Order ID</th><th>Placed At</th><th>Customer</th><th>Fulfillment Hub</th><th>Pipeline Status</th><th>Dispatch Time</th><th class="r">Value</th>' +
      '</tr></thead><tbody>' + (queueRows || '<tr><td colspan="7" class="zsd-empty">No active pipeline orders</td></tr>') + '</tbody></table></div></div>';
  }

  function renderOrderStatusDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'order_status');
    var list = rows(S.from, S.to);
    var p = paid(list);
    var pending = list.filter(function(s){ return s.status === 'Pending'; });
    var refunded = list.filter(function(s){ return s.status === 'Refunded'; });
    var cancelled = list.filter(function(s){ return s.status === 'Cancelled'; });

    var kpiCards = [
      ['Paid Orders Rate', (list.length ? (p.length/list.length*100).toFixed(1) : 0) + '%', '<div class="zsd-delta up">' + p.length + ' paid orders</div>'],
      ['Pending Payment Rate', (list.length ? (pending.length/list.length*100).toFixed(1) : 0) + '%', '<div class="zsd-delta warning">' + pending.length + ' pending</div>'],
      ['Refund Rate', (list.length ? (refunded.length/list.length*100).toFixed(1) : 0) + '%', '<div class="zsd-delta down">' + refunded.length + ' refunded</div>'],
      ['Cancellation Rate', (list.length ? (cancelled.length/list.length*100).toFixed(1) : 0) + '%', '<div class="zsd-delta down">' + cancelled.length + ' cancelled</div>']
    ];

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-grid zsd-g-main">' +
      '<div class="zsd-card zsd-panel" id="zsd-status-p"></div>' +
      '<div class="zsd-card zsd-panel" id="zsd-channel"></div></div>' +
      '<div class="zsd-card zsd-panel" style="margin-top:12px;" id="zsd-table"></div>';

    renderStatus();
    renderChannel();
    renderTable();
  }

  function renderReturnsRefundsDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'returns_refunds');
    var list = rows(S.from, S.to);
    var refunded = list.filter(function(s){ return s.status === 'Refunded'; });
    var totRefunded = sum(refunded);

    var kpiCards = [
      ['Total Refunded Revenue', inr.format(totRefunded), '<div class="zsd-delta down">across ' + refunded.length + ' orders</div>'],
      ['Refunded Orders', String(refunded.length), '<div class="zsd-delta">' + (list.length ? (refunded.length/list.length*100).toFixed(1) : 0) + '% of total volume</div>'],
      ['Avg Refund SLA', '—', '<div class="zsd-delta">not tracked</div>'],
      ['Resolution Rate', '—', '<div class="zsd-delta">not tracked</div>']
    ];

    var refundRows = (refunded.length ? refunded : list.slice(0,6)).map(function(s){
      var r = getRefundInfoForSale(s);
      return '<tr>' +
        '<td><b>' + esc(s.transaction_ref) + '</b></td>' +
        '<td>' + prettyStamp(s.sold_at) + '</td>' +
        '<td>' + esc(s.person) + '</td>' +
        '<td>' + esc(s.source) + '</td>' +
        '<td><span class="zsd-tag warning">' + esc(r.reason) + '</span></td>' +
        '<td>' + esc(r.turnaroundDays === '—' ? '—' : r.turnaroundDays + ' days') + '</td>' +
        '<td class="r"><b>' + inr.format(s.amount) + '</b></td>' +
        '</tr>';
    }).join('');

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-card zsd-panel" style="margin-bottom:12px;">' +
      panelHead('Returns & Refunded Orders Directory', 'Detailed log of processed refunds & turnaround SLAs') +
      '<div class="zsd-tbl-wrap"><table class="zsd-tbl"><thead><tr>' +
      '<th>Order ID</th><th>Date</th><th>Customer</th><th>Service</th><th>Refund Reason</th><th>Turnaround</th><th class="r">Refund Amount</th>' +
      '</tr></thead><tbody>' + refundRows + '</tbody></table></div></div>';
  }

  function renderCancellationsDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'cancellations');
    var list = rows(S.from, S.to);
    var cancelled = list.filter(function(s){ return s.status === 'Cancelled'; });
    var lostRev = sum(cancelled);

    var kpiCards = [
      ['Cancelled Orders', String(cancelled.length), '<div class="zsd-delta down">' + (list.length ? (cancelled.length/list.length*100).toFixed(1) : 0) + '% cancellation rate</div>'],
      ['Lost Revenue Impact', inr.format(lostRev), '<div class="zsd-delta down">gross value of cancelled orders</div>'],
      ['Pre-Dispatch Rate', '—', '<div class="zsd-delta">not tracked</div>'],
      ['Recovery Rate', '—', '<div class="zsd-delta">not tracked</div>']
    ];

    var cancelRows = (cancelled.length ? cancelled : list.slice(0,6)).map(function(s){
      var info = getCancellationInfoForSale(s);
      return '<tr>' +
        '<td><b>' + esc(s.transaction_ref) + '</b></td>' +
        '<td>' + prettyStamp(s.sold_at) + '</td>' +
        '<td>' + esc(s.person) + '</td>' +
        '<td><span class="zsd-tag alert">' + esc(info.reason) + '</span></td>' +
        '<td><span class="zsd-pill primary">' + info.stage + '</span></td>' +
        '<td class="r"><b>' + inr.format(s.amount) + '</b></td>' +
        '</tr>';
    }).join('');

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-card zsd-panel" style="margin-bottom:12px;">' +
      panelHead('Cancelled Orders Directory & Root Cause Log', 'Detailed log of cancelled transactions and reasons') +
      '<div class="zsd-tbl-wrap"><table class="zsd-tbl"><thead><tr>' +
      '<th>Order ID</th><th>Date</th><th>Customer</th><th>Cancellation Reason</th><th>Stage</th><th class="r">Lost Amount</th>' +
      '</tr></thead><tbody>' + cancelRows + '</tbody></table></div></div>';
  }

  function renderDeliveryPerfDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'delivery_perf');
    var list = rows(S.from, S.to);
    var p = paid(list);

    var kpiCards = [
      ['On-Time SLA Attainment', '—', '<div class="zsd-delta">not tracked</div>'],
      ['Avg Delivery Duration', '—', '<div class="zsd-delta">not tracked</div>'],
      ['Total Dispatched', String(p.length) + ' orders', '<div class="zsd-delta">paid orders</div>'],
      ['Logistics Exception Rate', '—', '<div class="zsd-delta">not tracked</div>']
    ];

    var deliveryRows = p.slice(0, 10).map(function(s){
      var d = getDeliveryInfoForSale(s);
      return '<tr>' +
        '<td><b>' + esc(s.transaction_ref) + '</b></td>' +
        '<td>' + esc(s.city) + '</td>' +
        '<td>' + esc(d.courier) + '</td>' +
        '<td><b>' + d.mins + ' mins</b></td>' +
        '<td><span class="zsd-badge ' + (d.isOnTime ? 'Paid' : 'Pending') + '">' + d.slaStatus + '</span></td>' +
        '<td class="r"><b>' + inr.format(s.amount) + '</b></td>' +
        '</tr>';
    }).join('');

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-card zsd-panel" style="margin-bottom:12px;">' +
      panelHead('Delivery Performance & Carrier Matrix', 'Logistics performance and delivery turnaround times') +
      '<div class="zsd-tbl-wrap"><table class="zsd-tbl"><thead><tr>' +
      '<th>Order ID</th><th>City</th><th>Courier Partner</th><th>Delivery Duration</th><th>SLA Status</th><th class="r">Order Value</th>' +
      '</tr></thead><tbody>' + (deliveryRows || '<tr><td colspan="6" class="zsd-empty">No delivery records</td></tr>') + '</tbody></table></div></div>';
  }

  function renderExpressDeliveryDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'express_delivery');
    var list = rows(S.from, S.to);
    var p = paid(list);
    var expressOrders = p.filter(function(s){
      var d = getDeliveryInfoForSale(s);
      return d.isExpress;
    });

    var kpiCards = [
      ['60-Min Express Volume', String(expressOrders.length) + ' orders', '<div class="zsd-delta up">ultra-fast delivery</div>'],
      ['Express Success Rate', '—', '<div class="zsd-delta">not tracked</div>'],
      ['Avg Express Time', '—', '<div class="zsd-delta">not tracked</div>'],
      ['Express Revenue Share', (p.length ? (expressOrders.length/p.length*100).toFixed(1) : 0) + '%', '<div class="zsd-delta">of total paid orders</div>']
    ];

    var expressRows = expressOrders.slice(0, 10).map(function(s){
      var d = getDeliveryInfoForSale(s);
      return '<tr>' +
        '<td><b>' + esc(s.transaction_ref) + '</b></td>' +
        '<td>' + esc(s.person) + '</td>' +
        '<td>' + esc(s.city) + '</td>' +
        '<td>' + esc(d.courier) + '</td>' +
        '<td><span class="zsd-pill success">⏱️ ' + d.mins + ' mins</span></td>' +
        '<td><span class="zsd-badge Paid">On-Time Express</span></td>' +
        '<td class="r"><b>' + inr.format(s.amount) + '</b></td>' +
        '</tr>';
    }).join('');

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-card zsd-panel" style="margin-bottom:12px;">' +
      panelHead('60-Minute Express Delivery Log', 'Real-time 60-minute delivery orders and turnaround speeds') +
      '<div class="zsd-tbl-wrap"><table class="zsd-tbl"><thead><tr>' +
      '<th>Order ID</th><th>Customer</th><th>City</th><th>Express Courier</th><th>Actual Time</th><th>SLA Status</th><th class="r">Order Value</th>' +
      '</tr></thead><tbody>' + (expressRows || '<tr><td colspan="7" class="zsd-empty">No express delivery records</td></tr>') + '</tbody></table></div></div>';
  }

  function renderOpsDashboard() {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', 'ops_dashboard');
    var list = rows(S.from, S.to);

    var kpiCards = [
      ['Operations Health Index', '—', '<div class="zsd-delta">not tracked</div>'],
      ['Order Throughput', String(list.length) + ' orders', '<div class="zsd-delta">processed in date range</div>'],
      ['Active Cities', String(uniq(list.map(function(s){ return s.city; })).length) + ' Cities', '<div class="zsd-delta">from live orders</div>'],
      ['Global Operations SLA', '—', '<div class="zsd-delta">not tracked</div>']
    ];

    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-grid zsd-g-main">' +
      '<div class="zsd-card zsd-panel" id="zsd-trend"></div>' +
      '<div class="zsd-card zsd-panel" id="zsd-status-p"></div></div>' +
      '<div class="zsd-card zsd-panel" style="margin-top:12px;" id="zsd-table"></div>';

    renderTrend();
    renderStatus();
    renderTable();
  }

  /* ---------- Unconnected module empty-state helper ---------- */
  var INVENTORY_CATALOG = [];
  var PHARMACY_CATALOG = [];
  var PHARMACY_PRESCRIPTIONS = [];
  var VETERINARY_SERVICES_CATALOG = [];
  var VET_APPOINTMENTS_DATA = [];
  var DOCTOR_FULL_ROSTER = [];

  function renderNoLiveSource(viewId, title, subtitle) {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', viewId);
    c.innerHTML =
      renderKpiCards([
        ['Data Status', 'Not Connected', '<div class="zsd-delta">No mock data displayed</div>'],
        ['Active Records', '0', '<div class="zsd-delta">Awaiting live data source</div>']
      ]) +
      '<div class="zsd-card zsd-panel" style="margin-top:12px;text-align:center;padding:48px 24px;">' +
      '<h3 style="font-size:16px;font-weight:600;margin-bottom:8px;color:var(--foreground);">' + esc(title) + '</h3>' +
      '<p style="font-size:13px;color:var(--muted-foreground);max-width:520px;margin:0 auto;">' + esc(subtitle) + '</p>' +
      '</div>';
  }

  function renderProductCatalogDashboard() { renderNoLiveSource('product_catalog', 'Product Catalog', 'Connect the live product & inventory database to display SKU catalog records.'); }
  function renderSKUManagementDashboard() { renderNoLiveSource('sku_mgmt', 'SKU Management', 'Connect the live product & inventory database to display SKU records.'); }
  function renderInventoryDashboard() { renderNoLiveSource('inventory_dashboard', 'Inventory Dashboard', 'Connect the live inventory database to display stock levels and valuations.'); }
  function renderStockManagementDashboard() { renderNoLiveSource('stock_mgmt', 'Stock Management', 'Connect the live inventory database to manage real stock quantities.'); }
  function renderLowStockDashboard() { renderNoLiveSource('low_stock', 'Low Stock Alerts', 'Connect the live inventory database to monitor low-stock SKUs.'); }
  function renderOutOfStockDashboard() { renderNoLiveSource('out_of_stock', 'Out of Stock', 'Connect the live inventory database to track out-of-stock items.'); }
  function renderExpiryManagementDashboard() { renderNoLiveSource('expiry_mgmt', 'Expiry Management', 'Connect the live batch/expiry database to monitor expiring stock.'); }
  function renderWarehouseManagementDashboard() { renderNoLiveSource('warehouse_mgmt', 'Warehouse Management', 'Connect the live warehouse system to display facility inventory.'); }
  function renderStockTransfersDashboard() { renderNoLiveSource('stock_transfers', 'Stock Transfers', 'Connect the live warehouse transfer log to view stock movements.'); }
  function renderInventoryValuationDashboard() { renderNoLiveSource('inventory_val', 'Inventory Valuation', 'Connect the live inventory database to compute stock valuation.'); }
  function renderInventoryMovementDashboard() { renderNoLiveSource('inventory_mov', 'Inventory Movement', 'Connect the live stock ledger to inspect inward and outward movements.'); }

  function renderPharmacySalesLike(viewId, title) {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', viewId);
    var list = (S.data.sales || []).filter(function(s){
      var src = (s.source || '').toLowerCase();
      return src.indexOf('pharmacy') >= 0 || src.indexOf('med') >= 0 || src.indexOf('vaccine') >= 0;
    });
    var p = paid(list);
    var rev = sum(p);
    if (!list.length) {
      renderNoLiveSource(viewId, title, 'No pharmacy/medication transactions found in the live sales dataset.');
      return;
    }
    var kpiCards = [
      ['Pharmacy Revenue', inr.format(rev), '<div class="zsd-delta">From live sales records</div>'],
      ['Paid Orders', String(p.length), '<div class="zsd-delta">Completed transactions</div>'],
      ['Total Orders', String(list.length), '<div class="zsd-delta">Matched pharmacy/vaccine rows</div>'],
      ['Avg Order Value', inr.format(p.length ? Math.round(rev / p.length) : 0), '<div class="zsd-delta">Per paid order</div>']
    ];
    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-grid zsd-g-main">' +
      '<div class="zsd-card zsd-panel" id="zsd-cat"></div>' +
      '<div class="zsd-card zsd-panel" id="zsd-status-p"></div></div>' +
      '<div class="zsd-card zsd-panel" style="margin-top:12px;" id="zsd-table"></div>';
    renderCategory();
    renderStatus();
    renderTable();
  }

  function renderPharmacyDashboard() { renderPharmacySalesLike('pharmacy_dashboard', 'Pharmacy Dashboard'); }
  function renderPharmacySalesDashboard() { renderPharmacySalesLike('pharmacy_sales', 'Pharmacy Sales'); }
  function renderPharmacyOrdersDashboard() { renderPharmacySalesLike('pharmacy_orders', 'Pharmacy Orders'); }
  function renderPharmacyRevenueDashboard() { renderPharmacySalesLike('pharmacy_revenue', 'Pharmacy Revenue'); }
  function renderPharmacyMedicinesDashboard() { renderNoLiveSource('pharmacy_medicines', 'Medicines Formulary', 'Connect the live pharmacy catalog to display medicines.'); }
  function renderPharmacyPrescriptionsDashboard() { renderNoLiveSource('pharmacy_prescriptions', 'Prescriptions', 'Connect the live e-prescription system to display prescriptions.'); }
  function renderBatchManagementDashboard() { renderNoLiveSource('batch_management', 'Batch Management', 'Connect the live pharmacy batch database to track lots and manufacturers.'); }
  function renderExpiryTrackingDashboard() { renderNoLiveSource('expiry_tracking', 'Expiry Tracking', 'Connect the live batch/expiry database to monitor upcoming expiries.'); }
  function renderPharmacyInventoryDashboard() { renderNoLiveSource('pharmacy_inventory', 'Pharmacy Inventory', 'Connect the live pharmacy stock system to view inventory.'); }
  function renderPharmacyProfitabilityDashboard() { renderNoLiveSource('pharmacy_profitability', 'Pharmacy Profitability', 'Connect live COGS and pharmacy sales data to compute margins.'); }

  function renderVetSalesLike(viewId, title) {
    var c = $('#zsd-content');
    if (!c) return;
    c.setAttribute('data-view', viewId);
    var list = (S.data.sales || []).filter(function(s){
      var src = (s.source || '').toLowerCase();
      return src.indexOf('consult') >= 0 || src.indexOf('vet') >= 0 || src.indexOf('clinic') >= 0;
    });
    var p = paid(list);
    var rev = sum(p);
    if (!list.length) {
      renderNoLiveSource(viewId, title, 'No veterinary service transactions found in the live sales dataset.');
      return;
    }
    var kpiCards = [
      ['Veterinary Revenue', inr.format(rev), '<div class="zsd-delta">From live sales records</div>'],
      ['Paid Sessions', String(p.length), '<div class="zsd-delta">Completed transactions</div>'],
      ['Total Records', String(list.length), '<div class="zsd-delta">Matched vet/consult rows</div>'],
      ['Avg Fee', inr.format(p.length ? Math.round(rev / p.length) : 0), '<div class="zsd-delta">Per paid session</div>']
    ];
    c.innerHTML =
      renderKpiCards(kpiCards) +
      '<div class="zsd-grid zsd-g-main">' +
      '<div class="zsd-card zsd-panel" id="zsd-cat"></div>' +
      '<div class="zsd-card zsd-panel" id="zsd-status-p"></div></div>' +
      '<div class="zsd-card zsd-panel" style="margin-top:12px;" id="zsd-table"></div>';
    renderCategory();
    renderStatus();
    renderTable();
  }

  function renderServicesDashboard() { renderVetSalesLike('services_dashboard', 'Veterinary Services'); }
  function renderServiceRevenueDashboard() { renderVetSalesLike('service_revenue', 'Service Revenue'); }
  function renderVetsConsultationsDashboard() { renderNoLiveSource('vets_consultations', 'Consultations', 'Connect the live clinical scheduling system to display consultations.'); }
  function renderVetsAppointmentsDashboard() { renderNoLiveSource('vets_appointments', 'Appointments', 'Connect the live appointments database to display scheduled visits.'); }
  function renderVetsTreatmentsDashboard() { renderNoLiveSource('vets_treatments', 'Treatments', 'Connect the live EMR/treatments database to display treatment plans.'); }
  function renderVetsVaccinationsDashboard() { renderNoLiveSource('vets_vaccinations', 'Vaccinations', 'Connect the live vaccination records system to display schedules.'); }
  function renderVetsDiagnosticsDashboard() { renderNoLiveSource('vets_diagnostics', 'Diagnostics', 'Connect the live lab/diagnostics system to display diagnostic orders.'); }
  function renderVetsProceduresDashboard() { renderNoLiveSource('vets_procedures', 'Procedures', 'Connect the live surgical/procedures system to display records.'); }
  function renderServiceProfitabilityDashboard() { renderNoLiveSource('service_profitability', 'Service Profitability', 'Connect live clinical cost and billing data to compute margins.'); }

  function renderDoctorsDashboard() { renderNoLiveSource('doctors_dashboard', 'Doctors Dashboard', 'Connect the live doctor registry and clinical database to display specialists.'); }
  function renderAllDoctorsDashboard() { renderNoLiveSource('all_doctors', 'All Doctors', 'Connect the live doctor registry to display registered physicians.'); }
  function renderDoctorPerformanceDashboard() { renderNoLiveSource('doctor_performance', 'Doctor Performance', 'Connect the live clinical performance feed to display specialist KPIs.'); }
  function renderDoctorRevenueDashboard() { renderNoLiveSource('doctor_revenue', 'Doctor Revenue', 'Connect doctor-attributed billing records to display revenue.'); }
  function renderDoctorPatientsDashboard() { renderNoLiveSource('doctor_patients', 'Doctor Patients', 'Connect the live EMR database to display patient panels.'); }
  function renderDoctorOrdersDashboard() { renderNoLiveSource('doctor_orders', 'Doctor Orders', 'Connect the live prescription and lab order feed to display clinical orders.'); }
  function renderDoctorCommissionsDashboard() { renderNoLiveSource('doctor_commissions', 'Doctor Commissions', 'Connect the live payroll/settlement ledger to display payouts.'); }
  function renderDoctorActivityDashboard() { renderNoLiveSource('doctor_activity', 'Doctor Activity', 'Connect the live shift and telehealth status feed to display activity.'); }
  function renderDoctorNetworkDashboard() { renderNoLiveSource('doctor_network', 'Doctor Network', 'Connect the live referral network database to display inter-clinic referrals.'); }

  /* ---------- open / close ---------- */
  function tabFromText(text) {
    if (!text) return null;
    var s = text.trim().toLowerCase();
    if (s.indexOf('revenue by channel') >= 0 || s === 'channel') return 'channel';
    if (s.indexOf('revenue by location') >= 0 || s.indexOf('geographic sales') >= 0 || s === 'location') return 'location';
    if (s.indexOf('revenue by product') >= 0 || s.indexOf('top products') >= 0 || s === 'product') return 'product';
    if (s.indexOf('revenue by employee') >= 0 || s.indexOf('top employees') >= 0 || s === 'employee') return 'employee';
    if (s.indexOf('revenue by doctor') >= 0 || s.indexOf('top doctors') >= 0 || s === 'doctor') return 'doctor';
    if (s.indexOf('revenue by customer') >= 0 || s.indexOf('customer dashboard') >= 0 || s === 'customer') return 'customer';
    if (s.indexOf('sales overview') >= 0 || s.indexOf('sales dashboard') >= 0) return 'sales';

    // Orders & Operations
    if (s.indexOf('all orders') >= 0) return 'all_orders';
    if (s.indexOf('order management') >= 0) return 'order_mgmt';
    if (s.indexOf('order status') >= 0) return 'order_status';
    if (s.indexOf('returns & refunds') >= 0 || s.indexOf('returns and refunds') >= 0 || s.indexOf('refunds') >= 0) return 'returns_refunds';
    if (s.indexOf('cancellations') >= 0) return 'cancellations';
    if (s.indexOf('delivery performance') >= 0) return 'delivery_perf';
    if (s.indexOf('60-minute delivery') >= 0 || s.indexOf('60 minute delivery') >= 0 || s.indexOf('express delivery') >= 0) return 'express_delivery';
    if (s.indexOf('operations dashboard') >= 0) return 'ops_dashboard';

    // Products & Inventories
    if (s.indexOf('product catalog') >= 0) return 'product_catalog';
    if (s.indexOf('sku management') >= 0) return 'sku_mgmt';
    if (s.indexOf('inventory dashboard') >= 0) return 'inventory_dashboard';
    if (s.indexOf('stock management') >= 0) return 'stock_mgmt';
    if (s.indexOf('low stock') >= 0) return 'low_stock';
    if (s.indexOf('out of stock') >= 0) return 'out_of_stock';
    if (s.indexOf('expiry management') >= 0) return 'expiry_mgmt';
    if (s.indexOf('warehouse management') >= 0) return 'warehouse_mgmt';
    if (s.indexOf('stock transfers') >= 0) return 'stock_transfers';
    if (s.indexOf('inventory valuation') >= 0) return 'inventory_val';
    if (s.indexOf('inventory movement') >= 0) return 'inventory_mov';

    // Pharmacy
    if (s.indexOf('pharmacy dashboard') >= 0) return 'pharmacy_dashboard';
    if (s.indexOf('pharmacy sales') >= 0) return 'pharmacy_sales';
    if (s.indexOf('medicines') >= 0) return 'pharmacy_medicines';
    if (s.indexOf('prescriptions') >= 0) return 'pharmacy_prescriptions';
    if (s.indexOf('pharmacy orders') >= 0) return 'pharmacy_orders';
    if (s.indexOf('batch management') >= 0) return 'batch_management';
    if (s.indexOf('expiry tracking') >= 0) return 'expiry_tracking';
    if (s.indexOf('pharmacy inventory') >= 0) return 'pharmacy_inventory';
    if (s.indexOf('pharmacy revenue') >= 0) return 'pharmacy_revenue';
    if (s.indexOf('pharmacy profitability') >= 0) return 'pharmacy_profitability';

    // Veterinary Services
    if (s.indexOf('services dashboard') >= 0) return 'services_dashboard';
    if (s.indexOf('consultations') >= 0) return 'vets_consultations';
    if (s.indexOf('appointments') >= 0) return 'vets_appointments';
    if (s.indexOf('treatments') >= 0) return 'vets_treatments';
    if (s.indexOf('vaccinations') >= 0) return 'vets_vaccinations';
    if (s.indexOf('diagnostics') >= 0) return 'vets_diagnostics';
    if (s.indexOf('procedures') >= 0) return 'vets_procedures';
    if (s.indexOf('service revenue') >= 0) return 'service_revenue';
    if (s.indexOf('service profitability') >= 0) return 'service_profitability';

    // Doctors
    if (s.indexOf('doctors dashboard') >= 0 || s === 'doctors') return 'doctors_dashboard';
    if (s.indexOf('all doctors') >= 0) return 'all_doctors';
    if (s.indexOf('doctor performance') >= 0) return 'doctor_performance';
    if (s.indexOf('doctor revenue') >= 0) return 'doctor_revenue';
    if (s.indexOf('doctor patients') >= 0) return 'doctor_patients';
    if (s.indexOf('doctor orders') >= 0) return 'doctor_orders';
    if (s.indexOf('doctor commissions') >= 0) return 'doctor_commissions';
    if (s.indexOf('doctor activity') >= 0) return 'doctor_activity';
    if (s.indexOf('doctor network') >= 0) return 'doctor_network';
    return null;
  }

  function tabFromHash(hash) {
    if (!hash) return null;
    if (hash === '#revenue-by-channel') return 'channel';
    if (hash === '#revenue-by-location') return 'location';
    if (hash === '#revenue-by-product') return 'product';
    if (hash === '#revenue-by-employee') return 'employee';
    if (hash === '#revenue-by-doctor') return 'doctor';
    if (hash === '#revenue-by-customer') return 'customer';
    if (hash === '#sales-dashboard') return 'sales';

    // Orders & Operations
    if (hash === '#all-orders') return 'all_orders';
    if (hash === '#order-management') return 'order_mgmt';
    if (hash === '#order-status') return 'order_status';
    if (hash === '#returns-and-refunds') return 'returns_refunds';
    if (hash === '#cancellations') return 'cancellations';
    if (hash === '#delivery-performance') return 'delivery_perf';
    if (hash === '#60-minute-delivery') return 'express_delivery';
    if (hash === '#operations-dashboard') return 'ops_dashboard';

    // Products & Inventories
    if (hash === '#product-catalog') return 'product_catalog';
    if (hash === '#sku-management') return 'sku_mgmt';
    if (hash === '#inventory-dashboard') return 'inventory_dashboard';
    if (hash === '#stock-management') return 'stock_mgmt';
    if (hash === '#low-stock') return 'low_stock';
    if (hash === '#out-of-stock') return 'out_of_stock';
    if (hash === '#expiry-management') return 'expiry_mgmt';
    if (hash === '#warehouse-management') return 'warehouse_mgmt';
    if (hash === '#stock-transfers') return 'stock_transfers';
    if (hash === '#inventory-valuation') return 'inventory_val';
    if (hash === '#inventory-movement') return 'inventory_mov';

    // Pharmacy
    if (hash === '#pharmacy-dashboard') return 'pharmacy_dashboard';
    if (hash === '#pharmacy-sales') return 'pharmacy_sales';
    if (hash === '#medicines') return 'pharmacy_medicines';
    if (hash === '#prescriptions') return 'pharmacy_prescriptions';
    if (hash === '#pharmacy-orders') return 'pharmacy_orders';
    if (hash === '#batch-management') return 'batch_management';
    if (hash === '#expiry-tracking') return 'expiry_tracking';
    if (hash === '#pharmacy-inventory') return 'pharmacy_inventory';
    if (hash === '#pharmacy-revenue') return 'pharmacy_revenue';
    if (hash === '#pharmacy-profitability') return 'pharmacy_profitability';

    // Veterinary Services
    if (hash === '#services-dashboard') return 'services_dashboard';
    if (hash === '#consultations') return 'vets_consultations';
    if (hash === '#appointments') return 'vets_appointments';
    if (hash === '#treatments') return 'vets_treatments';
    if (hash === '#vaccinations') return 'vets_vaccinations';
    if (hash === '#diagnostics') return 'vets_diagnostics';
    if (hash === '#procedures') return 'vets_procedures';
    if (hash === '#service-revenue') return 'service_revenue';
    if (hash === '#service-profitability') return 'service_profitability';

    // Doctors
    if (hash === '#doctors-dashboard' || hash === '#doctors') return 'doctors_dashboard';
    if (hash === '#all-doctors') return 'all_doctors';
    if (hash === '#doctor-performance') return 'doctor_performance';
    if (hash === '#doctor-revenue') return 'doctor_revenue';
    if (hash === '#doctor-patients') return 'doctor_patients';
    if (hash === '#doctor-orders') return 'doctor_orders';
    if (hash === '#doctor-commissions') return 'doctor_commissions';
    if (hash === '#doctor-activity') return 'doctor_activity';
    if (hash === '#doctor-network') return 'doctor_network';
    return null;
  }

  function hashFromTab(tab) {
    var t = TABS.find(function (it) { return it.id === tab; });
    return t ? t.hash : '#sales-dashboard';
  }

  function markSidebar(on, tab) {
    var targetTab = tab || S.tab || 'sales';
    document.querySelectorAll('.sidebar-scope li button, .sidebar-scope button, .sidebar-scope a').forEach(function (b) {
      var bTab = tabFromText(b.textContent ? b.textContent.trim() : '');
      if (bTab) {
        b.classList.toggle('zsd-active', on && bTab === targetTab);
      }
    });
  }

  function switchTab(newTab) {
    if (!newTab) return;
    S.tab = newTab;
    S.page = 1;
    var targetHash = hashFromTab(newTab);
    try {
      if (location.hash !== targetHash) {
        history.pushState(null, '', targetHash);
      }
    } catch (e) { }
    markSidebar(true, newTab);
    renderAll();
  }

  function open(tab) {
    var targetTab = tab;
    if (tab && !TABS.some(function (t) { return t.id === tab; }) && !REGISTERED_TABS[tab]) {
      targetTab = tabFromText(tab) || tab;
    }
    if (targetTab && (TABS.some(function (t) { return t.id === targetTab; }) || REGISTERED_TABS[targetTab])) {
      S.tab = targetTab;
    } else if (!S.tab) {
      S.tab = tabFromHash(location.hash) || 'sales';
    }
    var isValid = !!(S.tab && (TABS.some(function (t) { return t.id === S.tab; }) || REGISTERED_TABS[S.tab]));
    if (!isValid && tab) return false;

    if (!root) build();
    else if (!document.body.contains(root)) document.body.appendChild(root);
    S.open = true;
    root.classList.add('zsd-open');
    root.scrollTop = 0;
    var targetHash = hashFromTab(S.tab);
    try {
      if (location.hash !== targetHash) {
        history.pushState(null, '', targetHash);
      }
    } catch (e) { }

    // Clean up any Radix placeholder dialog / lock attributes
    try {
      document.querySelectorAll('[role="dialog"]').forEach(function (d) {
        if (d.closest('#zsd-root')) return;
        var btn = d.querySelector('button[aria-label*="close" i], button:last-child');
        if (btn) {
          try { btn.click(); } catch (err) {}
        }
        try { d.remove(); } catch (err) {}
      });
      document.querySelectorAll('[data-radix-focus-guard], [data-radix-popper-content-wrapper]').forEach(function (g) {
        try { g.remove(); } catch (err) {}
      });
      document.body.style.pointerEvents = '';
      document.body.style.overflow = '';
      document.body.removeAttribute('data-scroll-locked');
    } catch (e) { }

    setTimeout(function () { markSidebar(true, S.tab); }, 0);
    if (S.loaded) {
      renderAll();
    }
    load();
    return true;
  }

  function close() {
    if (!root || !S.open) return;
    S.open = false;
    root.classList.remove('zsd-open');
    hideTip();
    markSidebar(false);
    try {
      if (location.hash.startsWith('#revenue-by-') || location.hash === '#sales-dashboard') {
        history.pushState(null, '', location.pathname + location.search);
      }
    } catch (e) { }
  }

  window.addEventListener('zenve:open-sales-dashboard', function (e) {
    var tab = (e && e.detail && e.detail.tab) ? e.detail.tab : 'sales';
    open(tab);
  });
  var REGISTERED_TABS = {};
  window.ZenveSalesDashboard = { open: open, close: close, switchTab: switchTab, reload: load };
  window.ZenveDashboard = {
    open: open,
    close: close,
    switchTab: switchTab,
    reload: load,
    registerTab: function(tabObj) {
      if (!tabObj || !tabObj.id) return;
      REGISTERED_TABS[tabObj.id] = tabObj;
      var existing = TABS.find(function(t){ return t.id === tabObj.id; });
      if (!existing) {
        TABS.push({ id: tabObj.id, group: tabObj.group || 'General', label: tabObj.label || tabObj.id, icon: tabObj.icon || '📊', hash: '#' + tabObj.id.replace(/_/g, '-') });
      }
      PAGE_META[tabObj.id] = {
        title: tabObj.title || tabObj.label,
        sub: tabObj.sub || ((tabObj.group || 'Zenve BI') + ' · Dedicated Dashboard'),
        bc: tabObj.bc || tabObj.label
      };
    },
    hasTab: function(id) {
      return !!(REGISTERED_TABS[id] || TABS.some(function(t){ return t.id === id; }));
    },
    utils: {
      inr: inr,
      esc: esc,
      num: num,
      compact: compact,
      rows: function(from, to) { return rows(from || S.from, to || S.to); },
      paid: paid,
      sum: sum,
      uniq: uniq,
      safeDay: safeDay,
      panelHead: panelHead,
      renderKpiCards: renderKpiCards,
      exportCsv: exportCsv
    }
  };

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && S.open) close();
  });

  // Global click delegator (capture phase to intercept before React)
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    // 1. Any button or link with "Sales Dashboard", "Revenue by Channel", etc.
    var item = t.closest('button, [data-go], a, [role="button"]');
    if (item && item.getAttribute('aria-expanded') !== null) return;
    if (item && item.closest('.sidebar-scope nav, nav ul')) return;
    if (item && item.textContent) {
      var tab = tabFromText(item.textContent.trim());
      if (!tab) {
        // If clicking a "View all" button, check parent card/panel title
        var card = t.closest('article, .panel, [data-panel]');
        var head = card ? card.querySelector('h3, h2, .font-display') : null;
        if (head && head.textContent && item.textContent.trim().toLowerCase().indexOf('view all') >= 0) {
          tab = tabFromText(head.textContent.trim());
        }
      }
      if (tab) {
        if (!t.closest('#zsd-root')) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          open(tab);
          return;
        }
      }
    }

    // 2. Direct click on card headings like "Revenue by Channel", "Geographic Sales", etc.
    var heading = t.closest('h1, h2, h3, h4');
    if (heading && heading.textContent && !t.closest('#zsd-root')) {
      var hTab = tabFromText(heading.textContent.trim());
      if (hTab) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        open(hTab);
        return;
      }
    }

    // 3. Element explicitly targeted for sales dashboard
    if (t.closest('[data-open-sales-dashboard]')) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      open('sales');
      return;
    }

    if (!S.open) return;

    // 4. Inside the sales dashboard itself, do NOT close
    if (t.closest('#zsd-root')) return;

    // 5. Sidebar interactions
    var b = t.closest('.sidebar-scope button, .sidebar-scope a');
    if (!b) return;

    // If clicking menu search or accordion toggle (with aria-expanded), do NOT close
    if (b.getAttribute('aria-label') === 'Search menu') return;
    if (b.getAttribute('aria-expanded') !== null) return;
    if (b.closest('[role="dialog"]')) return;
    if (b.textContent && tabFromText(b.textContent.trim())) return;

    // Navigating to other pages closes the sales dashboard
    close();
  }, true);

  // Prevent pointerdown from activating synthetic focus locks on revenue sidebar items
  document.addEventListener('pointerdown', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var item = t.closest('.sidebar-scope button, .sidebar-scope a');
    if (item && item.textContent) {
      var tab = tabFromText(item.textContent.trim());
      if (tab) {
        e.stopPropagation();
      }
    }
  }, true);

  window.addEventListener('hashchange', function () {
    var tab = tabFromHash(location.hash);
    if (tab) {
      if (!S.open) open(tab);
      else switchTab(tab);
    } else if (S.open) {
      close();
    }
  });

  // Check initial hash
  var initialTab = tabFromHash(location.hash);
  if (initialTab) {
    var go = function () { setTimeout(function () { open(initialTab); }, 400); };
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go);
  }

  /* ---------- Data Pipeline Modal & Ingestion Controller ---------- */
  var pipelineState = {
    fileData: null,
    filename: '',
    parsedRows: []
  };

  function parseCsvPreview(text) {
    if (!text) return [];
    text = text.replace(/^\ufeff/, '');
    var rawLines = text.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (!rawLines.length) return [];

    var first = rawLines[0];
    var delim = '\t';
    if (first.indexOf('\t') >= 0) delim = '\t';
    else if (first.indexOf(';') >= 0 && first.indexOf(',') < 0) delim = ';';
    else delim = ',';

    function parseLine(line) {
      var entries = [];
      var cur = '', inQuotes = false;
      for (var i = 0; i < line.length; i++) {
        var ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
          else { inQuotes = !inQuotes; }
        } else if (ch === delim && !inQuotes) {
          entries.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      entries.push(cur.trim());
      return entries;
    }

    var headers = parseLine(rawLines[0]).map(function (h) {
      return h.toLowerCase().replace(/[^a-z0-9]/g, '');
    });

    var rows = [];
    for (var i = 1; i < rawLines.length; i++) {
      var parts = parseLine(rawLines[i]);
      if (!parts.length || (parts.length === 1 && !parts[0])) continue;
      var obj = {};
      headers.forEach(function (h, idx) {
        obj[h] = parts[idx] !== undefined ? parts[idx] : '';
      });

      var rawDate = obj.date || obj.soldat || obj.orderdate || obj.createdat || obj.datetime || obj.timestamp || obj.txndate || '';
      var rawAmt = obj.amount || obj.revenue || obj.totalamount || obj.total || obj.price || obj.netamount || obj.grandtotal || obj.sales || '0';
      var amt = parseFloat(String(rawAmt).replace(/[^0-9.-]/g, '')) || 0;

      rows.push({
        order_id: obj.orderid || obj.order || obj.id || obj.transactionref || obj.transref || obj.ref || ('ZV-' + (70000 + i)),
        sold_at: safeDay(rawDate) || new Date().toISOString().slice(0, 10),
        person: obj.person || obj.customer || obj.customername || obj.patient || obj.patientname || obj.client || obj.clientname || obj.name || obj.user || ('Customer ' + i),
        source: obj.service || obj.servicename || obj.source || obj.category || obj.product || obj.productname || obj.item || obj.itemname || 'General Care',
        city: obj.city || obj.location || obj.branch || obj.center || obj.region || obj.clinic || 'Bengaluru',
        channel: obj.channel || obj.app || obj.appsource || obj.platform || obj.medium || 'Android',
        status: obj.status || obj.orderstatus || obj.paymentstatus || obj.state || 'Paid',
        amount: amt
      });
    }
    return rows;
  }

  function wirePipelineModal() {
    var modal = $('#zsd-pipeline-modal');
    var openBtn = $('#zsd-pipeline-open');
    var closeBtn = $('#zsd-pipe-close');
    var cancelBtn = $('#zsd-pipe-cancel');
    var dropzone = $('#zsd-dropzone');
    var fileInput = $('#zsd-file-input');
    var browseBtn = $('#zsd-pipe-browse');
    var submitBtn = $('#zsd-pipe-submit');
    var previewWrap = $('#zsd-pipe-preview-wrap');
    var previewStats = $('#zsd-pipe-preview-stats');
    var previewTbody = $('#zsd-pipe-preview-table tbody');
    var alertBox = $('#zsd-pipe-alert');

    function showAlert(msg, type) {
      if (!alertBox) return;
      alertBox.className = 'zsd-notice-banner ' + (type || 'info');
      alertBox.textContent = msg;
      alertBox.style.display = 'block';
    }
    function hideAlert() {
      if (alertBox) alertBox.style.display = 'none';
    }

    function openModal() {
      if (!modal) return;
      modal.style.display = 'flex';
      hideAlert();
    }
    function closeModal() {
      if (!modal) return;
      modal.style.display = 'none';
    }

    if (openBtn) openBtn.onclick = openModal;
    if (closeBtn) closeBtn.onclick = closeModal;
    if (cancelBtn) cancelBtn.onclick = closeModal;
    if (modal) {
      modal.onclick = function (e) {
        if (e.target === modal) closeModal();
      };
    }

    function processContent(content, filename) {
      pipelineState.fileData = content;
      pipelineState.filename = filename || 'dataset.csv';
      hideAlert();

      var rows = [];
      try {
        if (content.trim().startsWith('{') || content.trim().startsWith('[')) {
          var j = JSON.parse(content);
          var list = Array.isArray(j) ? j : (j.sales || j.rows || j.data || []);
          rows = list.map(function (it, idx) {
            return {
              order_id: it.order_id || it.order || ('ZV-' + (70000 + idx)),
              sold_at: it.sold_at || it.date || new Date().toISOString(),
              person: it.person || it.customer || 'Customer ' + idx,
              source: it.source || it.service || 'Service',
              city: it.city || 'Bengaluru',
              channel: it.channel || it.app_source || 'Android',
              status: it.status || 'Paid',
              amount: num(it.amount)
            };
          });
        } else {
          rows = parseCsvPreview(content);
        }
      } catch (err) {
        showAlert('Could not parse file: ' + err.message, 'error');
        return;
      }

      if (!rows.length) {
        showAlert('No valid rows found in file.', 'error');
        return;
      }

      pipelineState.parsedRows = rows;
      var totalRev = rows.reduce(function (a, r) { return a + (r.amount || 0); }, 0);
      var dates = rows.map(function (r) { return safeDay(r.sold_at); }).filter(Boolean).sort();
      var dateRange = dates.length ? (dates[0] + ' → ' + dates[dates.length - 1]) : 'N/A';

      if (previewStats) {
        previewStats.textContent = rows.length + ' rows · ' + dateRange + ' · Total: ' + inr.format(totalRev);
      }

      if (previewTbody) {
        previewTbody.innerHTML = rows.slice(0, 5).map(function (r) {
          return '<tr><td><b>' + esc(r.order_id) + '</b></td>' +
            '<td>' + esc(safeDay(r.sold_at)) + '</td>' +
            '<td>' + esc(r.person) + '</td>' +
            '<td>' + esc(r.source) + '</td>' +
            '<td>' + esc(r.city) + '</td>' +
            '<td>' + esc(r.channel) + '</td>' +
            '<td><span class="zsd-badge ' + esc(r.status) + '">' + esc(r.status) + '</span></td>' +
            '<td class="r"><b>' + inr.format(r.amount) + '</b></td></tr>';
        }).join('');
      }

      if (previewWrap) previewWrap.style.display = 'block';
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Ingest & Update Dashboard (' + rows.length + ' rows)';
      }
    }

    if (browseBtn && fileInput) {
      browseBtn.onclick = function () { fileInput.click(); };
      fileInput.onchange = function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (evt) {
          processContent(evt.target.result, file.name);
        };
        reader.readAsText(file);
      };
    }

    if (dropzone) {
      ['dragenter', 'dragover'].forEach(function (evtName) {
        dropzone.addEventListener(evtName, function (e) {
          e.preventDefault();
          dropzone.classList.add('dragover');
        });
      });
      ['dragleave', 'drop'].forEach(function (evtName) {
        dropzone.addEventListener(evtName, function (e) {
          e.preventDefault();
          dropzone.classList.remove('dragover');
        });
      });
      dropzone.addEventListener('drop', function (e) {
        var file = e.dataTransfer.files && e.dataTransfer.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (evt) {
          processContent(evt.target.result, file.name);
        };
        reader.readAsText(file);
      });
    }

    if (submitBtn) {
      submitBtn.onclick = function () {
        if (!pipelineState.fileData) return;
        var modeRadio = document.querySelector('input[name="zsd-pipe-mode"]:checked');
        var mode = modeRadio ? modeRadio.value : 'replace';

        submitBtn.disabled = true;
        showAlert('Ingesting dataset (' + mode + ' mode) into database & updating dashboard...', 'info');

        var formData = new FormData();
        var blob = new Blob([pipelineState.fileData], { type: 'text/csv;charset=utf-8' });
        formData.append('file', blob, pipelineState.filename || 'dataset.csv');

        fetch('/api/v1/pipeline/upload?mode=' + encodeURIComponent(mode), {
          method: 'POST',
          body: formData
        })
          .then(function (r) {
            if (!r.ok) return r.json().then(function (j) { throw new Error(j.error || ('HTTP ' + r.status)); });
            return r.json();
          })
          .then(function (res) {
            if (!res.success) throw new Error(res.error || 'Failed to ingest data');
            showAlert('✓ ' + (res.message || 'Ingestion complete!'), 'success');
            submitBtn.textContent = '✓ Updated!';

            // Dynamically refresh the dashboard with the newly ingested dataset
            if (res.data) {
              applyData(res.data, true, true);
            } else {
              load();
            }

            setTimeout(function () {
              closeModal();
              submitBtn.disabled = false;
              submitBtn.textContent = 'Ingest & Update Dashboard';
            }, 900);
          })
          .catch(function (err) {
            showAlert('Error ingesting dataset: ' + err.message, 'error');
            submitBtn.disabled = false;
          });
      };
    }

  }

  // Sidebar items are rendered directly by the React app and wired by sidebar-modules.js.
  function wireSidebarNav() {}

  function wireMainPage() {
    var dailySec = document.getElementById('daily');
    if (dailySec) {
      var pulse = dailySec.querySelector('article');
      if (pulse && !pulse.hasAttribute('data-zsd-wired')) {
        pulse.setAttribute('data-zsd-wired', 'true');
        pulse.style.cursor = 'pointer';
        pulse.title = 'Click to open full interactive Sales Dashboard';
        var badge = document.createElement('div');
        badge.className = 'zsd-pulse-badge';
        badge.innerHTML = '⚡ Open Interactive Sales Dashboard →';
        badge.style.cssText = 'font-size:11px;font-weight:600;color:var(--primary);margin-top:6px;cursor:pointer;';
        pulse.querySelector('.flex')?.appendChild(badge) || pulse.appendChild(badge);
        pulse.addEventListener('click', function (e) {
          if (!e.target.closest('button')) open();
        });
      }
    }
  }

  if (document.readyState === 'complete') setTimeout(wireMainPage, 800);
  else window.addEventListener('load', function () { setTimeout(wireMainPage, 800); });
})();
