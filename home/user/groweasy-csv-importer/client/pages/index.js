import { useState, useCallback } from 'react';
import Head from 'next/head';
import DropZone from '../components/DropZone';
import DataTable from '../components/DataTable';
import ProgressBar from '../components/ProgressBar';
import Summary from '../components/Summary';
import { uploadCSVForPreview, processDataWithAI } from '../lib/api';

export default function Home() {
  const [step, setStep] = useState('upload'); // upload | preview | processing | result
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [resultData, setResultData] = useState(null);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [error, setError] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const handleFileSelected = useCallback(async (selectedFile) => {
    setFile(selectedFile);
    setError(null);
    setStep('preview');
    setProgress(20);
    setProgressMessage('Parsing CSV file...');

    try {
      const data = await uploadCSVForPreview(selectedFile);
      setPreviewData(data);
      setProgress(100);
      setTimeout(() => setProgress(0), 500);
    } catch (err) {
      setError(err.message);
      setStep('upload');
      setProgress(0);
    }
  }, []);

  const handleConfirmImport = useCallback(async () => {
    if (!previewData) return;

    setStep('processing');
    setProgress(10);
    setProgressMessage('Analyzing CSV structure...');

    try {
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev < 90) return prev + Math.random() * 15;
          return prev;
        });
      }, 2000);

      setProgress(30);
      setProgressMessage('Sending data to AI for intelligent field mapping...');

      const data = await processDataWithAI({
        previewId: previewData.previewId,
      });

      clearInterval(progressInterval);
      setProgress(100);
      setResultData(data);

      setTimeout(() => {
        setStep('result');
        setProgress(0);
      }, 500);
    } catch (err) {
      setError(err.message);
      setStep('preview');
      setProgress(0);
    }
  }, [previewData]);

  const handleReset = useCallback(() => {
    setStep('upload');
    setFile(null);
    setPreviewData(null);
    setResultData(null);
    setProgress(0);
    setProgressMessage('');
    setError(null);
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(d => !d);
    document.documentElement.style.setProperty('--bg-secondary', isDarkMode ? '#f8fafc' : '#1e293b');
    document.documentElement.style.setProperty('--bg-primary', isDarkMode ? '#ffffff' : '#0f172a');
  };

  return (
    <div className={`app ${isDarkMode ? 'dark' : ''}`}>
      <Head>
        <title>GrowEasy - AI CSV Importer</title>
        <meta name="description" content="AI-powered CSV Importer for GrowEasy CRM" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📊</text></svg>" />
      </Head>

      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="header-left">
            <div className="logo">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              <span className="logo-text">
                GrowEasy <span className="logo-accent">CSV Importer</span>
              </span>
            </div>
            <span className="badge">AI-Powered</span>
          </div>
          <div className="header-right">
            <div className="steps-indicator">
              <StepDot active={step === 'upload'} completed={step !== 'upload'} label="Upload" />
              <StepLine active={step === 'preview' || step === 'processing' || step === 'result'} />
              <StepDot active={step === 'preview'} completed={step === 'processing' || step === 'result'} label="Preview" />
              <StepLine active={step === 'processing' || step === 'result'} />
              <StepDot active={step === 'processing' || step === 'result'} completed={step === 'result'} label="Import" />
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="container">
          {/* Error Banner */}
          {error && (
            <div className="error-banner animate-fade-in">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
              <button className="error-close" onClick={() => setError(null)}>×</button>
            </div>
          )}

          {/* Step 1: Upload */}
          {step === 'upload' && (
            <div className="step-content animate-fade-in">
              <div className="step-header">
                <h1 className="step-title">Import CRM Leads from CSV</h1>
                <p className="step-subtitle">
                  Upload any CSV file — your data is intelligently mapped to GrowEasy CRM fields using AI.
                  Supports Facebook, Google Ads, Excel exports, and more.
                </p>
              </div>
              <DropZone onFileSelected={handleFileSelected} />
              <div className="features-grid">
                <FeatureCard
                  icon={
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5" />
                      <line x1="12" y1="22" x2="12" y2="15.5" />
                      <polyline points="22 8.5 12 15.5 2 8.5" />
                    </svg>
                  }
                  title="AI-Powered Mapping"
                  description="Intelligently maps any CSV column structure to CRM fields"
                />
                <FeatureCard
                  icon={
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <line x1="3" y1="9" x2="21" y2="9" />
                      <line x1="9" y1="21" x2="9" y2="9" />
                    </svg>
                  }
                  title="Any CSV Format"
                  description="Works with Facebook, Google Ads, Real Estate CRM, and manual exports"
                />
                <FeatureCard
                  icon={
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                  }
                  title="Smart Field Extraction"
                  description="Extracts name, email, phone, company, location, status, and more"
                />
                <FeatureCard
                  icon={
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                  }
                  title="Batch Processing"
                  description="Handles large datasets with batch AI processing and retry logic"
                />
              </div>
            </div>
          )}

          {/* Step 2: Preview */}
          {step === 'preview' && previewData && (
            <div className="step-content animate-fade-in">
              <div className="step-header">
                <div className="step-header-row">
                  <div>
                    <h2 className="step-title">Preview Your Data</h2>
                    <p className="step-subtitle">
                      Review the parsed CSV data before AI processing.
                      Found <strong>{previewData.totalRows}</strong> records with <strong>{previewData.headers.length}</strong> columns.
                    </p>
                  </div>
                  <button className="btn btn-outline" onClick={handleReset}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="23 4 23 10 17 10" />
                      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                    </svg>
                    Upload Different File
                  </button>
                </div>
                <div className="file-info">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <span>{previewData.filename}</span>
                </div>
              </div>

              <DataTable
                headers={previewData.headers}
                records={previewData.records}
                caption={`Previewing ${previewData.previewRows} of ${previewData.totalRows} rows`}
              />

              <div className="step-actions">
                <p className="action-info">
                  Once confirmed, our AI will intelligently map your CSV columns to CRM fields.
                </p>
                <div className="action-buttons">
                  <button className="btn btn-outline" onClick={handleReset}>
                    Cancel
                  </button>
                  <button className="btn btn-primary" onClick={handleConfirmImport}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    Confirm & Import with AI
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Processing */}
          {step === 'processing' && (
            <div className="step-content animate-fade-in">
              <div className="step-header">
                <h2 className="step-title">AI Processing in Progress</h2>
                <p className="step-subtitle">
                  Our AI is intelligently mapping your CSV columns to GrowEasy CRM fields...
                </p>
              </div>
              <ProgressBar progress={progress} message={progressMessage} />
            </div>
          )}

          {/* Step 4: Result */}
          {step === 'result' && resultData && (
            <div className="step-content animate-fade-in">
              <div className="step-header">
                <div className="step-header-row">
                  <div>
                    <div className="result-badge">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                      Import Complete
                    </div>
                    <h2 className="step-title">AI Extracted CRM Records</h2>
                    <p className="step-subtitle">
                      Your CSV data has been intelligently mapped to GrowEasy CRM fields.
                    </p>
                  </div>
                  <button className="btn btn-outline" onClick={handleReset}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="23 4 23 10 17 10" />
                      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                    </svg>
                    Import Another File
                  </button>
                </div>
              </div>

              <Summary stats={resultData.stats} skippedRecords={resultData.skipped} />

              <div style={{ marginTop: '24px' }}>
                <DataTable
                  type="crm"
                  records={resultData.extracted}
                  caption={`${resultData.stats.imported} successfully imported CRM records`}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <p>GrowEasy AI CSV Importer &copy; {new Date().getFullYear()} &mdash; Built for the GrowEasy Assignment</p>
        </div>
      </footer>

      <style jsx>{`
        .app {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .header {
          background: var(--bg-primary);
          border-bottom: 1px solid var(--border);
          padding: 16px 0;
          position: sticky;
          top: 0;
          z-index: 100;
          backdrop-filter: blur(8px);
        }

        .header-content {
          max-width: 1024px;
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--primary);
        }

        .logo-text {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .logo-accent {
          color: var(--primary);
        }

        .badge {
          background: var(--primary-bg);
          color: var(--primary);
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .steps-indicator {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .main {
          flex: 1;
          padding: 40px 0;
        }

        .container {
          max-width: 1024px;
          margin: 0 auto;
          padding: 0 24px;
        }

        .step-content {
          max-width: 100%;
        }

        .step-header {
          margin-bottom: 24px;
        }

        .step-header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 12px;
        }

        .step-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .step-subtitle {
          color: var(--text-secondary);
          font-size: 0.95rem;
          line-height: 1.6;
        }

        .file-info {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: var(--primary-bg);
          color: var(--primary);
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          font-weight: 500;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 16px;
          margin-top: 32px;
        }

        .error-banner {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 18px;
          background: var(--danger-bg);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: var(--radius);
          color: var(--danger);
          font-size: 0.9rem;
          margin-bottom: 24px;
        }

        .error-close {
          margin-left: auto;
          background: none;
          border: none;
          color: var(--danger);
          font-size: 1.3rem;
          cursor: pointer;
          padding: 0 4px;
        }

        .step-actions {
          margin-top: 24px;
          padding: 20px;
          background: var(--bg-primary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
        }

        .action-info {
          color: var(--text-secondary);
          font-size: 0.9rem;
          margin-bottom: 16px;
        }

        .action-buttons {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
        }

        .result-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          background: var(--success-bg);
          color: var(--success);
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 600;
          margin-bottom: 12px;
        }

        .btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: var(--radius-sm);
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          border: none;
        }

        .btn-primary {
          background: var(--primary);
          color: white;
        }

        .btn-primary:hover {
          background: var(--primary-dark);
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
        }

        .btn-outline {
          background: transparent;
          color: var(--text-secondary);
          border: 1px solid var(--border);
        }

        .btn-outline:hover {
          border-color: var(--primary);
          color: var(--primary);
          background: var(--primary-bg);
        }

        .footer {
          background: var(--bg-primary);
          border-top: 1px solid var(--border);
          padding: 20px 0;
          text-align: center;
          color: var(--text-secondary);
          font-size: 0.85rem;
        }

        @media (max-width: 768px) {
          .header-content {
            flex-direction: column;
            gap: 12px;
          }

          .step-header-row {
            flex-direction: column;
          }

          .action-buttons {
            flex-direction: column;
          }

          .btn {
            justify-content: center;
            width: 100%;
          }

          .features-grid {
            grid-template-columns: 1fr;
          }

          .step-title {
            font-size: 1.25rem;
          }
        }
      `}</style>
    </div>
  );
}

function StepDot({ active, completed, label }) {
  return (
    <div className="step-dot" style={{ textAlign: 'center' }}>
      <div style={{
        width: 24,
        height: 24,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.7rem',
        fontWeight: 700,
        background: completed ? 'var(--primary)' : active ? 'var(--primary)' : 'var(--gray-200)',
        color: completed || active ? 'white' : 'var(--gray-400)',
        transition: 'all 0.3s ease',
      }}>
        {completed && !active ? '✓' : label.charAt(0)}
      </div>
      <span style={{
        fontSize: '0.65rem',
        color: active || completed ? 'var(--primary)' : 'var(--gray-400)',
        fontWeight: active ? 600 : 400,
      }}>
        {label}
      </span>

      <style jsx>{`
        .step-dot {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }
      `}</style>
    </div>
  );
}

function StepLine({ active }) {
  return (
    <div style={{
      width: 24,
      height: 2,
      background: active ? 'var(--primary)' : 'var(--gray-200)',
      borderRadius: 1,
      transition: 'background 0.3s ease',
    }} />
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h4 className="feature-title">{title}</h4>
      <p className="feature-desc">{description}</p>

      <style jsx>{`
        .feature-card {
          padding: 20px;
          background: var(--bg-primary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          transition: all 0.2s ease;
        }

        .feature-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
          border-color: var(--primary-light);
        }

        .feature-icon {
          color: var(--primary);
          margin-bottom: 12px;
        }

        .feature-title {
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 6px;
        }

        .feature-desc {
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }
      `}</style>
    </div>
  );
}
