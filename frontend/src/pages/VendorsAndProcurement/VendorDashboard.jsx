import React, { useEffect, useState } from 'react';
import DashboardLayout from '../shared/DashboardLayout';
import KpiCard from '../shared/KpiCard';

const API_BASE = import.meta.env?.VITE_API_BASE_URL || '/api/v1';

const fmtINR = (val) =>
  '₹' + Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

export default function VendorDashboard() {
  const [data, setData] = useState(null);
  const [perf, setPerf] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`${API_BASE}/vendors-analytics/dashboard`).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      }),
      fetch(`${API_BASE}/vendors-analytics/performance`).then((r) =>
        r.ok ? r.json() : { vendors: [] }
      ),
    ])
      .then(([dash, p]) => {
        if (!active) return;
        setData(dash);
        setPerf(p?.vendors || []);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const kpis = data?.kpis || {};
  const card = {
    background: 'var(--card, #ffffff)',
    border: '1px solid var(--border, rgba(255,255,255,0.08))',
    borderRadius: '12px',
    padding: '22px 24px',
  };

  return (
    <DashboardLayout
      category="Vendors & Procurement"
      subcategory="Vendor Dashboard"
      title="Vendor Intelligence & Procurement Command Center"
      subtitle="Live data from zenve_main_db (vendor_mirror_* tables)"
      icon="🤝"
      badge={data ? `Live: ${data.source_database}` : loading ? 'Loading...' : 'Offline'}
    >
      {error && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(248,113,113,0.12)', color: '#f87171', fontSize: '13px' }}>
          Failed to load Vendor Dashboard from zenve_main_db: {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        <KpiCard label="Total Vendors" value={loading ? '—' : `${kpis.total_vendors ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_vendors_vendor" icon="🏭" />
        <KpiCard label="KYC Requests" value={loading ? '—' : `${kpis.kyc_requests ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_vendors_vendorkycrequest" icon="📋" />
        <KpiCard label="Products" value={loading ? '—' : `${kpis.vendor_products_count ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_product" icon="📦" />
        <KpiCard label="Size Stock Records" value={loading ? '—' : `${kpis.size_stock_records ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_product_size_stock" icon="📊" />
        <KpiCard label="Orders" value={loading ? '—' : `${kpis.total_orders ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_orders_order" icon="📑" />
        <KpiCard label="Order Items" value={loading ? '—' : `${kpis.total_order_items ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_orders_orderitem" icon="🛒" />
        <KpiCard label="Total Settlements" value={loading ? '—' : fmtINR(kpis.total_settlements)} delta={`${kpis.settlements_count ?? 0} records`} trend="neutral" subtext="vendor_mirror_orders_settlement" icon="💸" />
        <KpiCard label="Vendor Credits" value={loading ? '—' : fmtINR(kpis.total_vendor_credits)} delta="" trend="neutral" subtext="vendor_mirror_online_vendor_credit" icon="💰" />
        <KpiCard label="Designer Wallet" value={loading ? '—' : fmtINR(kpis.designer_wallet_balance)} delta="" trend="neutral" subtext="vendor_mirror_designer_credit_wallet" icon="👛" />
        <KpiCard label="Returns" value={loading ? '—' : `${kpis.returns_count ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_orders_return_request" icon="↩️" />
        <KpiCard label="Reviews" value={loading ? '—' : `${kpis.reviews_count ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_reviews_review" icon="⭐" />
      </div>

      <div style={card}>
        <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 700, color: 'var(--foreground, #0f172a)' }}>
          🏭 Vendor Performance Summary (zenve_main_db)
        </h3>
        <div style={{ overflowX: 'auto', margin: '0 -24px -22px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead>
              <tr style={{ background: 'var(--muted, #f8fafc)', borderBottom: '1px solid var(--border, rgba(0,0,0,0.08))' }}>
                {['Vendor', 'Status', 'Products', 'Inventory Units', 'Avg. Price', 'Orders', 'Returns', 'Return Rate', 'Avg. Rating'].map((h) => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', color: 'var(--muted-foreground, #64748b)', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} style={{ padding: '24px', textAlign: 'center', color: 'var(--muted-foreground, #64748b)' }}>Loading vendor data...</td></tr>
              ) : perf.length === 0 ? (
                <tr><td colSpan={9} style={{ padding: '24px', textAlign: 'center', color: 'var(--muted-foreground, #64748b)' }}>No vendor records found in zenve_main_db</td></tr>
              ) : (
                perf.map((v, i) => (
                  <tr key={v.vendor_id ?? i} style={{ borderBottom: '1px solid var(--border, rgba(0,0,0,0.06))' }}>
                    <td style={{ padding: '11px 14px', fontWeight: 600, color: 'var(--foreground, #0f172a)' }}>{v.name}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <span style={{ padding: '2px 8px', borderRadius: '4px', background: 'rgba(59,130,246,0.12)', color: '#60a5fa', fontSize: '10px', fontWeight: 700 }}>{v.status}</span>
                    </td>
                    <td style={{ padding: '11px 14px' }}>{v.product_count}</td>
                    <td style={{ padding: '11px 14px', fontFamily: '"IBM Plex Mono", monospace', color: '#38bdf8' }}>{Number(v.total_inventory_units || 0).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '11px 14px', fontFamily: '"IBM Plex Mono", monospace', color: '#34d399' }}>{fmtINR(v.avg_selling_price)}</td>
                    <td style={{ padding: '11px 14px' }}>{v.orders_count}</td>
                    <td style={{ padding: '11px 14px' }}>{v.returns_count}</td>
                    <td style={{ padding: '11px 14px' }}>{v.return_rate_pct}%</td>
                    <td style={{ padding: '11px 14px', color: '#fbbf24', fontWeight: 600 }}>{v.avg_rating}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
