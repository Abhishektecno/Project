export default function Summary({ stats, skippedRecords }) {
  if (!stats) return null;

  const cards = [
    {
      label: 'Total Records',
      value: stats.total,
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      ),
      color: 'var(--primary)',
      bg: 'var(--primary-bg)',
    },
    {
      label: 'Successfully Imported',
      value: stats.imported,
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      ),
      color: 'var(--success)',
      bg: 'var(--success-bg)',
    },
    {
      label: 'Skipped Records',
      value: stats.skipped,
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      ),
      color: stats.skipped > 0 ? 'var(--warning)' : 'var(--success)',
      bg: stats.skipped > 0 ? 'var(--warning-bg)' : 'var(--success-bg)',
    },
    {
      label: 'Batches Processed',
      value: stats.batchesProcessed,
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5" />
          <line x1="12" y1="22" x2="12" y2="15.5" />
          <polyline points="22 8.5 12 15.5 2 8.5" />
        </svg>
      ),
      color: 'var(--primary)',
      bg: 'var(--primary-bg)',
    },
  ];

  return (
    <div className="summary-wrapper animate-fade-in">
      <h3 className="summary-title">Import Summary</h3>

      <div className="summary-grid">
        {cards.map((card, i) => (
          <div key={i} className="summary-card" style={{ '--card-color': card.color, '--card-bg': card.bg }}>
            <div className="card-icon" style={{ background: card.bg, color: card.color }}>
              {card.icon}
            </div>
            <div className="card-value" style={{ color: card.color }}>{card.value}</div>
            <div className="card-label">{card.label}</div>
          </div>
        ))}
      </div>

      {skippedRecords && skippedRecords.length > 0 && (
        <div className="skipped-section">
          <h4 className="skipped-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            Skipped Records ({skippedRecords.length})
          </h4>
          <div className="skipped-list">
            {skippedRecords.map((record, i) => (
              <div key={i} className="skipped-item">
                <span className="skipped-index">#{i + 1}</span>
                <span className="skipped-reason">{record.skip_reason || 'No reason provided'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <style jsx>{`
        .summary-wrapper {
          margin-top: 24px;
        }

        .summary-title {
          font-size: 1.1rem;
          font-weight: 600;
          margin-bottom: 16px;
          color: var(--text-primary);
        }

        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }

        .summary-card {
          background: var(--bg-primary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 20px;
          text-align: center;
          transition: all 0.2s ease;
        }

        .summary-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
          border-color: var(--card-color);
        }

        .card-icon {
          display: inline-flex;
          padding: 10px;
          border-radius: var(--radius-sm);
          margin-bottom: 12px;
        }

        .card-value {
          font-size: 2rem;
          font-weight: 700;
          line-height: 1.2;
          margin-bottom: 4px;
        }

        .card-label {
          font-size: 0.85rem;
          color: var(--text-secondary);
          font-weight: 500;
        }

        .skipped-section {
          background: var(--warning-bg);
          border: 1px solid rgba(245, 158, 11, 0.3);
          border-radius: var(--radius);
          padding: 16px 20px;
        }

        .skipped-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--warning);
          margin-bottom: 12px;
        }

        .skipped-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .skipped-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 8px 12px;
          background: var(--bg-primary);
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
        }

        .skipped-index {
          font-weight: 600;
          color: var(--text-secondary);
          min-width: 28px;
        }

        .skipped-reason {
          color: var(--text-primary);
        }

        @media (max-width: 640px) {
          .summary-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .card-value {
            font-size: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
}
