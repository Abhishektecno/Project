export default function Summary({ stats, skippedRecords }) {
  if (!stats) return null;

  const cards = [
    {
      label: 'Total Records', value: stats.total,
      color: 'var(--primary)', bg: 'var(--primary-bg)',
      icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>'
    },
    {
      label: 'Successfully Imported', value: stats.imported,
      color: 'var(--success)', bg: 'var(--success-bg)',
      icon: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>'
    },
    {
      label: 'Skipped Records', value: stats.skipped,
      color: stats.skipped > 0 ? 'var(--warning)' : 'var(--success)',
      bg: stats.skipped > 0 ? 'var(--warning-bg)' : 'var(--success-bg)',
      icon: '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>'
    },
    {
      label: 'Batches Processed', value: stats.batchesProcessed,
      color: 'var(--primary)', bg: 'var(--primary-bg)',
      icon: '<polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5"/><line x1="12" y1="22" x2="12" y2="15.5"/><polyline points="22 8.5 12 15.5 2 8.5"/>'
    },
  ];

  const SvgIcon = ({ path }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: path }} />
  );

  return (
    <div style={{ marginTop: 24 }} className="animate-fade-in">
      <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' }}>Import Summary</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
        {cards.map((card, i) => (
          <div key={i} style={{
            background: 'var(--bg-primary)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: 20, textAlign: 'center',
            transition: 'all 0.2s ease',
          }}>
            <div style={{
              display: 'inline-flex', padding: 10, borderRadius: 'var(--radius-sm)',
              marginBottom: 12, background: card.bg, color: card.color,
            }}>
              <SvgIcon path={card.icon} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1.2, marginBottom: 4, color: card.color }}>{card.value}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{card.label}</div>
          </div>
        ))}
      </div>

      {skippedRecords && skippedRecords.length > 0 && (
        <div style={{
          background: 'var(--warning-bg)', border: '1px solid rgba(245,158,11,0.3)',
          borderRadius: 'var(--radius)', padding: '16px 20px',
        }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.95rem', fontWeight: 600, color: 'var(--warning)', marginBottom: 12 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            Skipped Records ({skippedRecords.length})
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {skippedRecords.map((record, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '8px 12px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-secondary)', minWidth: 28 }}>#{i + 1}</span>
                <span style={{ color: 'var(--text-primary)' }}>{record.skip_reason || 'No reason provided'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
