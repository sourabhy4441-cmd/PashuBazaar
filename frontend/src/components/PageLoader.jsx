import React from 'react';

export default function PageLoader() {
  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        padding: '2rem'
      }}
      aria-label="Loading page content"
    >
      <div
        style={{
          width: '48px',
          height: '48px',
          border: '4px solid #e2e8f0',
          borderTopColor: '#1b4332',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }}
      />
      <div style={{ color: '#1b4332', fontWeight: 600, fontSize: '0.95rem', letterSpacing: '0.02em' }}>
        Loading PashuBazaar...
      </div>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
