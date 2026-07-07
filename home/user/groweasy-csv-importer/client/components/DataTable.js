import { useState, useMemo } from 'react';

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
    if (sortKey === header) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(header);
      setSortDir('asc');
    }
  };

  if (!records || records.length === 0) {
    return (
      <div className="table-empty">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <line x1="9" y1="15" x2="15" y2="15" />
        </svg>
        <p>No data to display</p>

        <style jsx>{`
          .table-empty {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 12px;
            padding: 48px;
            color: var(--text-secondary);
            background: var(--bg-primary);
            border-radius: var(--radius);
            border: 1px solid var(--border);
          }
        `}</style>
      </div>
    );
  }

  const isCrmTable = type === 'crm';
  const skippedRecords = records.filter(r => r.skipped);
  const validRecords = records.filter(r => !r.skipped);
  const displayRecords = type === 'crm' ? validRecords : sortedRecords;
  const displayHeaders = type === 'crm'
    ? ['name', 'email', 'country_code', 'mobile_without_country_code', 'company', 'city', 'state', 'country', 'crm_status', 'crm_note', 'data_source']
    : headers;

  return (
    <div className="table-wrapper">
      {caption && <div className="table-caption">{caption}</div>}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th className="row-number">#</th>
              {displayHeaders.map((header) => (
                <th
                  key={header}
                  onClick={() => handleSort(header)}
                  className={sortKey === header ? 'sorted' : ''}
                >
                  <div className="th-content">
                    <span className="th-label">{formatHeader(header)}</span>
                    <span className="sort-icon">
                      {sortKey === header ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayRecords.slice(0, 100).map((record, rowIndex) => (
              <tr key={rowIndex} className={record.skipped ? 'row-skipped' : ''}>
                <td className="row-number">{rowIndex + 1}</td>
                {displayHeaders.map((header) => (
                  <td key={header} className={`cell-${header}`}>
                    <CellValue value={record[header]} header={header} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {displayRecords.length > 100 && (
        <div className="table-footer">
          Showing 100 of {displayRecords.length} records
        </div>
      )}

      {displayRecords.length > 0 && (
        <div className="table-stats">
          <span className="stat-badge stat-valid">{displayRecords.length} records</span>
          {skippedRecords.length > 0 && (
            <span className="stat-badge stat-skipped">{skippedRecords.length} skipped</span>
          )}
        </div>
      )}

      <style jsx>{`
        .table-wrapper {
          background: var(--bg-primary);
          border-radius: var(--radius);
          border: 1px solid var(--border);
          overflow: hidden;
        }

        .table-caption {
          padding: 16px 20px;
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text-secondary);
          border-bottom: 1px solid var(--border);
          background: var(--bg-secondary);
        }

        .table-container {
          overflow-x: auto;
          overflow-y: auto;
          max-height: 480px;
        }

        .data-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
          font-size: 0.85rem;
          white-space: nowrap;
        }

        thead {
          position: sticky;
          top: 0;
          z-index: 10;
        }

        th {
          background: var(--bg-secondary);
          padding: 12px 14px;
          text-align: left;
          font-weight: 600;
          color: var(--text-secondary);
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          cursor: pointer;
          user-select: none;
          border-bottom: 2px solid var(--border);
          transition: color 0.15s ease;
        }

        th:hover {
          color: var(--primary);
        }

        th.sorted {
          color: var(--primary);
        }

        .th-content {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .sort-icon {
          font-size: 0.7rem;
          opacity: 0.5;
        }

        th.sorted .sort-icon {
          opacity: 1;
        }

        td {
          padding: 10px 14px;
          border-bottom: 1px solid var(--border);
          color: var(--text-primary);
          transition: background 0.15s ease;
          max-width: 250px;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        tbody tr:hover td {
          background: var(--primary-bg);
        }

        tbody tr:last-child td {
          border-bottom: none;
        }

        .row-number {
          width: 40px;
          min-width: 40px;
          text-align: center;
          color: var(--gray-400);
          font-size: 0.8rem;
        }

        .row-skipped td {
          opacity: 0.5;
          text-decoration: line-through;
        }

        .cell-crm_status {
          font-weight: 500;
        }

        .cell-crm_note {
          max-width: 200px;
          white-space: normal;
          word-break: break-word;
        }

        .table-footer {
          padding: 12px 20px;
          text-align: center;
          color: var(--text-secondary);
          font-size: 0.85rem;
          border-top: 1px solid var(--border);
          background: var(--bg-secondary);
        }

        .table-stats {
          display: flex;
          gap: 8px;
          padding: 12px 20px;
          border-top: 1px solid var(--border);
        }

        .stat-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .stat-valid {
          background: var(--success-bg);
          color: var(--success);
        }

        .stat-skipped {
          background: var(--warning-bg);
          color: var(--warning);
        }

        @media (max-width: 768px) {
          .table-container {
            max-height: 360px;
          }
          th, td {
            padding: 8px 10px;
            font-size: 0.8rem;
          }
        }
      `}</style>
    </div>
  );
}

function CellValue({ value, header }) {
  if (value === null || value === undefined || value === '') {
    return <span style={{ color: 'var(--gray-400)' }}>—</span>;
  }

  if (header === 'crm_status') {
    const colors = {
      'GOOD_LEAD_FOLLOW_UP': { bg: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' },
      'DID_NOT_CONNECT': { bg: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' },
      'BAD_LEAD': { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' },
      'SALE_DONE': { bg: 'rgba(16, 185, 129, 0.1)', color: '#10b981' },
    };
    const style = colors[value] || { bg: 'rgba(107, 114, 128, 0.1)', color: '#6b7280' };

    return (
      <span style={{
        display: 'inline-block',
        padding: '2px 10px',
        borderRadius: '20px',
        fontSize: '0.8rem',
        fontWeight: 600,
        background: style.bg,
        color: style.color,
      }}>
        {value}
      </span>
    );
  }

  return <span>{String(value)}</span>;

  // Inline styles for empty value
}

function formatHeader(header) {
  return header
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}
