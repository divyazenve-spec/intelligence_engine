import React, { useEffect, useState } from 'react';
import DashboardLayout from '../shared/DashboardLayout';
import KpiCard from '../shared/KpiCard';

const API_BASE = import.meta.env?.VITE_API_BASE_URL || '/api/v1';

const fmtINR = (val) =>
  '₹' + Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

export default function VendorPerformance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/vendors-analytics/performance`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => {
        if (!active) return;
        setData(json);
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

  const summary = data?.summary || {};
  const vendors = data?.vendors || [];
  const card = { background: 'var(--card, #ffffff)', border: '1px solid var(--border, rgba(255,255,255,0.08))', borderRadius: '12px', padding: '22px 24px' };

  return (
    <DashboardLayout
      category="Vendors & Procurement"
      subcategory="Vendor Performance"
      title="Vendor Performance & SLA Analytics"
      subtitle="Live metrics from vendor_mirror_* tables in zenve_main_db"
      icon="📊"
      badge={data ? `Live: ${data.source_database}` : loading ? 'Loading...' : 'Offline'}
    >
      {error && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(248,113,113,0.12)', color: '#f87171', fontSize: '13px' }}>
          Failed to load vendor performance from zenve_main_db: {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        <KpiCard label="Total Vendors" value={loading ? '—' : `${summary.total_vendors ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_vendors_vendor" icon="🏭" />
        <KpiCard label="Total Products" value={loading ? '—' : `${summary.total_products ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_product" icon="📦" />
        <KpiCard label="Total Stock Units" value={loading ? '—' : Number(summary.total_stock_units ?? 0).toLocaleString('en-IN')} delta="" trend="neutral" subtext="vendor_mirror_product_size_stock" icon="📊" />
        <KpiCard label="Orders" value={loading ? '—' : `${summary.total_orders ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_orders_order" icon="📑" />
        <KpiCard label="Returns" value={loading ? '—' : `${summary.total_returns ?? 0}`} delta={`${summary.return_rate_pct ?? 0}% rate`} trend="neutral" subtext="vendor_mirror_orders_return_request" icon="↩️" />
        <KpiCard label="Avg. Rating" value={loading ? '—' : `${summary.avg_rating ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_reviews_review" icon="⭐" />
      </div>

      <div style={card}>
        <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 700, color: 'var(--foreground, #0f172a)' }}>📊 Vendor Performance Scoreboard</h3>
        <div style={{ overflowX: 'auto', margin: '0 -24px -22px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead>
              <tr style={{ background: 'var(--muted, #f8fafc)', borderBottom: '1px solid var(--border, rgba(0,0,0,0.08))' }}>
                {['Vendor', 'Status', 'Products', 'Inventory Units', 'Avg. Price', 'Orders', 'Returns', 'Return Rate', 'Avg. Rating'].map((h) => (
                  <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: 'var(--muted-foreground, #64748b)', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} style={{ padding: '24px', textAlign: 'center', color: 'var(--muted-foreground, #64748b)' }}>Loading...</td></tr>
              ) : vendors.length === 0 ? (
                <tr><td colSpan={9} style={{ padding: '24px', textAlign: 'center', color: 'var(--muted-foreground, #64748b)' }}>No vendor records found in zenve_main_db</td></tr>
              ) : (
                vendors.map((v, i) => (
                  <tr key={v.vendor_id ?? i} style={{ borderBottom: '1px solid var(--border, rgba(0,0,0,0.06))' }}>
                    <td style={{ padding: '11px 12px', fontWeight: 600, color: 'var(--foreground, #0f172a)' }}>{v.name}</td>
                    <td style={{ padding: '11px 12px', color: 'var(--muted-foreground, #64748b)' }}>{v.status}</td>
                    <td style={{ padding: '11px 12px' }}>{v.product_count}</td>
                    <td style={{ padding: '11px 12px', fontFamily: '"IBM Plex Mono", monospace', color: '#38bdf8' }}>{Number(v.total_inventory_units || 0).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '11px 12px', fontFamily: '"IBM Plex Mono", monospace', color: '#34d399' }}>{fmtINR(v.avg_selling_price)}</td>
                    <td style={{ padding: '11px 12px' }}>{v.orders_count}</td>
                    <td style={{ padding: '11px 12px' }}>{v.returns_count}</td>
                    <td style={{ padding: '11px 12px' }}>{v.return_rate_pct}%</td>
                    <td style={{ padding: '11px 12px', color: '#fbbf24', fontWeight: 600 }}>{v.avg_rating}</td>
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
