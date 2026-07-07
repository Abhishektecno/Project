import { useState, useCallback } from 'react';
import Head from 'next/head';
import DropZone from '../components/DropZone';
import DataTable from '../components/DataTable';
import ProgressBar from '../components/ProgressBar';
import Summary from '../components/Summary';
import { uploadAndPreviewCSV, processCSVData } from '../lib/api';

export default function Home() {
  const [step, setStep] = useState('upload');
  const [previewData, setPreviewData] = useState(null);
  const [resultData, setResultData] = useState(null);
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState('');
  const [error, setError] = useState(null);
  const [csvContent, setCsvContent] = useState('');

  const handleFileSelected = useCallback(async (file) => {
    setError(null);
    setProgress(10);
    setProgressMsg('Reading CSV file...');
    try {
      const data = await uploadAndPreviewCSV(file);
      setPreviewData(data);
      setCsvContent(data.rawContent || '');
      setStep('preview');
      setProgress(0);
    } catch (err) {
      setError(err.message);
      setProgress(0);
    }
  }, []);

  // We need to store the raw CSV content. Let me override the upload flow
  // to also keep the CSV content in state
  const handleFileSelected2 = useCallback(async (file) => {
    setError(null);
    setStep('preview');
    setProgress(20);
    setProgressMsg('Parsing CSV...');
    try {
      const text = await file.text();
      setCsvContent(text);
      const data = await uploadAndPreviewCSV(file);
      setPreviewData(data);
      setProgress(100);
      setTimeout(() => setProgress(0), 300);
    } catch (err) {
      setError(err.message);
      setStep('upload');
      setProgress(0);
    }
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!csvContent) return;
    setStep('processing');
    setProgress(10);
    setProgressMsg('Analyzing CSV structure...');
    try {
      const interval = setInterval(() => setProgress(p => p < 90 ? p + Math.random() * 12 : p), 1500);
      setProgress(30);
      setProgressMsg('AI is mapping fields intelligently...');
      const data = await processCSVData(csvContent);
      clearInterval(interval);
      setProgress(100);
      setResultData(data);
      setTimeout(() => { setStep('result'); setProgress(0); }, 400);
    } catch (err) {
      setError(err.message);
      setStep('preview');
      setProgress(0);
    }
  }, [csvContent]);

  const handleReset = () => {
    setStep('upload'); setPreviewData(null); setResultData(null);
    setProgress(0); setProgressMsg(''); setError(null); setCsvContent('');
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column' }}>
      <Head>
        <title>GrowEasy - AI CSV Importer</title>
        <meta name="description" content="AI-powered CSV Importer for GrowEasy CRM" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📊</text></svg>" />
      </Head>

      <header style={{ background:'var(--bg-primary)', borderBottom:'1px solid var(--border)', padding:'14px 0', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ maxWidth:1024, margin:'0 auto', padding:'0 24px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            <span style={{ fontSize:'1.1rem', fontWeight:700, color:'var(--text-primary)' }}>GrowEasy <span style={{ color:'var(--primary)' }}>CSV Importer</span></span>
            <span style={{ background:'var(--primary-bg)', color:'var(--primary)', padding:'2px 8px', borderRadius:20, fontSize:'0.65rem', fontWeight:600, textTransform:'uppercase' }}>AI</span>
          </div>
          <div style={{ display:'flex', gap:4, alignItems:'center', fontSize:'0.7rem', color:'var(--text-secondary)' }}>
            {['Upload','Preview','Import'].map((l, i) => (
              <div key={l} style={{ display:'flex', alignItems:'center', gap:4 }}>
                <div style={{ width:22, height:22, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.6rem', fontWeight:700,
                  background: i <= ['upload','preview','result'].indexOf(step) ? 'var(--primary)' : 'var(--gray-200)',
                  color: i <= ['upload','preview','result'].indexOf(step) ? 'white' : 'var(--gray-400)' }}>
                  {i < ['upload','preview','result'].indexOf(step) ? '✓' : l[0]}
                </div>
                <span style={{ color: i === ['upload','preview','result'].indexOf(step) ? 'var(--primary)' : 'var(--gray-400)' }}>{l}</span>
                {i < 2 && <div style={{ width:16, height:1, background: i < ['upload','preview','result'].indexOf(step) ? 'var(--primary)' : 'var(--gray-200)' }} />}
              </div>
            ))}
          </div>
        </div>
      </header>

      <main style={{ flex:1, padding:'32px 0' }}>
        <div style={{ maxWidth:1024, margin:'0 auto', padding:'0 24px' }}>
          {error && (
            <div style={{ display:'flex', alignItems:'center', gap:12, padding:'14px 18px', background:'var(--danger-bg)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:'var(--radius)', color:'var(--danger)', fontSize:'0.9rem', marginBottom:24 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <span>{error}</span>
              <button onClick={() => setError(null)} style={{ marginLeft:'auto', background:'none', border:'none', color:'var(--danger)', fontSize:'1.3rem', cursor:'pointer' }}>×</button>
            </div>
          )}

          {step === 'upload' && (
            <div className="animate-fade-in">
              <div style={{ marginBottom:24 }}>
                <h1 style={{ fontSize:'1.5rem', fontWeight:700, color:'var(--text-primary)', marginBottom:8 }}>Import CRM Leads from CSV</h1>
                <p style={{ color:'var(--text-secondary)', fontSize:'0.95rem' }}>Upload any CSV file — intelligently mapped to GrowEasy CRM fields using AI. Works with Facebook, Google Ads, Excel, Real Estate exports, and more.</p>
              </div>
              <DropZone onFileSelected={handleFileSelected2} />
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:16, marginTop:32 }}>
                {[
                  { t:'AI-Powered Mapping', d:'Intelligently maps any CSV to CRM fields' },
                  { t:'Any CSV Format', d:'Facebook, Google Ads, Real Estate CRM, Excel' },
                  { t:'Smart Extraction', d:'Name, email, phone, company, location, status' },
                  { t:'Fast Processing', d:'Batch processing on Vercel serverless' },
                ].map((f, i) => (
                  <div key={i} style={{ padding:20, background:'var(--bg-primary)', border:'1px solid var(--border)', borderRadius:'var(--radius)' }}>
                    <h4 style={{ fontSize:'0.95rem', fontWeight:600, color:'var(--text-primary)', marginBottom:6 }}>{f.t}</h4>
                    <p style={{ fontSize:'0.85rem', color:'var(--text-secondary)' }}>{f.d}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 'preview' && previewData && (
            <div className="animate-fade-in">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:16, marginBottom:20 }}>
                <div>
                  <h2 style={{ fontSize:'1.3rem', fontWeight:700, color:'var(--text-primary)', marginBottom:8 }}>Preview Your Data</h2>
                  <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>
                    Found <strong>{previewData.totalRows}</strong> records with <strong>{previewData.headers.length}</strong> columns
                  </p>
                </div>
                <button onClick={handleReset} style={{ padding:'8px 16px', background:'transparent', color:'var(--text-secondary)', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', fontSize:'0.85rem', cursor:'pointer', whiteSpace:'nowrap' }}>Change File</button>
              </div>
              <DataTable headers={previewData.headers} records={previewData.records} caption={`${previewData.previewRows} of ${previewData.totalRows} rows shown`} />
              <div style={{ marginTop:24, padding:20, background:'var(--bg-primary)', border:'1px solid var(--border)', borderRadius:'var(--radius)', display:'flex', justifyContent:'flex-end', gap:12 }}>
                <button onClick={handleReset} style={{ padding:'10px 20px', background:'transparent', color:'var(--text-secondary)', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', fontSize:'0.9rem', fontWeight:600, cursor:'pointer' }}>Cancel</button>
                <button onClick={handleConfirm} style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 24px', background:'var(--primary)', color:'white', border:'none', borderRadius:'var(--radius-sm)', fontSize:'0.9rem', fontWeight:600, cursor:'pointer' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  Confirm & Import with AI
                </button>
              </div>
            </div>
          )}

          {step === 'processing' && (
            <div className="animate-fade-in">
              <h2 style={{ fontSize:'1.3rem', fontWeight:700, marginBottom:8, color:'var(--text-primary)' }}>AI Processing</h2>
              <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem', marginBottom:8 }}>Intelligently mapping CSV columns to CRM fields...</p>
              <ProgressBar progress={progress} message={progressMsg} />
            </div>
          )}

          {step === 'result' && resultData && (
            <div className="animate-fade-in">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:16, marginBottom:20 }}>
                <div>
                  <div style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'4px 12px', background:'var(--success-bg)', color:'var(--success)', borderRadius:20, fontSize:'0.8rem', fontWeight:600, marginBottom:8 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    Import Complete
                  </div>
                  <h2 style={{ fontSize:'1.3rem', fontWeight:700, color:'var(--text-primary)' }}>AI-Extracted CRM Records</h2>
                </div>
                <button onClick={handleReset} style={{ padding:'8px 16px', background:'transparent', color:'var(--text-secondary)', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', fontSize:'0.85rem', cursor:'pointer', whiteSpace:'nowrap' }}>Import Another</button>
              </div>
              <Summary stats={resultData.stats} skippedRecords={resultData.skipped} />
              <div style={{ marginTop:24 }}>
                <DataTable type="crm" records={resultData.extracted} caption={`${resultData.stats.imported} CRM records imported`} />
              </div>
            </div>
          )}
        </div>
      </main>

      <footer style={{ background:'var(--bg-primary)', borderTop:'1px solid var(--border)', padding:'16px 0', textAlign:'center', color:'var(--text-secondary)', fontSize:'0.8rem' }}>
        GrowEasy AI CSV Importer &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}
