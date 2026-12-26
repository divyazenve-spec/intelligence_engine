import React, { useEffect, useState } from 'react';
import DashboardLayout from '../shared/DashboardLayout';
import KpiCard from '../shared/KpiCard';

const API_BASE = import.meta.env?.VITE_API_BASE_URL || '/api/v1';

export default function Procurement() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/vendors-analytics/procurement`)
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

  const card = { background: 'var(--card, #ffffff)', border: '1px solid var(--border, rgba(255,255,255,0.08))', borderRadius: '12px', padding: '22px 24px' };

  return (
    <DashboardLayout
      category="Vendors & Procurement"
      subcategory="Procurement"
      title="Procurement Overview"
      subtitle="Live counts from vendor_mirror_* tables in zenve_main_db"
      icon="🔄"
      badge={data ? `Live: ${data.source_database}` : loading ? 'Loading...' : 'Offline'}
    >
      {error && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(248,113,113,0.12)', color: '#f87171', fontSize: '13px' }}>
          Failed to load procurement overview from zenve_main_db: {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        <KpiCard label="Vendors" value={loading ? '—' : `${data?.vendors_count ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_vendors_vendor" icon="🏭" />
        <KpiCard label="Products" value={loading ? '—' : `${data?.products_count ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_product" icon="📦" />
        <KpiCard label="Size Stock Records" value={loading ? '—' : `${data?.size_stock_records ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_product_size_stock" icon="📊" />
        <KpiCard label="Orders" value={loading ? '—' : `${data?.orders_count ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_orders_order" icon="📑" />
        <KpiCard label="Order Items" value={loading ? '—' : `${data?.order_items_count ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_orders_orderitem" icon="🛒" />
        <KpiCard label="Returns" value={loading ? '—' : `${data?.returns_count ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_orders_return_request" icon="↩️" />
        <KpiCard label="Media Assets" value={loading ? '—' : `${data?.media_assets_count ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_products_mediaasset" icon="🖼️" />
      </div>

      <div style={card}>
        <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 700, color: 'var(--foreground, #0f172a)' }}>Source Tables</h3>
        <div style={{ fontSize: '13px', color: 'var(--muted-foreground, #64748b)' }}>
          {data?.source_tables?.length ? data.source_tables.join(', ') : 'zenve_main_db'}
        </div>
      </div>
    </DashboardLayout>
  );
}
