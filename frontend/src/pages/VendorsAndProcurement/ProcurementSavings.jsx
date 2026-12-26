import React, { useEffect, useState } from 'react';
import DashboardLayout from '../shared/DashboardLayout';
import KpiCard from '../shared/KpiCard';

const API_BASE = import.meta.env?.VITE_API_BASE_URL || '/api/v1';

const fmtINR = (val) =>
  '₹' + Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

function DynamicTable({ rows, emptyText }) {
  if (!rows || rows.length === 0) {
    return <div style={{ padding: '24px', textAlign: 'center', color: 'var(--muted-foreground, #64748b)', fontSize: '13px' }}>{emptyText}</div>;
  }
  const cols = Object.keys(rows[0]).slice(0, 10);
  return (
    <div style={{ overflowX: 'auto', margin: '0 -24px -22px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
        <thead>
          <tr style={{ background: 'var(--muted, #f8fafc)', borderBottom: '1px solid var(--border, rgba(0,0,0,0.08))' }}>
            {cols.map((c) => (
              <th key={c} style={{ padding: '10px 12px', textAlign: 'left', color: 'var(--muted-foreground, #64748b)', fontWeight: 600, whiteSpace: 'nowrap' }}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id ?? i} style={{ borderBottom: '1px solid var(--border, rgba(0,0,0,0.06))' }}>
              {cols.map((c) => (
                <td key={c} style={{ padding: '10px 12px', color: 'var(--foreground, #334155)', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {r[c] === null || r[c] === undefined || r[c] === '' ? '—' : String(r[c])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ProcurementSavings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/vendors-analytics/procurement-savings`)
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
      subcategory="Procurement Savings"
      title="Procurement Credits & Value Realization"
      subtitle="Live records from vendor_mirror_online_vendor_credit & designer_credit_* tables"
      icon="💰"
      badge={data ? `Live: ${data.source_database}` : loading ? 'Loading...' : 'Offline'}
    >
      {error && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(248,113,113,0.12)', color: '#f87171', fontSize: '13px' }}>
          Failed to load procurement savings from zenve_main_db: {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        <KpiCard label="Total Credits & Wallet" value={loading ? '—' : fmtINR(data?.total_savings)} delta="" trend="neutral" subtext="Vendor credits + designer wallet" icon="💰" />
        <KpiCard label="Online Vendor Credits" value={loading ? '—' : fmtINR(data?.total_vendor_credits)} delta="" trend="neutral" subtext="vendor_mirror_online_vendor_credit" icon="🏷️" />
        <KpiCard label="Designer Wallet Balance" value={loading ? '—' : fmtINR(data?.designer_wallet_balance)} delta="" trend="neutral" subtext="vendor_mirror_designer_credit_wallet" icon="👛" />
        <KpiCard label="Credit Statements" value={loading ? '—' : `${data?.credit_statements_count ?? 0}`} delta="" trend="neutral" subtext="vendor_mirror_designer_credit_statement" icon="📄" />
      </div>

      <div style={card}>
        <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 700, color: 'var(--foreground, #0f172a)' }}>💰 Online Vendor Credits</h3>
        {loading ? <div style={{ padding: '24px', textAlign: 'center' }}>Loading...</div> : <DynamicTable rows={data?.vendor_credits} emptyText="No records in vendor_mirror_online_vendor_credit" />}
      </div>

      <div style={card}>
        <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 700, color: 'var(--foreground, #0f172a)' }}>📄 Designer Credit Statements (Latest 50)</h3>
        {loading ? <div style={{ padding: '24px', textAlign: 'center' }}>Loading...</div> : <DynamicTable rows={data?.statements} emptyText="No records in vendor_mirror_designer_credit_statement" />}
      </div>
    </DashboardLayout>
  );
}
