export default function ProgressBar({ progress, message }) {
  return (
    <div style={{ padding: '20px 0' }} className="animate-fade-in">
      <div style={{
        background: 'var(--bg-primary)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', padding: 24, boxShadow: 'var(--shadow)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ color: 'var(--primary)', animation: 'spin 1.5s linear infinite' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <span style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-primary)' }}>{message || 'Processing with AI...'}</span>
        </div>
        <div style={{ height: 8, background: 'var(--gray-100)', borderRadius: 4, overflow: 'hidden', marginBottom: 12 }}>
          <div style={{
            height: '100%',
            background: 'linear-gradient(90deg, var(--primary), var(--primary-light))',
            borderRadius: 4,
            width: `${Math.min(progress, 100)}%`,
            transition: 'width 0.5s ease',
            position: 'relative',
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>{Math.round(progress)}%</span>
        </div>
      </div>
      <style jsx>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
