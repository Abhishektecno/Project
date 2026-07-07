import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';

export default function DropZone({ onFileSelected, disabled }) {
  const [dragActive, setDragActive] = useState(false);
  const onDrop = useCallback((files) => { if (files[0]) onFileSelected(files[0]); }, [onFileSelected]);
  const { getRootProps, getInputProps, isDragAccept } = useDropzone({
    onDrop, maxFiles: 1,
    accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.csv'] },
    disabled,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
  });

  return (
    <div {...getRootProps()} style={{
      border: `2px dashed ${(dragActive || isDragAccept) ? 'var(--primary)' : 'var(--border)'}`,
      borderRadius: 'var(--radius)', padding: '48px 24px', textAlign: 'center',
      cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1,
      background: (dragActive || isDragAccept) ? 'var(--primary-bg)' : 'var(--bg-primary)',
      transition: 'all 0.2s',
      position: 'relative', overflow: 'hidden',
    }}>
      <input {...getInputProps()} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 16, opacity: 0.8 }}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
          {dragActive ? 'Drop your CSV here' : 'Upload your CSV file'}
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: 6 }}>
          Drag & drop or click to browse
        </p>
        <p style={{ color: 'var(--gray-400)', fontSize: '0.8rem', marginBottom: 20 }}>
          Supports any CSV — Facebook, Google Ads, Excel, Real Estate CRM
        </p>
        <span style={{
          display: 'inline-block', padding: '10px 24px', background: 'var(--primary)',
          color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', fontWeight: 500,
        }}>Choose File</span>
      </div>
    </div>
  );
}
