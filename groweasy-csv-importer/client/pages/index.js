import { useState, useCallback } from 'react';
import Head from 'next/head';
import DropZone from '../components/DropZone';
import DataTable from '../components/DataTable';
import ProgressBar from '../components/ProgressBar';
import Summary from '../components/Summary';
import { uploadCSVForPreview, processDataWithAI } from '../lib/api';

export default function Home() {
  const [step, setStep] = useState('upload');
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [resultData, setResultData] = useState(null);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [error, setError] = useState(null);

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
      const progressInterval = setInterval(() => {
        setProgress(prev => prev < 90 ? prev + Math.random() * 15 : prev);
      }, 2000);

      setProgress(30);
      setProgressMessage('Sending data to AI for intelligent field mapping...');

      const data = await processDataWithAI({ previewId: previewData.previewId });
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

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Head>
        <title>GrowEasy - AI CSV Importer</title>
        <meta name="description" content="AI-powered CSV Importer for GrowEasy CRM" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📊</text></svg>" />
      </Head>

      {/* Header */}
      <header style={{
        background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)',
        padding: '16px 0', position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(8px)',
      }}>
        <div style={{ maxWidth: 1024, margin: '0 auto', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--primary)' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <span style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                GrowEasy <span style={{ color: 'var(--primary)' }}>CSV Importer</span>
              </span>
            </div>
            <span style={{
              background: 'var(--primary-bg)', color: 'var(--primary)',
              padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem',
              fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>AI-Powered</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {['Upload', 'Preview', 'Import'].map((label, i) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem',
                    fontWeight: 700, margin: '0 auto',
                    background: (step !== 'upload' || i === 0) && (i <= ['upload','preview','result'].indexOf(step)) ? 'var(--primary)' : 'var(--gray-200)',
                    color: (step !== 'upload' || i === 0) && (i <= ['upload','preview','result'].indexOf(step)) ? 'white' : 'var(--gray-400)',
                  }}>
                    {i < ['upload','preview','result'].indexOf(step) ? '✓' : label.charAt(0)}
                  </div>
                  <span style={{ fontSize: '0.65rem', color: i === ['upload','preview','result'].indexOf(step) ? 'var(--primary)' : 'var(--gray-400)' }}>{label}</span>
                </div>
                {i < 2 && <div style={{
                  width: 24, height: 2,
                  background: i < ['upload','preview','result'].indexOf(step) ? 'var(--primary)' : 'var(--gray-200)',
                  borderRadius: 1, marginTop: -10,
                }} />}
              </div>
            ))}
          </div>
        </div>
      </header>

      <main style={{ flex: 1, padding: '40px 0' }}>
        <div style={{ maxWidth: 1024, margin: '0 auto', padding: '0 24px' }}>

          {/* Error Banner */}
          {error && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px',
              background: 'var(--danger-bg)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 'var(--radius)', color: 'var(--danger)', fontSize: '0.9rem', marginBottom: 24,
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
              <button onClick={() => setError(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--danger)', fontSize: '1.3rem', cursor: 'pointer' }}>×</button>
            </div>
          )}

          {/* Step 1: Upload */}
          {step === 'upload' && (
            <div className="animate-fade-in">
              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
                  Import CRM Leads from CSV
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  Upload any CSV file — your data is intelligently mapped to GrowEasy CRM fields using AI.
                  Supports Facebook, Google Ads, Excel exports, and more.
                </p>
              </div>
              <DropZone onFileSelected={handleFileSelected} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginTop: 32 }}>
                {[
                  { title: 'AI-Powered Mapping', desc: 'Intelligently maps any CSV column structure to CRM fields' },
                  { title: 'Any CSV Format', desc: 'Works with Facebook, Google Ads, Real Estate CRM, and manual exports' },
                  { title: 'Smart Field Extraction', desc: 'Extracts name, email, phone, company, location, status, and more' },
                  { title: 'Batch Processing', desc: 'Handles large datasets with batch AI processing and retry logic' },
                ].map((f, i) => (
                  <div key={i} style={{
                    padding: 20, background: 'var(--bg-primary)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', transition: 'all 0.2s ease',
                  }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>{f.title}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Preview */}
          {step === 'preview' && previewData && (
            <div className="animate-fade-in">
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 12 }}>
                  <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Preview Your Data</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                      Review the parsed CSV data before AI processing. Found <strong>{previewData.totalRows}</strong> records with <strong>{previewData.headers.length}</strong> columns.
                    </p>
                  </div>
                  <button onClick={handleReset} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px',
                    background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="23 4 23 10 17 10" />
                      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                    </svg>
                    Upload Different File
                  </button>
                </div>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '8px 16px', background: 'var(--primary-bg)', color: 'var(--primary)',
                  borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', fontWeight: 500,
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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

              <div style={{ marginTop: 24, padding: 20, background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 16 }}>
                  Once confirmed, our AI will intelligently map your CSV columns to CRM fields.
                </p>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                  <button onClick={handleReset} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px',
                    background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer',
                  }}>Cancel</button>
                  <button onClick={handleConfirmImport} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px',
                    background: 'var(--primary)', color: 'white', border: 'none',
                    borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer',
                  }}>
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
            <div className="animate-fade-in">
              <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
                  AI Processing in Progress
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                  Our AI is intelligently mapping your CSV columns to GrowEasy CRM fields...
                </p>
              </div>
              <ProgressBar progress={progress} message={progressMessage} />
            </div>
          )}

          {/* Step 4: Result */}
          {step === 'result' && resultData && (
            <div className="animate-fade-in">
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 12 }}>
                  <div>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      padding: '6px 14px', background: 'var(--success-bg)', color: 'var(--success)',
                      borderRadius: 20, fontSize: '0.85rem', fontWeight: 600, marginBottom: 12,
                    }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                      Import Complete
                    </div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
                      AI Extracted CRM Records
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                      Your CSV data has been intelligently mapped to GrowEasy CRM fields.
                    </p>
                  </div>
                  <button onClick={handleReset} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px',
                    background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="23 4 23 10 17 10" />
                      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                    </svg>
                    Import Another File
                  </button>
                </div>
              </div>

              <Summary stats={resultData.stats} skippedRecords={resultData.skipped} />

              <div style={{ marginTop: 24 }}>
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

      <footer style={{
        background: 'var(--bg-primary)', borderTop: '1px solid var(--border)',
        padding: '20px 0', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem',
      }}>
        <div style={{ maxWidth: 1024, margin: '0 auto', padding: '0 24px' }}>
          GrowEasy AI CSV Importer &copy; {new Date().getFullYear()} &mdash; Built for the GrowEasy Assignment
        </div>
      </footer>
    </div>
  );
}
