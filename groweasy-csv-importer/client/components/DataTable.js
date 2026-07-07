import { useState, useMemo } from 'react';

function CellValue({ value, header }) {
  if (value === null || value === undefined || value === '') {
    return <span style={{ color: 'var(--gray-400)' }}>—</span>;
  }

  if (header === 'crm_status' && typeof value === 'string') {
    const colors = {
      'GOOD_LEAD_FOLLOW_UP': { bg: 'rgba(99,102,241,0.1)', color: '#6366f1' },
      'DID_NOT_CONNECT': { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b' },
      'BAD_LEAD': { bg: 'rgba(239,68,68,0.1)', color: '#ef4444' },
      'SALE_DONE': { bg: 'rgba(16,185,129,0.1)', color: '#10b981' },
    };
    const style = colors[value] || { bg: 'rgba(107,114,128,0.1)', color: '#6b7280' };
    return (
      <span style={{
        display: 'inline-block', padding: '2px 10px', borderRadius: '20px',
        fontSize: '0.8rem', fontWeight: 600, background: style.bg, color: style.color,
      }}>{value}</span>
    );
  }

  return <span>{String(value)}</span>;
}

function formatHeader(header) {
  return header.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export default function DataTable({ headers, records, type = 'preview', caption }) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const sortedRecords = useMemo(() => {
    if (!sortKey || !records) return records || [];
    return [...records].sort((a, b) => {
      const aVal = (a[sortKey] || '').toString().toLowerCase();
      const bVal = (b[sortKey] || '').toString().toLowerCase();
      if (sortDir === 'asc') return aVal.localeCompare(bVal);
      return bVal.localeCompare(aVal);
    });
  }, [records, sortKey, sortDir]);

  const handleSort = (header) => {
    if (sortKey === header) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(header); setSortDir('asc'); }
  };

  if (!records || records.length === 0) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
        padding: 48, color: 'var(--text-secondary)',
        background: 'var(--bg-primary)', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
      }}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <line x1="9" y1="15" x2="15" y2="15" />
        </svg>
        <p>No data to display</p>
      </div>
    );
  }

  const isCrmTable = type === 'crm';
  const validRecords = records.filter(r => !r.skipped);
  const displayRecords = isCrmTable ? validRecords : sortedRecords;
  const displayHeaders = isCrmTable
    ? ['name', 'email', 'country_code', 'mobile_without_country_code', 'company', 'city', 'state', 'country', 'crm_status', 'crm_note', 'data_source']
    : headers;

  return (
    <div style={{
      background: 'var(--bg-primary)', borderRadius: 'var(--radius)',
      border: '1px solid var(--border)', overflow: 'hidden',
    }}>
      {caption && (
        <div style={{
          padding: '16px 20px', fontSize: '0.9rem', fontWeight: 600,
          color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)',
          background: 'var(--bg-secondary)',
        }}>{caption}</div>
      )}
      <div style={{ overflowX: 'auto', overflowY: 'auto', maxHeight: 480 }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
          <thead style={{ position: 'sticky', top: 0, zIndex: 10 }}>
            <tr>
              <th style={{ width: 40, minWidth: 40, textAlign: 'center', color: 'var(--gray-400)', fontSize: '0.8rem', padding: '12px 14px', background: 'var(--bg-secondary)', borderBottom: '2px solid var(--border)', fontWeight: 600 }}>#</th>
              {displayHeaders.map((header) => (
                <th key={header} onClick={() => handleSort(header)}
                  style={{
                    padding: '12px 14px', textAlign: 'left', fontWeight: 600,
                    color: sortKey === header ? 'var(--primary)' : 'var(--text-secondary)',
                    fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em',
                    cursor: 'pointer', userSelect: 'none',
                    borderBottom: '2px solid var(--border)',
                    background: 'var(--bg-secondary)',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    {formatHeader(header)}
                    <span style={{ fontSize: '0.7rem', opacity: sortKey === header ? 1 : 0.5 }}>
                      {sortKey === header ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayRecords.slice(0, 100).map((record, rowIndex) => (
              <tr key={rowIndex} style={record.skipped ? { opacity: 0.5 } : {}}>
                <td style={{ padding: '10px 14px', textAlign: 'center', color: 'var(--gray-400)', fontSize: '0.8rem', borderBottom: '1px solid var(--border)' }}>{rowIndex + 1}</td>
                {displayHeaders.map((header) => (
                  <td key={header} style={{
                    padding: '10px 14px', borderBottom: '1px solid var(--border)',
                    color: 'var(--text-primary)', maxWidth: 250, overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}>
                    <CellValue value={record[header]} header={header} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {displayRecords.length > 100 && (
        <div style={{ padding: '12px 20px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', borderTop: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
          Showing 100 of {displayRecords.length} records
        </div>
      )}
    </div>
  );
}
