/* Zenve Fashion — Live DB-Backed Dashboard Suite (9 Categories + Sub-Views)
   ZERO mock/fake data: every metric queries /api/v1/fashion/* directly from the
   connected Fashion Django database schema (33 tables). */
(function () {
  'use strict';

  var ENDPOINT_MAP = {
    fashion_dashboard: '/api/v1/fashion/overview',
    fashion_products: '/api/v1/fashion/products',
    fashion_orders: '/api/v1/fashion/orders',
    fashion_customers: '/api/v1/fashion/customers',
    fashion_inventory: '/api/v1/fashion/inventory',
    fashion_showrooms: '/api/v1/fashion/showrooms',
    online_fashion_sales: '/api/v1/fashion/online-sales',
    fashion_revenue: '/api/v1/fashion/revenue',
    fashion_profitability: '/api/v1/fashion/profitability',
    fashion_designers: '/api/v1/fashion/designers',
    fashion_credits: '/api/v1/fashion/credits',
    fashion_returns: '/api/v1/fashion/returns',
    fashion_shipments: '/api/v1/fashion/shipments',
    fashion_payments: '/api/v1/fashion/payments',
    fashion_intent: '/api/v1/fashion/intent',
    fashion_ops: '/api/v1/fashion/ops',
    fashion_employees: '/api/v1/fashion/employees',
    fashion_status: '/api/v1/fashion/status'
  };

  var SUITE_NAV = [
    { id: 'fashion_dashboard', label: 'Overview' },
    { id: 'fashion_products', label: 'Products' },
    { id: 'fashion_orders', label: 'Orders' },
    { id: 'fashion_returns', label: 'Returns' },
    { id: 'fashion_shipments', label: 'Shipments' },
    { id: 'fashion_payments', label: 'Payments' },
    { id: 'fashion_customers', label: 'Customers' },
    { id: 'fashion_intent', label: 'Cart & Wishlist' },
    { id: 'fashion_inventory', label: 'Inventory' },
    { id: 'fashion_showrooms', label: 'Showrooms' },
    { id: 'online_fashion_sales', label: 'Online Sales' },
    { id: 'fashion_revenue', label: 'Revenue' },
    { id: 'fashion_profitability', label: 'Profitability' },
    { id: 'fashion_designers', label: 'Designers & KYC' },
    { id: 'fashion_credits', label: 'Credits & Plans' },
    { id: 'fashion_ops', label: 'Media & Email Ops' },
    { id: 'fashion_employees', label: 'Staff' },
    { id: 'fashion_status', label: 'DB Schema (33)' }
  ];

  function renderSuiteNav(activeId) {
    return '<div class="zf-suite-nav" style="display:flex;flex-wrap:wrap;gap:5px;padding:8px 10px;margin-bottom:12px;border-radius:9px;background:rgba(15,23,42,0.035);border:1px solid rgba(148,163,184,0.22);">' +
      SUITE_NAV.map(function (item) {
        var active = item.id === activeId;
        var st = active
          ? 'background:#0f172a;color:#ffffff;border-color:#0f172a;'
          : 'background:#ffffff;color:#334155;border-color:rgba(148,163,184,0.35);';
        return '<button type="button" data-zf-nav="' + item.id + '" style="cursor:pointer;padding:4px 9px;border-radius:999px;font-size:11.5px;font-weight:' + (active ? '700' : '500') + ';border:1px solid;transition:all .12s;' + st + '">' + esc(item.label) + '</button>';
      }).join('') +
      '</div>';
  }

  function wireSuiteNav(container) {
    container.querySelectorAll('[data-zf-nav]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-zf-nav');
        if (window.ZenveDashboard && window.ZenveDashboard.open && id) {
          window.ZenveDashboard.open(id);
        }
      };
    });
  }

  function inr(n) {
    var v = Number(n) || 0;
    try {
      return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v);
    } catch (e) {
      return '₹' + Math.round(v).toLocaleString('en-IN');
    }
  }
  function num(n) { return (Number(n) || 0).toLocaleString('en-IN'); }
  function pct(n) { return (Number(n) || 0).toFixed(1) + '%'; }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function downloadCsv(filename, headers, rows) {
    var lines = [headers.map(function (h) { return '"' + String(h).replace(/"/g, '""') + '"'; }).join(',')];
    (rows || []).forEach(function (r) {
      lines.push(r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(','));
    });
    var blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 200);
  }

  function badgeHtml(text) {
    var t = String(text || '—');
    var l = t.toLowerCase();
    var cls = 'background:rgba(100,116,139,0.14);color:#475569;';
    if (/paid|captured|completed|delivered|verified|healthy|active|live|confirmed|settled|reconciled|approved|signed|yes|true/.test(l)) {
      cls = 'background:rgba(16,185,129,0.14);color:#047857;';
    } else if (/pending|open|requested|in_review|low stock|scheduled|processing|in_transit|shipped|packed|partial/.test(l)) {
      cls = 'background:rgba(245,158,11,0.16);color:#b45309;';
    } else if (/fail|cancel|out of stock|reject|error|refund|reversal|no_show|no-show|inactive|damaged/.test(l)) {
      cls = 'background:rgba(239,68,68,0.14);color:#b91c1c;';
    }
    return '<span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;white-space:nowrap;' + cls + '">' + esc(t) + '</span>';
  }

  function hBarChart(title, items, fmtVal) {
    items = (items || []).filter(function (x) { return Number(x.value) > 0; });
    if (!items.length) {
      return '<div class="zsd-card zsd-panel" style="padding:16px;"><div style="font-weight:600;font-size:13px;margin-bottom:8px;">' + esc(title) + '</div>' +
        '<div style="color:var(--muted-foreground);font-size:12px;padding:18px 0;text-align:center;">No records in selected range</div></div>';
    }
    var max = items.reduce(function (m, x) { return Math.max(m, Number(x.value) || 0); }, 0) || 1;
    var rows = items.slice(0, 8).map(function (it) {
      var w = Math.max(2, Math.round(((Number(it.value) || 0) / max) * 100));
      return '<div style="margin-bottom:8px;">' +
        '<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px;gap:8px;">' +
        '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--foreground);">' + esc(it.label) + '</span>' +
        '<strong style="white-space:nowrap;font-family:var(--font-mono,monospace);font-size:11.5px;">' + esc(fmtVal ? fmtVal(it.value) : num(it.value)) + '</strong></div>' +
        '<div style="height:7px;border-radius:999px;background:rgba(148,163,184,0.18);overflow:hidden;">' +
        '<div style="height:100%;width:' + w + '%;border-radius:999px;background:linear-gradient(90deg,#0f172a,#2563eb);"></div></div></div>';
    }).join('');
    return '<div class="zsd-card zsd-panel" style="padding:16px;"><div style="font-weight:600;font-size:13px;margin-bottom:12px;">' + esc(title) + '</div>' + rows + '</div>';
  }

  function trendChart(title, points, fmtVal) {
    points = points || [];
    if (!points.length) {
      return '<div class="zsd-card zsd-panel" style="padding:16px;"><div style="font-weight:600;font-size:13px;margin-bottom:8px;">' + esc(title) + '</div>' +
        '<div style="color:var(--muted-foreground);font-size:12px;padding:24px 0;text-align:center;">No daily trend data in selected range</div></div>';
    }
    var W = 680, H = 170, padL = 56, padR = 14, padT = 14, padB = 26;
    var vals = points.map(function (p) { return Number(p.gmv) || 0; });
    var max = Math.max.apply(null, vals.concat([1]));
    var stepX = points.length > 1 ? (W - padL - padR) / (points.length - 1) : 0;
    var pts = points.map(function (p, i) {
      var x = padL + (points.length > 1 ? i * stepX : (W - padL - padR) / 2);
      var y = padT + (H - padT - padB) * (1 - (Number(p.gmv) || 0) / max);
      return [x, y, p];
    });
    var linePath = pts.map(function (p, i) { return (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var areaPath = linePath + ' L' + pts[pts.length - 1][0].toFixed(1) + ',' + (H - padB) + ' L' + pts[0][0].toFixed(1) + ',' + (H - padB) + ' Z';
    var circles = pts.length <= 40 ? pts.map(function (p) {
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3" fill="#2563eb"><title>' + esc(p[2].date + ': ' + (fmtVal ? fmtVal(p[2].gmv) : p[2].gmv)) + '</title></circle>';
    }).join('') : '';
    var firstDate = points[0].date || '';
    var lastDate = points[points.length - 1].date || '';
    return '<div class="zsd-card zsd-panel" style="padding:16px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
      '<div style="font-weight:600;font-size:13px;">' + esc(title) + '</div>' +
      '<div style="font-size:11px;color:var(--muted-foreground);">' + esc(firstDate) + (lastDate && lastDate !== firstDate ? ' → ' + esc(lastDate) : '') + '</div></div>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block;">' +
      '<line x1="' + padL + '" y1="' + padT + '" x2="' + (W - padR) + '" y2="' + padT + '" stroke="rgba(148,163,184,0.22)" stroke-dasharray="3,3"/>' +
      '<line x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - padR) + '" y2="' + (H - padB) + '" stroke="rgba(148,163,184,0.35)"/>' +
      '<text x="' + (padL - 6) + '" y="' + (padT + 4) + '" font-size="10" fill="#64748b" text-anchor="end">' + esc(fmtVal ? fmtVal(max) : num(max)) + '</text>' +
      '<text x="' + (padL - 6) + '" y="' + (H - padB + 3) + '" font-size="10" fill="#64748b" text-anchor="end">0</text>' +
      (pts.length > 1 ? '<path d="' + areaPath + '" fill="rgba(37,99,235,0.12)"/><path d="' + linePath + '" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linejoin="round"/>' : '') +
      circles +
      '<text x="' + padL + '" y="' + (H - 6) + '" font-size="10" fill="#64748b">' + esc(firstDate) + '</text>' +
      '<text x="' + (W - padR) + '" y="' + (H - 6) + '" font-size="10" fill="#64748b" text-anchor="end">' + esc(lastDate) + '</text>' +
      '</svg></div>';
  }

  function renderTable(cols, rows, emptyMsg) {
    var head = '<thead><tr>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead>';
    var body;
    if (rows && rows.length) {
      body = '<tbody>' + rows.map(function (r) {
        return '<tr>' + r.map(function (cell) {
          if (cell && typeof cell === 'object' && cell.__html) return '<td>' + cell.__html + '</td>';
          return '<td>' + esc(cell) + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody>';
    } else {
      body = '<tbody><tr><td colspan="' + cols.length + '" style="text-align:center;padding:28px 16px;color:var(--muted-foreground);">' + esc(emptyMsg || 'No matching records found.') + '</td></tr></tbody>';
    }
    return '<div class="zsd-tbl-wrap"><table class="zsd-tbl">' + head + body + '</table></div>';
  }

  function rawVals(rows) {
    return (rows || []).map(function (r) {
      return r.map(function (c) { return (c && typeof c === 'object' && c.__raw != null) ? c.__raw : c; });
    });
  }

  function wireSearchAndExport(container, csvName, cols, rows) {
    var inp = container.querySelector('.zf-search');
    if (inp) {
      inp.oninput = function () {
        var q = inp.value.trim().toLowerCase();
        container.querySelectorAll('.zf-active-panel tbody tr').forEach(function (tr) {
          if (tr.querySelector('td[colspan]')) return;
          tr.style.display = (!q || tr.textContent.toLowerCase().indexOf(q) >= 0) ? '' : 'none';
        });
      };
    }
    var exp = container.querySelector('.zf-export');
    if (exp) exp.onclick = function () { downloadCsv(csvName, cols, rawVals(rows)); };
  }

  function buildUrl(base, state) {
    var qs = [];
    if (state && state.from) qs.push('start=' + encodeURIComponent(state.from));
    if (state && state.to) qs.push('end=' + encodeURIComponent(state.to));
    return base + (qs.length ? '?' + qs.join('&') : '');
  }

  function renderStatusBar(data) {
    var connected = Boolean(data && data.connected);
    var found = (data && data.tables_found_count) || 0;
    var expected = (data && data.tables_expected_count) || 33;
    var conn = (data && data.connection) || {};
    if (connected) {
      var src = conn.dedicated_configured ? ('Dedicated DB (' + esc(conn.dialect) + ')') : ('Primary DB (' + esc(conn.dialect || 'auto') + ')');
      return '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px 12px;margin-bottom:12px;border-radius:8px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.25);font-size:12px;">' +
        '<div><strong style="color:#047857;">● LIVE FASHION DB</strong> · ' + src + ' · ' + found + '/' + expected + ' schema tables active</div>' +
        '<button type="button" class="zsd-btn zf-refresh" style="height:26px;font-size:11px;padding:0 10px;">↻ Refresh</button></div>';
    }
    var missing = (data && data.tables_missing_required) || [];
    var allMissing = (data && data.tables_missing) || [];
    var chips = (missing.length ? missing : allMissing).slice(0, 24).map(function (t) {
      return '<code style="display:inline-block;margin:2px 4px 2px 0;padding:1px 5px;border-radius:4px;background:rgba(15,23,42,0.06);font-size:10.5px;">' + esc(t) + '</code>';
    }).join('');
    var errHtml = conn.error
      ? '<div style="margin-top:6px;color:#b91c1c;font-size:11.5px;"><strong>Connection error:</strong> ' + esc(conn.error) + '</div>'
      : '';
    return '<div style="margin-bottom:12px;border-radius:8px;background:rgba(255,251,235,0.85);border:1px solid rgba(245,158,11,0.38);overflow:hidden;">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px 12px;font-size:12px;">' +
      '<div><strong style="color:#b45309;">○ 0 DATA · READY FOR DB</strong> · Showing full dashboard layout (' + found + '/' + expected + ' tables detected) — add Fashion DB later in <code>backend/.env</code></div>' +
      '<div style="display:flex;gap:6px;align-items:center;">' +
      '<button type="button" class="zsd-btn zf-toggle-guide" style="height:26px;font-size:11px;padding:0 10px;">⚙ Setup Guide</button>' +
      '<button type="button" class="zsd-btn primary zf-refresh" style="height:26px;font-size:11px;padding:0 10px;">↻ Retry</button>' +
      '</div></div>' +
      '<div class="zf-guide-drawer" style="display:none;padding:10px 12px 12px;border-top:1px solid rgba(245,158,11,0.25);background:rgba(255,255,255,0.75);font-size:11.5px;">' +
      errHtml +
      '<div style="padding:10px 12px;border-radius:6px;background:#0f172a;color:#e2e8f0;font-family:var(--font-mono,monospace);font-size:11px;line-height:1.5;overflow:auto;">' +
      '# backend/.env (use a read-only DB user, then restart backend)<br/>' +
      'FASHION_DB_DIALECT=mysql&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;# or postgresql<br/>' +
      'FASHION_DB_HOST=your-db-host<br/>' +
      'FASHION_DB_PORT=3306<br/>' +
      'FASHION_DB_USER=readonly_user<br/>' +
      'FASHION_DB_PASSWORD=your_password<br/>' +
      'FASHION_DB_NAME=zenve_fashion' +
      '</div>' +
      (chips ? '<div style="margin-top:8px;"><strong>Awaited tables:</strong><div style="margin-top:3px;">' + chips + '</div></div>' : '') +
      '</div></div>';
  }

  function wireStatusBar(container, onRetry) {
    var ref = container.querySelector('.zf-refresh');
    if (ref) ref.onclick = onRetry;
    var tog = container.querySelector('.zf-toggle-guide');
    var drawer = container.querySelector('.zf-guide-drawer');
    if (tog && drawer) {
      tog.onclick = function () {
        var open = drawer.style.display === 'block';
        drawer.style.display = open ? 'none' : 'block';
        tog.textContent = open ? '⚙ Setup Guide' : '✕ Hide Guide';
      };
    }
  }

  function renderWithTabs(container, sp, data, kpiHtml, chartsHtml, views, onRetry) {
    var activeIdx = 0;
    function draw() {
      var v = views[activeIdx] || views[0];
      var tabButtons = views.length > 1 ? (
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">' +
        views.map(function (vw, i) {
          var active = i === activeIdx;
          return '<button type="button" data-zf-tab="' + i + '" class="zsd-btn' + (active ? ' primary' : '') + '" style="height:30px;font-size:12px;padding:0 12px;">' +
            esc(vw.label) + (vw.rows ? ' <span style="opacity:.75;">(' + vw.rows.length + ')</span>' : '') + '</button>';
        }).join('') + '</div>'
      ) : '';

      container.innerHTML =
        renderSuiteNav(sp.id) +
        renderStatusBar(data, onRetry) +
        kpiHtml +
        (chartsHtml ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:12px;margin-top:12px;">' + chartsHtml + '</div>' : '') +
        '<div class="zsd-card zsd-panel zf-active-panel" style="margin-top:12px;padding:16px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">' +
        '<div><h3 style="margin:0;font-size:15px;font-weight:600;">' + esc(sp.icon) + ' ' + esc(v.title || sp.label) + '</h3>' +
        '<div style="font-size:11.5px;color:var(--muted-foreground);margin-top:2px;">' + esc(v.source || sp.source) + '</div></div>' +
        '<div style="display:flex;gap:8px;align-items:center;">' +
        '<input type="search" class="zsd-search zf-search" placeholder="Search table…" style="height:30px;padding:0 10px;font-size:12px;"/>' +
        '<button type="button" class="zsd-btn zf-export" style="height:30px;font-size:12px;">⭳ Export CSV</button></div></div>' +
        tabButtons +
        renderTable(v.cols, v.rows, v.empty || (data && data.connected ? 'No matching records found in selected range.' : '0 records — connect the Zenve Fashion DB in backend/.env to populate this table automatically. (Use Export CSV for the column header template.)')) +
        '</div>';

      wireSuiteNav(container);
      wireStatusBar(container, onRetry);
      container.querySelectorAll('[data-zf-tab]').forEach(function (btn) {
        btn.onclick = function () { activeIdx = Number(btn.getAttribute('data-zf-tab')) || 0; draw(); };
      });
      wireSearchAndExport(container, sp.id + '_' + v.id + '.csv', v.cols, v.rows);
    }
    draw();
  }

  function renderDashboardContent(sp, data, designersData, u, container, onRetry) {
    var k = data.kpis || {};
    var c = data.charts || {};
    var kpiHtml, chartsHtml, views;

    if (sp.id === 'fashion_dashboard') {
      kpiHtml = u.renderKpiCards([
        ['Gross GMV', inr(k.gross_gmv), '<div class="zsd-delta">' + num(k.paid_orders) + ' paid / ' + num(k.total_orders) + ' orders</div>'],
        ['Net Revenue', inr(k.net_revenue), '<div class="zsd-delta">Refunds: ' + inr(k.refund_amount) + ' (' + pct(k.return_rate_pct) + ')</div>'],
        ['AOV', inr(k.aov), '<div class="zsd-delta">Discounts: ' + inr(k.discounts) + '</div>'],
        ['Designers & KYC', num(k.active_designers) + ' / ' + num(k.total_designers), '<div class="zsd-delta">' + num(k.pending_kyc) + ' KYC pending</div>'],
        ['Live Products / Low Stock', num(k.live_products), '<div class="zsd-delta">' + num(k.low_stock_skus) + ' low · ' + num(k.out_of_stock_skus) + ' OOS</div>'],
        ['Showroom Bookings', num(k.showroom_appointments), '<div class="zsd-delta">Commission: ' + inr(k.commission_total) + '</div>']
      ]);
      chartsHtml = trendChart('Daily GMV Trend', c.daily_trend, inr) +
        hBarChart('Top Designers (Paid Revenue)', c.top_designers, inr) +
        hBarChart('Top Collections / Categories', c.top_collections, inr) +
        hBarChart('Order Status Breakdown', c.order_status, num);
      var recentRows = (data.recent_orders || []).map(function (o) {
        return [o.order_number, o.date, o.customer, o.city, o.payment_method, { __html: badgeHtml(o.payment_status), __raw: o.payment_status }, { __html: badgeHtml(o.order_status), __raw: o.order_status }, inr(o.total)];
      });
      var dRows = ((designersData && designersData.designers) || []).map(function (d) {
        return [d.designer_code, d.brand_name, d.city, d.stage, { __html: badgeHtml(d.kyc_status), __raw: d.kyc_status }, { __html: badgeHtml(d.bank_verified ? 'Verified' : 'Pending'), __raw: d.bank_verified ? 'Verified' : 'Pending' }, d.account_masked || '—', pct(d.take_rate), d.health_score, inr(d.lifetime_gmv), num(d.online_credits), num(d.offline_credits)];
      });
      var stmtRows = ((designersData && designersData.credit_statements) || []).map(function (s) {
        return [s.date, s.designer, s.channel, s.description, s.points];
      });
      var ops = data.ops_health || {};
      var opsRows = [
        ['Designer Emails Sent / Logged', ops.emails_total || 0, ops.emails_failed || 0, { __html: badgeHtml((ops.emails_failed || 0) > 0 ? 'Attention' : 'Healthy'), __raw: (ops.emails_failed || 0) > 0 ? 'Attention' : 'Healthy' }],
        ['Designer Event Notifications', ops.email_notifs_total || 0, ops.email_notifs_failed || 0, { __html: badgeHtml((ops.email_notifs_failed || 0) > 0 ? 'Attention' : 'Healthy'), __raw: (ops.email_notifs_failed || 0) > 0 ? 'Attention' : 'Healthy' }],
        ['Product Media Jobs', ops.media_jobs_total || 0, '—', { __html: badgeHtml('Tracked'), __raw: 'Tracked' }],
        ['Product Media Assets', ops.media_assets_total || 0, '—', { __html: badgeHtml('Tracked'), __raw: 'Tracked' }]
      ];
      views = [
        { id: 'orders', label: 'Recent Orders', title: 'Recent Fashion Orders', source: 'orders_order', cols: ['Order #', 'Date', 'Customer', 'City', 'Payment', 'Pay Status', 'Order Status', 'Total'], rows: recentRows },
        { id: 'designers', label: 'Designers & KYC', title: 'Designers, KYC & Bank Readiness (Masked)', source: 'designer · designer_account_details · designer_credit_wallet', cols: ['Code', 'Brand', 'City', 'Stage', 'KYC', 'Bank', 'Acct (Masked)', 'Take %', 'Health', 'Lifetime GMV', 'Online Cr.', 'Offline Cr.'], rows: dRows },
        { id: 'credits', label: 'Credit Statements', title: 'Designer Credit Ledger', source: 'designer_credit_statement', cols: ['Date', 'Designer', 'Channel', 'Description', 'Points'], rows: stmtRows },
        { id: 'ops', label: 'Comms & Media Ops', title: 'Email Notifications & Media Pipeline Health', source: 'designers_designeremail* · products_mediajob · products_mediaasset', cols: ['Pipeline', 'Total', 'Failed', 'Status'], rows: opsRows }
      ];
    } else if (sp.id === 'fashion_products') {
      kpiHtml = u.renderKpiCards([
        ['Total SKUs', num(k.total_products), '<div class="zsd-delta">' + num(k.live_products) + ' live · ' + num(k.collections_count) + ' collections</div>'],
        ['Units Sold', num(k.total_units_sold), '<div class="zsd-delta">Revenue: ' + inr(k.total_product_revenue) + '</div>'],
        ['Avg QA Score', k.avg_qa_score || '—', '<div class="zsd-delta">' + num(k.bestsellers) + ' bestsellers</div>'],
        ['Merch Flags', num(k.featured_count) + ' Featured', '<div class="zsd-delta">' + num(k.new_arrivals) + ' new · ' + num(k.limited_editions) + ' limited</div>']
      ]);
      chartsHtml = hBarChart('Revenue by Category', c.revenue_by_category, inr) +
        hBarChart('Revenue by Collection', c.revenue_by_collection, inr) +
        hBarChart('Media Jobs Status', c.media_jobs_status, num) +
        hBarChart('Social Media Shoot Status', c.social_status, num);
      var pRows = (data.products || []).map(function (p) {
        return [p.sku, p.product_name, p.designer, p.category, p.collection, p.sales_channel, inr(p.selling_price), num(p.stock), num(p.units_sold), inr(p.revenue), p.qa_score == null ? '—' : p.qa_score, { __html: badgeHtml(p.media_status), __raw: p.media_status }, { __html: badgeHtml(p.is_live ? 'Live' : p.status), __raw: p.is_live ? 'Live' : p.status }];
      });
      var collRows = (data.collections || []).map(function (cl) {
        return [cl.name, cl.slug, cl.category, num(cl.item_count), inr(cl.revenue), cl.created_at || '—'];
      });
      views = [
        { id: 'catalog', label: 'Products Catalog', title: 'Fashion Product Catalog & Performance', source: 'product · orders_orderitem · products_productimage · products_mediajob', cols: ['SKU', 'Product', 'Designer', 'Category', 'Collection', 'Channel', 'Price', 'Stock', 'Units Sold', 'Revenue', 'QA', 'Media', 'Status'], rows: pRows },
        { id: 'collections', label: 'Collections', title: 'Collections Overview', source: 'collections', cols: ['Collection', 'Slug', 'Category', 'Item Count', 'Revenue', 'Created'], rows: collRows }
      ];
    } else if (sp.id === 'fashion_orders') {
      kpiHtml = u.renderKpiCards([
        ['Total Orders', num(k.total_orders), '<div class="zsd-delta">' + num(k.paid_orders) + ' paid</div>'],
        ['Paid GMV', inr(k.paid_gmv), '<div class="zsd-delta">Discounts: ' + inr(k.total_discounts) + '</div>'],
        ['Payments', num(k.payments_captured) + ' Captured', '<div class="zsd-delta">' + num(k.payments_failed) + ' failed</div>'],
        ['Returns & Refunds', num(k.return_requests) + ' (' + num(k.open_returns) + ' open)', '<div class="zsd-delta">Refunds: ' + inr(k.refund_amount) + '</div>']
      ]);
      chartsHtml = hBarChart('Order Status', c.order_status, num) +
        hBarChart('Payment Status', c.payment_status, num) +
        hBarChart('Shipments by Courier', c.courier_split, num) +
        hBarChart('Return Reasons', c.return_reasons, num);
      views = [
        { id: 'orders', label: 'Orders', title: 'All Fashion Orders', source: 'orders_order · orders_orderitem · orders_shipment', cols: ['Order #', 'Date', 'Customer', 'City', 'Units', 'Subtotal', 'Discount', 'Shipping', 'Total', 'Pay Status', 'Order Status', 'Courier / Tracking'], rows: (data.orders || []).map(function (o) {
          return [o.order_number, o.date, o.customer, o.city, num(o.units), inr(o.subtotal), inr(o.discount), inr(o.shipping), inr(o.total), { __html: badgeHtml(o.payment_status), __raw: o.payment_status }, { __html: badgeHtml(o.order_status), __raw: o.order_status }, o.courier + ' / ' + o.tracking_number];
        }) },
        { id: 'shipments', label: 'Shipments', title: 'Shipment Tracking', source: 'orders_shipment', cols: ['Tracking #', 'Order #', 'Customer', 'Courier', 'Status', 'Origin', 'Destination', 'Expected', 'Updated'], rows: (data.shipments || []).map(function (s) {
          return [s.tracking_number, s.order_number, s.customer, s.courier, { __html: badgeHtml(s.status), __raw: s.status }, s.origin_hub, s.destination_hub, s.expected_delivery || '—', s.updated_at || '—'];
        }) },
        { id: 'payments', label: 'Payments', title: 'Payment Transactions', source: 'payments_payment (signature excluded)', cols: ['Payment ID', 'Gateway Order', 'Gateway', 'Amount', 'Currency', 'Status', 'Order ID', 'Date'], rows: (data.payments || []).map(function (p) {
          return [p.payment_id, p.gateway_order_id, p.gateway, inr(p.amount), p.currency, { __html: badgeHtml(p.status), __raw: p.status }, p.order_id, p.date];
        }) },
        { id: 'returns', label: 'Returns & Refunds', title: 'Return Requests & Evidence', source: 'orders_returnrequest · orders_returnrequestitem · orders_returnrequestimage', cols: ['Req ID', 'Order ID', 'Customer', 'City', 'Reason', 'Status', 'Qty', 'Photos', 'Refund', 'Restocked', 'Refunded', 'Created'], rows: (data.returns || []).map(function (r) {
          return [r.id, r.order_id, r.customer, r.city, r.reason, { __html: badgeHtml(r.status), __raw: r.status }, num(r.items_qty), num(r.proof_images), inr(r.refund_amount), r.stock_restored_at || '—', r.refunded_at || '—', r.created_at];
        }) }
      ];
    } else if (sp.id === 'fashion_customers') {
      kpiHtml = u.renderKpiCards([
        ['Total Customers', num(k.total_customers), '<div class="zsd-delta">' + num(k.verified_customers) + ' verified</div>'],
        ['Repeat Rate', pct(k.repeat_rate_pct), '<div class="zsd-delta">' + num(k.repeat_buyers) + ' repeat / ' + num(k.active_buyers) + ' buyers</div>'],
        ['Avg LTV (Paid)', inr(k.avg_ltv), '<div class="zsd-delta">Selected range</div>'],
        ['Abandoned Carts', inr(k.abandoned_cart_value), '<div class="zsd-delta">' + num(k.active_carts) + ' carts · ' + num(k.wishlist_signals) + ' wishlist saves</div>']
      ]);
      chartsHtml = hBarChart('Customers by City', c.customers_by_city, num) + hBarChart('Customers by Gender', c.customers_by_gender, num);
      views = [
        { id: 'customers', label: 'Customers', title: 'Fashion Customers & LTV', source: 'accounts_customer · accounts_customeraddress · orders_order', cols: ['Customer', 'Phone', 'City', 'State', 'Gender', 'Verified', 'Orders', 'Paid', 'Total Spend', 'Last Order', 'Joined'], rows: (data.customers || []).map(function (x) {
          return [x.name, x.phone, x.city, x.state, x.gender, { __html: badgeHtml(x.verified ? 'Verified' : 'Unverified'), __raw: x.verified ? 'Verified' : 'Unverified' }, num(x.orders), num(x.paid_orders), inr(x.total_spend), x.last_order, x.joined];
        }) },
        { id: 'carts', label: 'Abandoned Carts', title: 'High-Intent Products Stuck in Carts', source: 'cart_cart · cart_cartitem', cols: ['Product ID', 'Product', 'Units in Carts', 'Shoppers', 'Cart Value'], rows: (data.cart_items || []).map(function (x) {
          return [x.product_id, x.product, num(x.units_in_carts), num(x.shoppers), inr(x.cart_value)];
        }) },
        { id: 'wishlist', label: 'Wishlist Demand', title: 'Most Wishlisted Products', source: 'wishlist_wishlist · wishlist_wishlistitem', cols: ['Product ID', 'SKU', 'Product', 'Category', 'Price', 'Wishlist Saves'], rows: (data.wishlist_demand || []).map(function (x) {
          return [x.product_id, x.sku, x.product, x.category, inr(x.selling_price), num(x.wishlist_count)];
        }) }
      ];
    } else if (sp.id === 'fashion_inventory') {
      kpiHtml = u.renderKpiCards([
        ['Total Stock Units', num(k.total_units), '<div class="zsd-delta">Online: ' + num(k.online_units) + ' · Offline: ' + num(k.offline_units) + '</div>'],
        ['Inventory Valuation', inr(k.inventory_valuation), '<div class="zsd-delta">' + num(k.total_skus) + ' SKUs</div>'],
        ['Low / Out of Stock', num(k.low_stock_skus) + ' Low · ' + num(k.out_of_stock_skus) + ' OOS', '<div class="zsd-delta">Threshold alerts</div>'],
        ['Exception Units', num(k.damaged_units + k.quarantined_units + k.returned_units), '<div class="zsd-delta">Dmg: ' + num(k.damaged_units) + ' · Quar: ' + num(k.quarantined_units) + ' · Resv: ' + num(k.reserved_units) + '</div>']
      ]);
      chartsHtml = hBarChart('Stock by Size (Total)', c.by_size, num) + hBarChart('Stock by Fulfilment Location', c.by_location, num);
      var invCols = ['SKU', 'Product', 'Designer', 'Collection', 'Location', 'Online', 'Offline', 'Total', 'Threshold', 'Reserved', 'In Transit', 'Value', 'Health'];
      var mapInv = function (r) { return [r.sku, r.product, r.designer, r.collection, r.location, num(r.online_qty), num(r.offline_qty), num(r.total_qty), num(r.threshold), num(r.reserved), num(r.in_transit), inr(r.stock_value), { __html: badgeHtml(r.health), __raw: r.health }]; };
      views = [
        { id: 'stock', label: 'SKU Stock', title: 'SKU-Level Inventory & Valuation', source: 'product · product_size_stock', cols: invCols, rows: (data.stock || []).map(mapInv) },
        { id: 'alerts', label: 'Low / OOS Alerts', title: 'Reorder & Out-of-Stock Alerts', source: 'product · product_size_stock', cols: invCols, rows: (data.alerts || []).map(mapInv) },
        { id: 'sizes', label: 'Size Matrix (Online vs Offline)', title: 'Size-Level Stock Split', source: 'product_size_stock', cols: ['SKU', 'Product', 'Collection', 'Size', 'Online Qty', 'Offline Qty', 'Total Qty', 'Updated'], rows: (data.size_matrix || []).map(function (m) {
          return [m.sku, m.product, m.collection, m.size, num(m.online_qty), num(m.offline_qty), num(m.total_qty), m.updated_at || '—'];
        }) }
      ];
    } else if (sp.id === 'fashion_showrooms') {
      kpiHtml = u.renderKpiCards([
        ['Appointments', num(k.total_appointments), '<div class="zsd-delta">' + num(k.total_guests) + ' total guests</div>'],
        ['Confirmed / Completed', num(k.confirmed_appointments) + ' / ' + num(k.completed_appointments), '<div class="zsd-delta">' + num(k.cancelled_no_show) + ' cancel/no-show</div>'],
        ['Offline Plan Requests', num(k.offline_plan_requests), '<div class="zsd-delta">' + num(k.pending_plan_requests) + ' pending (' + inr(k.pending_request_value) + ')</div>'],
        ['Offline Credits Balance', num(k.total_offline_credits_balance), '<div class="zsd-delta">' + num(k.active_offline_plans) + ' active plans</div>']
      ]);
      chartsHtml = hBarChart('Appointment Status', c.appointment_status, num) + hBarChart('Service Interest', c.service_interest, num) + hBarChart('Plan Request Status', c.plan_request_status, num);
      views = [
        { id: 'appts', label: 'Appointments', title: 'Showroom Appointments', source: 'showroom_appointments', cols: ['Date', 'Time', 'Visitor', 'Phone', 'Guests', 'Pet Name', 'Breed', 'Service Interest', 'Status'], rows: (data.appointments || []).map(function (a) {
          return [a.preferred_date, a.preferred_time, a.full_name, a.phone, num(a.guest_count), a.pet_name, a.pet_breed, a.service_interest, { __html: badgeHtml(a.status), __raw: a.status }];
        }) },
        { id: 'requests', label: 'Plan Requests', title: 'Designer Offline Plan Request Queue', source: 'offline_plan_request', cols: ['ID', 'Designer', 'Plan Name', 'Price', 'Status', 'Requested'], rows: (data.plan_requests || []).map(function (r) {
          return [r.id, r.designer, r.plan_name, inr(r.price), { __html: badgeHtml(r.status), __raw: r.status }, r.requested_at];
        }) },
        { id: 'plans', label: 'Offline Plans', title: 'Offline Showroom Credit Plans', source: 'offline_fashion_credit', cols: ['Plan', 'Price', 'Original', 'Credits', 'Catalogues', 'Per Showroom', 'Avg SKU', 'Min Days', 'Active'], rows: (data.offline_plans || []).map(function (p) {
          return [p.plan, inr(p.membership_price), inr(p.original_price), num(p.credit_points), num(p.included_catalogue), num(p.per_showroom), num(p.average_sku), num(p.min_days), { __html: badgeHtml(p.is_active ? 'Active' : 'Inactive'), __raw: p.is_active ? 'Active' : 'Inactive' }];
        }) }
      ];
    } else if (sp.id === 'online_fashion_sales') {
      kpiHtml = u.renderKpiCards([
        ['Online GMV', inr(k.online_gmv), '<div class="zsd-delta">' + num(k.paid_orders) + ' paid orders · AOV ' + inr(k.aov) + '</div>'],
        ['Payment Success Rate', pct(k.payment_success_rate_pct), '<div class="zsd-delta">Online-channel rev: ' + inr(k.online_channel_rev) + '</div>'],
        ['Featured Drop Revenue', inr(k.featured_revenue), '<div class="zsd-delta">' + num(k.featured_selections) + ' daily featured SKUs</div>'],
        ['Abandoned Cart Value', inr(k.abandoned_cart_value), '<div class="zsd-delta">Online credits pool: ' + num(k.total_online_credits_balance) + '</div>']
      ]);
      chartsHtml = trendChart('Online Daily Revenue', c.daily_revenue, inr) +
        hBarChart('Revenue by Payment Gateway', c.gateway_revenue, inr) +
        hBarChart('Featured vs Regular Revenue', c.featured_vs_regular, inr);
      views = [
        { id: 'featured', label: 'Daily Featured', title: 'Daily Featured Selections', source: 'daily_featured_selection · product', cols: ['Date', 'Category', 'Slot', 'SKU', 'Product', 'Selling Price'], rows: (data.featured_items || []).map(function (f) {
          return [f.selection_date, f.category, num(f.slot_index), f.sku, f.product, inr(f.selling_price)];
        }) },
        { id: 'plans', label: 'Online Plans', title: 'Online Fashion Credit Plans', source: 'online_fashion_credit', cols: ['Plan', 'Catalogues', 'Products', 'Credits', 'Catalogue Charge', 'Min Days', 'Active'], rows: (data.online_plans || []).map(function (p) {
          return [p.plan, num(p.catalogue), num(p.products), num(p.credit_points), num(p.catalogue_charge_points), num(p.min_days), { __html: badgeHtml(p.is_active ? 'Active' : 'Inactive'), __raw: p.is_active ? 'Active' : 'Inactive' }];
        }) }
      ];
    } else if (sp.id === 'fashion_revenue') {
      kpiHtml = u.renderKpiCards([
        ['Gross Revenue', inr(k.gross_revenue), '<div class="zsd-delta">' + num(k.paid_orders) + ' paid orders</div>'],
        ['Net Revenue', inr(k.net_revenue), '<div class="zsd-delta">After ' + inr(k.refunds) + ' refunds</div>'],
        ['Discounts Given', inr(k.discounts), '<div class="zsd-delta">' + pct(k.discount_rate_pct) + ' of subtotal</div>'],
        ['Shipping Collected', inr(k.shipping), '<div class="zsd-delta">Subtotal: ' + inr(k.subtotal) + '</div>']
      ]);
      chartsHtml = trendChart('Daily Paid Revenue', c.daily_revenue, inr) +
        hBarChart('Revenue by Designer', c.by_designer, inr) +
        hBarChart('Revenue by City', c.by_city, inr) +
        hBarChart('Revenue by GST Slab', c.by_gst_rate, inr);
      views = [
        { id: 'designers', label: 'By Designer', title: 'Revenue Attribution by Designer', source: 'orders_order · orders_orderitem · product · designer', cols: ['Designer', 'Revenue', 'Share %'], rows: (data.designer_revenue || []).map(function (d) {
          return [d.designer, inr(d.revenue), pct(d.share_pct)];
        }) },
        { id: 'categories', label: 'By Category', title: 'Revenue by Category', source: 'orders_orderitem · product', cols: ['Category', 'Revenue'], rows: (c.by_category || []).map(function (x) { return [x.label, inr(x.value)]; }) },
        { id: 'collections', label: 'By Collection', title: 'Revenue by Collection', source: 'orders_orderitem · product', cols: ['Collection', 'Revenue'], rows: (c.by_collection || []).map(function (x) { return [x.label, inr(x.value)]; }) },
        { id: 'methods', label: 'By Payment Method', title: 'Revenue by Payment Method', source: 'orders_order', cols: ['Payment Method', 'Revenue'], rows: (c.by_payment_method || []).map(function (x) { return [x.label, inr(x.value)]; }) }
      ];
    } else if (sp.id === 'fashion_profitability') {
      kpiHtml = u.renderKpiCards([
        ['Settled GMV', inr(k.settled_gmv), '<div class="zsd-delta">Avg take rate: ' + pct(k.avg_take_rate_pct) + '</div>'],
        ['Commission Earned', inr(k.commission_earned), '<div class="zsd-delta">PG fees: ' + inr(k.payment_gateway_fees) + '</div>'],
        ['Net Contribution', inr(k.net_contribution), '<div class="zsd-delta">Margin: ' + pct(k.net_margin_pct) + ' · Reversals: ' + inr(k.reversals_amount) + '</div>'],
        ['Designer Payouts', inr(k.designer_payouts), '<div class="zsd-delta">Paid: ' + inr(k.paid_payouts) + ' · Pending: ' + inr(k.pending_payouts) + '</div>']
      ]);
      chartsHtml = hBarChart('Settlement Status', c.settlement_status, num) + hBarChart('Payout Channel', c.payout_channel, num);
      views = [
        { id: 'designer_margin', label: 'By Designer', title: 'Profitability by Designer', source: 'orders_settlement · designer', cols: ['Designer', 'Settlements', 'GMV', 'Commission', 'PG Fee', 'Payout', 'Margin %'], rows: (data.by_designer || []).map(function (d) {
          return [d.designer, num(d.settlements), inr(d.gmv), inr(d.commission), inr(d.pg_fee), inr(d.payout), pct(d.margin_pct)];
        }) },
        { id: 'settlements', label: 'Settlement Ledger', title: 'Order Settlements & Reversals', source: 'orders_settlement', cols: ['Settlement #', 'Designer', 'GMV', 'Take %', 'Commission', 'Tax', 'PG Fee', 'Payout', 'Reversal', 'Status', 'Paid At', 'Reconciled'], rows: (data.settlements || []).map(function (s) {
          return [s.settlement_number, s.designer, inr(s.gmv), pct(s.take_rate), inr(s.commission), inr(s.tax), inr(s.pg_fee), inr(s.payout), { __html: badgeHtml(s.is_reversal ? 'Reversal' : 'Normal'), __raw: s.is_reversal ? 'Reversal' : 'Normal' }, { __html: badgeHtml(s.status), __raw: s.status }, s.paid_at || '—', s.reconciled_at || '—'];
        }) }
      ];
    } else if (sp.id === 'fashion_designers') {
      kpiHtml = u.renderKpiCards([
        ['Total Designers', num(k.total_designers), '<div class="zsd-delta">' + num(k.active_designers) + ' active</div>'],
        ['KYC Pending', num(k.kyc_pending), '<div class="zsd-delta">' + num(k.contracts_signed) + ' contracts signed</div>'],
        ['Bank Verified', num(k.bank_verified), '<div class="zsd-delta">Account numbers masked</div>'],
        ['Credits Pool', num(k.total_online_credits) + ' On · ' + num(k.total_offline_credits) + ' Off', '<div class="zsd-delta">' + num(k.emails_failed) + ' failed emails</div>']
      ]);
      chartsHtml = hBarChart('Designers by Stage', c.by_stage, num) + hBarChart('Designers by KYC Status', c.by_kyc, num) + hBarChart('Designers by Tier', c.by_tier, num);
      views = [
        { id: 'directory', label: 'Designer Directory', title: 'Designers, KYC & Payout Readiness (Masked)', source: 'designer · designer_account_details · designer_credit_wallet', cols: ['Code', 'Brand', 'Owner', 'City', 'Category', 'Tier', 'Stage', 'KYC', 'Contract', 'Bank', 'Acct (Masked)', 'Take %', 'Health', 'Lifetime GMV', 'Owner / Rep'], rows: (data.designers || []).map(function (d) {
          return [d.designer_code, d.brand_name, d.owner_name, d.city, d.category, d.tier, d.stage, { __html: badgeHtml(d.kyc_status), __raw: d.kyc_status }, { __html: badgeHtml(d.contract_signed ? 'Signed' : 'Pending'), __raw: d.contract_signed ? 'Signed' : 'Pending' }, { __html: badgeHtml(d.bank_verified ? 'Verified' : 'Pending'), __raw: d.bank_verified ? 'Verified' : 'Pending' }, d.account_masked || '—', pct(d.take_rate), d.health_score, inr(d.lifetime_gmv), d.sales_owner];
        }) },
        { id: 'ledger', label: 'Credit Statements', title: 'Recent Designer Credit Statements', source: 'designer_credit_statement', cols: ['Date', 'Designer', 'Channel', 'Description', 'Points'], rows: (data.credit_statements || []).map(function (s) {
          return [s.date, s.designer, s.channel, s.description, s.points];
        }) }
      ];
    } else if (sp.id === 'fashion_credits') {
      kpiHtml = u.renderKpiCards([
        ['Online Credits', num(k.online_credits_balance), '<div class="zsd-delta">' + num(k.active_online_plans) + ' active online plans</div>'],
        ['Offline Credits', num(k.offline_credits_balance), '<div class="zsd-delta">' + num(k.active_offline_plans) + ' active offline plans</div>'],
        ['Credits Added / Burned', num(k.credits_added) + ' / ' + num(k.credits_burned), '<div class="zsd-delta">Total used: ' + num(k.total_points_used) + '</div>'],
        ['Pending Plan Requests', num(k.pending_plan_requests), '<div class="zsd-delta">Value: ' + inr(k.pending_request_value) + '</div>']
      ]);
      chartsHtml = hBarChart('Statements by Channel', c.by_channel, num) + hBarChart('Wallets by Online Plan', c.by_online_plan, num) + hBarChart('Wallets by Offline Plan', c.by_offline_plan, num) + hBarChart('Plan Request Status', c.request_status, num);
      views = [
        { id: 'wallets', label: 'Wallets', title: 'Designer Credit Wallets', source: 'designer_credit_wallet', cols: ['Designer', 'Online Plan', 'Online Cr.', 'Offline Plan', 'Offline Cr.', 'Used', 'Offline Expiry', 'Updated'], rows: (data.wallets || []).map(function (w) {
          return [w.designer, w.online_plan, num(w.online_credits), w.offline_plan, num(w.offline_credits), num(w.points_used), w.offline_expiry || '—', w.updated_at || '—'];
        }) },
        { id: 'statements', label: 'Statements', title: 'Credit Statement Ledger', source: 'designer_credit_statement', cols: ['Date', 'Designer', 'Channel', 'Description', 'Points'], rows: (data.statements || []).map(function (s) { return [s.date, s.designer, s.channel, s.description, s.points]; }) },
        { id: 'requests', label: 'Offline Requests', title: 'Offline Plan Requests', source: 'offline_plan_request', cols: ['ID', 'Designer', 'Plan', 'Price', 'Status', 'Requested'], rows: (data.plan_requests || []).map(function (r) { return [r.id, r.designer, r.plan_name, inr(r.price), { __html: badgeHtml(r.status), __raw: r.status }, r.requested_at]; }) },
        { id: 'online_plans', label: 'Online Plans', title: 'Online Fashion Credit Plans', source: 'online_fashion_credit', cols: ['Plan', 'Catalogues', 'Products', 'Credits', 'Charge Pts', 'Min Days', 'Active'], rows: (data.online_plans || []).map(function (p) { return [p.plan, num(p.catalogue), num(p.products), num(p.credit_points), num(p.charge_points), num(p.min_days), { __html: badgeHtml(p.is_active ? 'Active' : 'Inactive'), __raw: p.is_active ? 'Active' : 'Inactive' }]; }) },
        { id: 'offline_plans', label: 'Offline Plans', title: 'Offline Showroom Credit Plans', source: 'offline_fashion_credit', cols: ['Plan', 'Price', 'Original', 'Credits', 'Catalogues', 'Per Showroom', 'Min Days', 'Active'], rows: (data.offline_plans || []).map(function (p) { return [p.plan, inr(p.price), inr(p.original_price), num(p.credit_points), num(p.included_catalogue), num(p.per_showroom), num(p.min_days), { __html: badgeHtml(p.is_active ? 'Active' : 'Inactive'), __raw: p.is_active ? 'Active' : 'Inactive' }]; }) }
      ];
    } else if (sp.id === 'fashion_returns') {
      kpiHtml = u.renderKpiCards([
        ['Return Requests', num(k.total_requests), '<div class="zsd-delta">' + num(k.open_requests) + ' open</div>'],
        ['Refunded / Restocked', num(k.refunded_count) + ' / ' + num(k.restocked_count), '<div class="zsd-delta">' + num(k.returned_units) + ' returned units</div>'],
        ['Total Refund Amount', inr(k.total_refund_amount), '<div class="zsd-delta">Avg: ' + inr(k.avg_refund_amount) + '</div>'],
        ['Proof Images', num(k.proof_images_total), '<div class="zsd-delta">Attached evidence</div>']
      ]);
      chartsHtml = hBarChart('Returns by Status', c.by_status, num) + hBarChart('Return Reasons', c.by_reason, num) + hBarChart('Pickup Cities', c.by_city, num);
      views = [
        { id: 'returns', label: 'Return Queue', title: 'Return & Refund Requests', source: 'orders_returnrequest · orders_returnrequestitem · orders_returnrequestimage', cols: ['Req ID', 'Order #', 'Customer', 'City', 'Reason', 'Status', 'Qty', 'Photos', 'Refund', 'Received', 'Restocked', 'Refunded', 'Created'], rows: (data.returns || []).map(function (r) {
          return [r.id, r.order_number, r.customer, r.city, r.reason, { __html: badgeHtml(r.status), __raw: r.status }, num(r.qty), num(r.images), inr(r.refund_amount), r.received_at || '—', r.restocked_at || '—', r.refunded_at || '—', r.created_at];
        }) }
      ];
    } else if (sp.id === 'fashion_shipments') {
      kpiHtml = u.renderKpiCards([
        ['Total Shipments', num(k.total_shipments), '<div class="zsd-delta">' + num(k.couriers_active) + ' couriers</div>'],
        ['Delivered', num(k.delivered), '<div class="zsd-delta">Delivery rate: ' + pct(k.delivery_rate_pct) + '</div>'],
        ['In Transit', num(k.in_transit), '<div class="zsd-delta">Active deliveries</div>'],
        ['Failed / RTO', num(k.failed_rto), '<div class="zsd-delta">Exceptions</div>']
      ]);
      chartsHtml = hBarChart('Shipments by Status', c.by_status, num) + hBarChart('Shipments by Courier', c.by_courier, num) + hBarChart('Top Destination Hubs', c.by_destination, num);
      views = [
        { id: 'shipments', label: 'Tracking', title: 'Fashion Shipments & Hub Routing', source: 'orders_shipment', cols: ['Tracking #', 'Order #', 'Customer', 'Courier', 'Status', 'Origin Hub', 'Destination Hub', 'Expected', 'Updated'], rows: (data.shipments || []).map(function (s) {
          return [s.tracking_number, s.order_number, s.customer, s.courier, { __html: badgeHtml(s.status), __raw: s.status }, s.origin_hub, s.destination_hub, s.expected_delivery || '—', s.updated_at || '—'];
        }) }
      ];
    } else if (sp.id === 'fashion_payments') {
      kpiHtml = u.renderKpiCards([
        ['Captured Amount', inr(k.captured_amount), '<div class="zsd-delta">' + num(k.captured_count) + ' / ' + num(k.total_transactions) + ' txns</div>'],
        ['Success Rate', pct(k.success_rate_pct), '<div class="zsd-delta">Gateway capture rate</div>'],
        ['Failed Amount', inr(k.failed_amount), '<div class="zsd-delta">' + num(k.failed_count) + ' failed txns</div>'],
        ['Refunded Amount', inr(k.refunded_amount), '<div class="zsd-delta">Signatures excluded</div>']
      ]);
      chartsHtml = trendChart('Daily Captured Payments', c.daily_captured, inr) + hBarChart('Volume by Gateway', c.by_gateway, inr) + hBarChart('Transactions by Status', c.by_status, num);
      views = [
        { id: 'payments', label: 'Transactions', title: 'Payment Gateway Ledger', source: 'payments_payment (signature excluded)', cols: ['Payment ID', 'Gateway Order', 'Order #', 'Gateway', 'Currency', 'Amount', 'Status', 'Date'], rows: (data.payments || []).map(function (p) {
          return [p.payment_id, p.gateway_order_id, p.order_number, p.gateway, p.currency, inr(p.amount), { __html: badgeHtml(p.status), __raw: p.status }, p.date];
        }) }
      ];
    } else if (sp.id === 'fashion_intent') {
      kpiHtml = u.renderKpiCards([
        ['Abandoned Cart Value', inr(k.abandoned_cart_value), '<div class="zsd-delta">' + num(k.active_carts) + ' carts · avg ' + inr(k.avg_cart_value) + '</div>'],
        ['Units in Carts', num(k.cart_units), '<div class="zsd-delta">Live checkout drop-off</div>'],
        ['Wishlist Saves', num(k.wishlist_saves), '<div class="zsd-delta">' + num(k.unique_wishlisted_skus) + ' unique SKUs</div>'],
        ['Daily Featured', num(k.daily_featured_count), '<div class="zsd-delta">Curated homepage slots</div>']
      ]);
      chartsHtml = hBarChart('Top Abandoned Cart Value', c.top_cart_value, inr) + hBarChart('Most Wishlisted Products', c.top_wishlisted, num) + hBarChart('Size Demand in Carts', c.cart_size_demand, num);
      views = [
        { id: 'carts', label: 'Abandoned Carts', title: 'Products Stuck in Carts', source: 'cart_cart · cart_cartitem', cols: ['SKU', 'Product', 'Units', 'Shoppers', 'Sizes', 'Cart Value'], rows: (data.cart_items || []).map(function (x) { return [x.sku, x.product, num(x.units), num(x.shoppers), x.sizes, inr(x.cart_value)]; }) },
        { id: 'wishlist', label: 'Wishlist Demand', title: 'Most Wishlisted Products', source: 'wishlist_wishlist · wishlist_wishlistitem', cols: ['SKU', 'Product', 'Category', 'Price', 'Saves'], rows: (data.wishlist_items || []).map(function (x) { return [x.sku, x.product, x.category, inr(x.price), num(x.saves)]; }) },
        { id: 'featured', label: 'Featured Selections', title: 'Daily Featured Merchandising', source: 'daily_featured_selection', cols: ['Date', 'Category', 'Slot', 'SKU', 'Product'], rows: (data.featured || []).map(function (x) { return [x.date, x.category, num(x.slot), x.sku, x.product]; }) }
      ];
    } else if (sp.id === 'fashion_ops') {
      kpiHtml = u.renderKpiCards([
        ['Media Jobs / Assets', num(k.media_jobs_total) + ' / ' + num(k.media_assets_total), '<div class="zsd-delta">Catalog media pipeline</div>'],
        ['Designer Emails', num(k.emails_total), '<div class="zsd-delta">' + num(k.emails_failed) + ' failed</div>'],
        ['Event Notifications', num(k.event_notifs_total), '<div class="zsd-delta">' + num(k.event_notifs_failed) + ' failed</div>'],
        ['Notification Reads', num(k.notifications_read), '<div class="zsd-delta">User read receipts</div>']
      ]);
      chartsHtml = hBarChart('Media Job Status', c.media_job_status, num) + hBarChart('Email Status', c.email_status, num) + hBarChart('Email Channels', c.email_channel, num) + hBarChart('Notification Status', c.notif_status, num);
      views = [
        { id: 'media', label: 'Media Jobs', title: 'Product Media Processing Jobs', source: 'products_mediajob · products_mediaasset', cols: ['Job ID', 'SKU', 'Product', 'Status', 'Assets', 'Sent', 'Updated'], rows: (data.media_jobs || []).map(function (m) { return [m.id, m.sku, m.product, { __html: badgeHtml(m.status), __raw: m.status }, num(m.assets), m.sent_at || '—', m.updated_at || '—']; }) },
        { id: 'emails', label: 'Designer Emails', title: 'Designer Email Log', source: 'designers_designeremail', cols: ['ID', 'Designer', 'Kind', 'Channel', 'Status', 'Attempts', 'Last Error', 'Sent'], rows: (data.emails || []).map(function (e) { return [e.id, e.designer, e.kind, e.channel, { __html: badgeHtml(e.status), __raw: e.status }, num(e.attempts), e.last_error, e.sent_at || '—']; }) },
        { id: 'notifs', label: 'Event Notifications', title: 'Designer Event Notifications', source: 'designers_designeremailnotification', cols: ['ID', 'Designer', 'Event', 'Status', 'Attempts', 'Last Error', 'Sent'], rows: (data.notifications || []).map(function (n) { return [n.id, n.designer, n.event, { __html: badgeHtml(n.status), __raw: n.status }, num(n.attempts), n.last_error, n.sent_at || '—']; }) }
      ];
    } else if (sp.id === 'fashion_employees') {
      kpiHtml = u.renderKpiCards([
        ['Total Staff', num(k.total_employees), '<div class="zsd-delta">' + num(k.active_employees) + ' active · ' + num(k.inactive_employees) + ' inactive</div>'],
        ['Designations', num(k.designations), '<div class="zsd-delta">Distinct roles</div>'],
        ['Cities', num(k.cities), '<div class="zsd-delta">Locations covered</div>'],
        ['Active Rate', pct(k.total_employees ? (k.active_employees / k.total_employees * 100) : 0), '<div class="zsd-delta">Fashion workforce</div>']
      ]);
      chartsHtml = hBarChart('Staff by Designation', c.by_designation, num) + hBarChart('Staff by City', c.by_city, num) + hBarChart('Staff by Gender', c.by_gender, num);
      views = [
        { id: 'staff', label: 'Staff Directory', title: 'Fashion Employees Directory', source: 'accounts_employee', cols: ['Employee ID', 'Designation', 'Gender', 'City', 'State', 'Joining Date', 'Status'], rows: (data.employees || []).map(function (e) { return [e.employee_id, e.designation, e.gender, e.city, e.state, e.joining_date || '—', { __html: badgeHtml(e.status), __raw: e.status }]; }) }
      ];
    } else if (sp.id === 'fashion_status') {
      var details = data.tables_detail || [];
      var presentCnt = data.tables_found_count || 0;
      var expectedCnt = data.tables_expected_count || 33;
      var totalRows = details.reduce(function (acc, t) { return acc + (Number(t.row_count) > 0 ? Number(t.row_count) : 0); }, 0);
      kpiHtml = u.renderKpiCards([
        ['Tables Connected', num(presentCnt) + ' / ' + num(expectedCnt), '<div class="zsd-delta">' + (data.connected ? 'Live DB detected' : 'Awaiting DB connection') + '</div>'],
        ['Tables Missing', num(expectedCnt - presentCnt), '<div class="zsd-delta">Will auto-detect on connect</div>'],
        ['Total Live Rows', num(totalRows), '<div class="zsd-delta">Across all connected tables</div>'],
        ['DB Mode', data.connected ? 'Live' : '0 Data', '<div class="zsd-delta">Read-only introspection</div>']
      ]);
      chartsHtml = '';
      views = [
        {
          id: 'tables',
          label: 'All 33 Tables',
          title: 'Zenve Fashion Schema & Connection Matrix',
          source: 'Zenve_fashion_DB.pages · GET /api/v1/fashion/status',
          cols: ['Table Name', 'Status', 'Columns Detected', 'Row Count'],
          rows: details.map(function (t) {
            return [
              t.table,
              { __html: badgeHtml(t.present ? 'Active' : 'Pending'), __raw: t.present ? 'Active' : 'Awaiting' },
              num(t.columns),
              num(t.row_count)
            ];
          })
        }
      ];
    }

    renderWithTabs(container, sp, data, kpiHtml, chartsHtml, views, onRetry);
  }

  function renderFashionModule(sp, state, container) {
    var u = window.ZenveDashboard && window.ZenveDashboard.utils;
    var endpoint = ENDPOINT_MAP[sp.id];
    if (!u || !endpoint) return;

    function load() {
      container.innerHTML = renderSuiteNav(sp.id) + u.renderKpiCards([
        ['Status', 'Loading…', '<div class="zsd-delta">Querying ' + esc(endpoint) + '</div>']
      ]) + '<div class="zsd-card zsd-panel" style="margin-top:12px;padding:24px;text-align:center;color:var(--muted-foreground);">Loading Zenve Fashion dashboard…</div>';
      wireSuiteNav(container);

      var jobs = [fetch(buildUrl(endpoint, state)).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })];
      if (sp.id === 'fashion_dashboard') {
        jobs.push(fetch('/api/v1/fashion/designers').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }));
      }
      Promise.all(jobs)
        .then(function (results) {
          var data = results[0] || { connected: false, kpis: {}, charts: {}, tables_expected_count: 33, tables_found_count: 0 };
          var designersData = results[1] || null;
          // Always render full dashboard layout — shows real 0 values when DB is not connected yet.
          renderDashboardContent(sp, data, designersData, u, container, load);
        })
        .catch(function (err) {
          renderDashboardContent(
            sp,
            { connected: false, connection: { error: err.message }, kpis: {}, charts: {}, tables_expected_count: 33, tables_found_count: 0 },
            null,
            u,
            container,
            load
          );
        });
    }

    load();
  }

  window.ZenveFashion = {
    render: renderFashionModule,
    endpoints: ENDPOINT_MAP
  };
})();
