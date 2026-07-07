export default function ProgressBar({ progress, message }) {
  return (
    <div className="progress-wrapper animate-fade-in">
      <div className="progress-card">
        <div className="progress-header">
          <div className="progress-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <span className="progress-message">{message || 'Processing with AI...'}</span>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>

        <div className="progress-footer">
          <span className="progress-percentage">{Math.round(progress)}%</span>
          {progress < 100 && (
            <span className="progress-dots">
              <span>.</span><span>.</span><span>.</span>
            </span>
          )}
        </div>
      </div>

      <style jsx>{`
        .progress-wrapper {
          padding: 20px 0;
        }

        .progress-card {
          background: var(--bg-primary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 24px;
          box-shadow: var(--shadow);
        }

        .progress-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 16px;
        }

        .progress-icon {
          color: var(--primary);
          animation: spin 1.5s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .progress-message {
          font-size: 0.95rem;
          font-weight: 500;
          color: var(--text-primary);
        }

        .progress-track {
          height: 8px;
          background: var(--gray-100);
          border-radius: 4px;
          overflow: hidden;
          margin-bottom: 12px;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--primary), var(--primary-light));
          border-radius: 4px;
          transition: width 0.5s ease;
          position: relative;
        }

        .progress-fill::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255,255,255,0.3),
            transparent
          );
          animation: shimmer 2s infinite;
        }

        @keyframes shimmer {
          to { left: 200%; }
        }

        .progress-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .progress-percentage {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--primary);
        }

        .progress-dots span {
          animation: blink 1.4s infinite;
          font-size: 1.5rem;
          color: var(--text-secondary);
          line-height: 0;
        }

        .progress-dots span:nth-child(2) {
          animation-delay: 0.2s;
        }

        .progress-dots span:nth-child(3) {
          animation-delay: 0.4s;
        }

        @keyframes blink {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
