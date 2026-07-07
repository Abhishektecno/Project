import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

export default function DropZone({ onFileSelected, disabled }) {
  const [isDragActive, setIsDragActive] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      onFileSelected(file);
    }
  }, [onFileSelected]);

  const { getRootProps, getInputProps, isDragAccept } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv'],
    },
    maxFiles: 1,
    disabled,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
  });

  return (
    <div
      {...getRootProps()}
      className={`dropzone ${isDragAccept || isDragActive ? 'dropzone-active' : ''} ${disabled ? 'dropzone-disabled' : ''}`}
    >
      <input {...getInputProps()} />
      <div className="dropzone-content">
        <div className="dropzone-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>
        <h3 className="dropzone-title">
          {isDragActive ? 'Drop your CSV here' : 'Upload your CSV file'}
        </h3>
        <p className="dropzone-text">
          Drag & drop your CSV file here, or click to browse
        </p>
        <p className="dropzone-hint">
          Supports any CSV format — Facebook, Google Ads, Excel exports, and more
        </p>
        <span className="dropzone-button">
          Choose File
        </span>
      </div>

      <style jsx>{`
        .dropzone {
          border: 2px dashed var(--border);
          border-radius: var(--radius);
          padding: 48px 24px;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s ease;
          background: var(--bg-primary);
          position: relative;
          overflow: hidden;
        }

        .dropzone::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, var(--primary-bg), transparent);
          opacity: 0;
          transition: opacity 0.2s ease;
        }

        .dropzone:hover {
          border-color: var(--primary-light);
          background: var(--bg-primary);
        }

        .dropzone:hover::before {
          opacity: 1;
        }

        .dropzone-active {
          border-color: var(--primary);
          background: var(--primary-bg) !important;
          transform: scale(1.01);
        }

        .dropzone-active::before {
          opacity: 1;
        }

        .dropzone-disabled {
          opacity: 0.5;
          cursor: not-allowed;
          pointer-events: none;
        }

        .dropzone-content {
          position: relative;
          z-index: 1;
        }

        .dropzone-icon {
          color: var(--primary);
          margin-bottom: 16px;
          opacity: 0.8;
        }

        .dropzone-active .dropzone-icon {
          opacity: 1;
          transform: translateY(-4px);
        }

        .dropzone-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .dropzone-text {
          color: var(--text-secondary);
          font-size: 0.95rem;
          margin-bottom: 6px;
        }

        .dropzone-hint {
          color: var(--gray-400);
          font-size: 0.8rem;
          margin-bottom: 20px;
        }

        .dropzone-button {
          display: inline-block;
          padding: 10px 24px;
          background: var(--primary);
          color: white;
          border-radius: var(--radius-sm);
          font-size: 0.9rem;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .dropzone:hover .dropzone-button {
          background: var(--primary-dark);
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
        }

        .dropzone-active .dropzone-button {
          background: var(--primary-dark);
        }
      `}</style>
    </div>
  );
}
